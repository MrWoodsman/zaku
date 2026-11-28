import { describe, it, expect, beforeEach, afterEach } from "vitest";
import request from "supertest";
import { createApp } from "../../app.js";
import { initDB } from "../../db.js";
import { seedGroups } from "../../testHelpers.js";

let app;
let db;

beforeEach(async () => {
  process.env.DB_PATH = ":memory:";
  db = await initDB();
  app = createApp(db);
  await seedGroups(db);
});

afterEach(async () => {
  await db.close();
});

const as = (deviceId, groupId = "g1") => ({ "x-group-id": groupId, "x-device-id": deviceId });

const addPerson = async (name, groupId = "g1") => {
  const res = await request(app)
    .post("/api/v1/planner/people")
    .set("x-group-id", groupId)
    .send({ name, color: "#f97316" });
  return res.body.id;
};

const claim = (deviceId, personId, groupId = "g1") =>
  request(app).put("/api/v1/members/me").set(as(deviceId, groupId)).send({ personId });

describe("GET /api/v1/members", () => {
  it("requires a group", async () => {
    const res = await request(app).get("/api/v1/members");
    expect(res.status).toBe(401);
  });

  it("lists planner people with device count and isMe for this device", async () => {
    const ania = await addPerson("Ania");
    const tomek = await addPerson("Tomek");
    await claim("phone-1", ania);
    await claim("tablet-1", ania);
    await claim("phone-2", tomek);

    const res = await request(app).get("/api/v1/members").set(as("phone-1"));
    expect(res.status).toBe(200);
    expect(res.body.map((m) => [m.name, m.deviceCount, m.isMe])).toEqual([
      ["Ania", 2, true],
      ["Tomek", 1, false],
    ]);
    expect(res.body[0].slots).toEqual(["breakfast", "lunch", "dinner"]);
  });
});

describe("PUT /api/v1/members/me", () => {
  it("switches this device to another member", async () => {
    const ania = await addPerson("Ania");
    const tomek = await addPerson("Tomek");
    await claim("phone-1", ania);
    await claim("phone-1", tomek);

    const res = await request(app).get("/api/v1/members").set(as("phone-1"));
    expect(res.body.find((m) => m.isMe).name).toBe("Tomek");
    expect(res.body.find((m) => m.name === "Ania").deviceCount).toBe(0);
  });

  it("unlinks with personId null", async () => {
    const ania = await addPerson("Ania");
    await claim("phone-1", ania);
    const res = await claim("phone-1", null);
    expect(res.status).toBe(200);

    const list = await request(app).get("/api/v1/members").set(as("phone-1"));
    expect(list.body.some((m) => m.isMe)).toBe(false);
  });

  it("rejects a member of another group", async () => {
    const other = await addPerson("Obcy", "g2");
    const res = await claim("phone-1", other, "g1");
    expect(res.status).toBe(404);
  });

  it("rejects a missing personId", async () => {
    const res = await request(app).put("/api/v1/members/me").set(as("phone-1")).send({});
    expect(res.status).toBe(400);
  });

  it("keeps a separate answer per group", async () => {
    const ania = await addPerson("Ania", "g1");
    const zosia = await addPerson("Zosia", "g2");
    await claim("phone-1", ania, "g1");
    await claim("phone-1", zosia, "g2");

    const g1 = await request(app).get("/api/v1/members").set(as("phone-1", "g1"));
    expect(g1.body.find((m) => m.isMe).name).toBe("Ania");
  });

  it("deleting the member unlinks its devices", async () => {
    const ania = await addPerson("Ania");
    await claim("phone-1", ania);
    await request(app).delete(`/api/v1/planner/people/${ania}`).set("x-group-id", "g1");

    const { count } = await db.get(`SELECT COUNT(*) AS count FROM device_members`);
    expect(count).toBe(0);
  });
});
