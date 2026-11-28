import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { initDB } from "../db.js";
import { seedGroups } from "../testHelpers.js";
import { runDepositReminders, stageFor } from "./depositReminderService.js";

let db;
let send;

const TODAY = "2026-12-01";

beforeEach(async () => {
  process.env.DB_PATH = ":memory:";
  db = await initDB();
  await seedGroups(db);
  send = vi.fn().mockResolvedValue(undefined);
});

afterEach(async () => {
  await db.close();
});

const addDeposit = async (fields) => {
  const row = { group_id: "g1", shop_id: null, value: 0.5, expiring_date: null, used_at: null, ...fields };
  const result = await db.run(
    `INSERT INTO deposits (group_id, shop_id, value, expiring_date, used_at) VALUES (?, ?, ?, ?, ?)`,
    [row.group_id, row.shop_id, row.value, row.expiring_date, row.used_at],
  );
  return result.lastID;
};

const addDevice = async ({ deviceId = "d1", groupId = "g1", depositReminders = true, locale = "pl" } = {}) => {
  await db.run(
    `INSERT INTO push_subscriptions (device_id, group_id, endpoint, p256dh, auth) VALUES (?, ?, 'https://push', 'k', 'a')`,
    [deviceId, groupId],
  );
  await db.run(
    `INSERT INTO notification_settings (device_id, deposit_reminders, locale) VALUES (?, ?, ?)`,
    [deviceId, depositReminders ? 1 : 0, locale],
  );
};

const run = (today = TODAY) => runDepositReminders(db, { today, send });

describe("stageFor", () => {
  it("picks the smallest stage that covers the days left", () => {
    expect(stageFor(0)).toBe(0);
    expect(stageFor(1)).toBe(1);
    expect(stageFor(2)).toBe(3);
    expect(stageFor(5)).toBe(7);
  });
});

describe("runDepositReminders", () => {
  it("sends one summary per group to devices with reminders on", async () => {
    await addDevice();
    await addDeposit({ value: 1.5, expiring_date: "2026-12-02" });
    await addDeposit({ value: 2, expiring_date: "2026-12-06" });

    expect(await run()).toBe(1);
    expect(send).toHaveBeenCalledTimes(1);
    const payload = send.mock.calls[0][2];
    expect(payload.url).toBe("/deposit");
    expect(payload.body).toContain("2 kupony");
    expect(payload.body).toContain("jutro");
  });

  it("does not repeat the same stage on a second run", async () => {
    await addDevice();
    await addDeposit({ expiring_date: "2026-12-04" });

    await run();
    await run();
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("sends again when the voucher reaches the next stage", async () => {
    await addDevice();
    await addDeposit({ expiring_date: "2026-12-04" }); // 3 days left

    await run("2026-12-01");
    await run("2026-12-02"); // 2 days left - still stage 3
    await run("2026-12-03"); // 1 day left - stage 1
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("skips devices with reminders off, without marking anything", async () => {
    await addDevice({ depositReminders: false });
    await addDeposit({ expiring_date: "2026-12-02" });

    expect(await run()).toBe(0);
    expect(send).not.toHaveBeenCalled();
    const { count } = await db.get(`SELECT COUNT(*) AS count FROM deposit_reminders`);
    expect(count).toBe(0);
  });

  it("ignores used, deleted, expired and far-off vouchers", async () => {
    await addDevice();
    await addDeposit({ expiring_date: "2026-12-02", used_at: "2026-11-30" });
    await addDeposit({ expiring_date: "2026-11-30" });
    await addDeposit({ expiring_date: "2026-12-20" });
    const deleted = await addDeposit({ expiring_date: "2026-12-02" });
    await db.run(`UPDATE deposits SET deleted_at = '2026-11-30' WHERE id = ?`, [deleted]);

    expect(await run()).toBe(0);
    expect(send).not.toHaveBeenCalled();
  });

  it("names the shop and the day when there is only one voucher", async () => {
    await addDevice();
    await addDeposit({ value: 6.5, expiring_date: "2026-12-02" });

    await run();
    expect(send.mock.calls[0][2].body).toMatch(/^Kupon na 6,50\s?zł wygasa jutro\.$/);
  });

  it("writes the text in the device's language", async () => {
    await addDevice({ locale: "en" });
    await addDeposit({ expiring_date: "2026-12-01" });

    await run();
    expect(send.mock.calls[0][2].body).toContain("today");
  });
});
