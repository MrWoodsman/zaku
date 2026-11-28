const express = require("express");
const router = express.Router();
const { getVapidKeys } = require("../../services/pushService");
const { SUPPORTED_LANGUAGES } = require("../../services/notificationText");

// GET /api/v1/push/vapid-public-key -> Frontend needs this to call pushManager.subscribe()
router.get("/vapid-public-key", async (req, res) => {
  const { publicKey } = await getVapidKeys(req.db);
  res.json({ publicKey });
});

// POST /api/v1/push/subscribe -> Save (or update) this device's push subscription
router.post("/subscribe", async (req, res) => {
  const groupId = req.headers["x-group-id"];
  if (!groupId) return res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });

  const { deviceId, subscription } = req.body || {};
  if (!deviceId || !subscription?.endpoint || !subscription?.keys) {
    return res.status(400).json({ message: "Missing deviceId or subscription" });
  }

  try {
    await req.db.run(
      `INSERT INTO push_subscriptions (device_id, group_id, endpoint, p256dh, auth)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (device_id)
       DO UPDATE SET group_id = excluded.group_id, endpoint = excluded.endpoint,
                      p256dh = excluded.p256dh, auth = excluded.auth`,
      [deviceId, groupId, subscription.endpoint, subscription.keys.p256dh, subscription.keys.auth],
    );

    res.status(201).json({ message: "Subscribed" });
  } catch (error) {
    req.log.error({ err: error }, "Failed: POST /api/v1/push/subscribe");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

// DELETE /api/v1/push/subscribe -> Called when user turns notifications off
router.delete("/subscribe", async (req, res) => {
  const { deviceId } = req.body || {};
  if (!deviceId) return res.status(400).json({ message: "Missing deviceId" });

  try {
    await req.db.run(`DELETE FROM push_subscriptions WHERE device_id = ?`, [deviceId]);
    res.status(200).json({ message: "Unsubscribed" });
  } catch (error) {
    req.log.error({ err: error }, "Failed: DELETE /api/v1/push/subscribe");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

const DEFAULT_SETTINGS = { listChanges: true, depositReminders: false, locale: "pl" };

const toSettings = (row) =>
  row
    ? { listChanges: !!row.list_changes, depositReminders: !!row.deposit_reminders, locale: row.locale }
    : DEFAULT_SETTINGS;

// GET /api/v1/push/settings -> Which notifications this device (x-device-id) wants
router.get("/settings", async (req, res) => {
  const deviceId = req.headers["x-device-id"];
  if (!deviceId) return res.status(400).json({ message: "Missing deviceId" });

  try {
    const row = await req.db.get(`SELECT * FROM notification_settings WHERE device_id = ?`, [deviceId]);
    res.json(toSettings(row));
  } catch (error) {
    req.log.error({ err: error }, "Failed: GET /api/v1/push/settings");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

// PUT /api/v1/push/settings -> Body: any of { listChanges, depositReminders, locale }.
// Fields left out keep their current value.
router.put("/settings", async (req, res) => {
  const deviceId = req.headers["x-device-id"];
  if (!deviceId) return res.status(400).json({ message: "Missing deviceId" });

  const { listChanges, depositReminders, locale } = req.body || {};
  const isOptionalBoolean = (value) => value === undefined || typeof value === "boolean";
  if (!isOptionalBoolean(listChanges) || !isOptionalBoolean(depositReminders)) {
    return res.status(400).json({ message: "listChanges i depositReminders muszą być true lub false" });
  }
  if (locale !== undefined && !SUPPORTED_LANGUAGES.includes(locale)) {
    return res.status(400).json({ message: "Nieobsługiwany język" });
  }

  try {
    const current = toSettings(
      await req.db.get(`SELECT * FROM notification_settings WHERE device_id = ?`, [deviceId]),
    );
    const next = {
      listChanges: listChanges ?? current.listChanges,
      depositReminders: depositReminders ?? current.depositReminders,
      locale: locale ?? current.locale,
    };

    await req.db.run(
      `INSERT INTO notification_settings (device_id, list_changes, deposit_reminders, locale)
       VALUES (?, ?, ?, ?)
       ON CONFLICT (device_id)
       DO UPDATE SET list_changes = excluded.list_changes,
                     deposit_reminders = excluded.deposit_reminders,
                     locale = excluded.locale`,
      [deviceId, next.listChanges ? 1 : 0, next.depositReminders ? 1 : 0, next.locale],
    );

    res.json(next);
  } catch (error) {
    req.log.error({ err: error }, "Failed: PUT /api/v1/push/settings");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

module.exports = router;
