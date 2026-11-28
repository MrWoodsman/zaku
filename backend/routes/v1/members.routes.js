const express = require("express");
const router = express.Router();
const { parseSlots } = require("../../services/plannerSlots");

// Members of a group are the planner people - one profile for the planner, history and later
// tasks. Adding, renaming and deleting them stays in /api/v1/planner/people; this route adds
// "which member is this device" on top (no accounts, so x-device-id is the "who").

const readIds = (req) => ({
  groupId: req.headers["x-group-id"],
  deviceId: req.headers["x-device-id"],
});

// GET /api/v1/members -> [{ id, name, color, slots, deviceCount, isMe }], oldest first
router.get("/", async (req, res) => {
  const { groupId, deviceId } = readIds(req);
  if (!groupId) return res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });

  try {
    const rows = await req.db.all(
      `SELECT p.id, p.name, p.color, p.slots,
              (SELECT COUNT(*) FROM device_members dm WHERE dm.person_id = p.id) AS deviceCount,
              EXISTS (
                SELECT 1 FROM device_members dm
                WHERE dm.person_id = p.id AND dm.device_id = ? AND dm.group_id = p.group_id
              ) AS isMe
       FROM planner_people p
       WHERE p.group_id = ?
       ORDER BY p.created_at ASC, p.rowid ASC`,
      [deviceId || "", groupId],
    );

    res.json(rows.map((row) => ({ ...row, slots: parseSlots(row.slots), isMe: !!row.isMe })));
  } catch (error) {
    req.log.error({ err: error }, "Failed: GET /api/v1/members");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

// PUT /api/v1/members/me -> Body: { personId } to say "this device is that member",
// { personId: null } for "not anyone" (the device asks again later)
router.put("/me", async (req, res) => {
  const { groupId, deviceId } = readIds(req);
  if (!groupId) return res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });
  if (!deviceId) return res.status(400).json({ message: "Missing deviceId" });

  const personId = req.body?.personId;
  if (personId !== null && typeof personId !== "string") {
    return res.status(400).json({ code: "INVALID_PERSON", message: "Nieprawidłowa osoba" });
  }

  try {
    if (personId === null) {
      await req.db.run(`DELETE FROM device_members WHERE device_id = ? AND group_id = ?`, [deviceId, groupId]);
      return res.json({ personId: null });
    }

    const person = await req.db.get(`SELECT id FROM planner_people WHERE id = ? AND group_id = ?`, [
      personId,
      groupId,
    ]);
    if (!person) return res.status(404).json({ code: "PERSON_NOT_FOUND", message: "Nie znaleziono osoby" });

    await req.db.run(
      `INSERT INTO device_members (device_id, group_id, person_id) VALUES (?, ?, ?)
       ON CONFLICT (device_id, group_id) DO UPDATE SET person_id = excluded.person_id`,
      [deviceId, groupId, personId],
    );
    res.json({ personId });
  } catch (error) {
    req.log.error({ err: error }, "Failed: PUT /api/v1/members/me");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

module.exports = router;
