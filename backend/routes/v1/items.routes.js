const express = require("express");
const router = express.Router();

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// GET /api/v1/items -> Pobranie wszystkich produktów ze wszystkich list
router.get("/", async (req, res) => {
  const groupId = req.headers["x-group-id"];
  if (!groupId) return res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });

  try {
    let items = await req.db.all(
      `SELECT i.id, i.name, i.quantity, i.unit, i.completed_at, i.list_id, l.name as list_name,
         p.name as completed_by_name, p.color as completed_by_color
       FROM items i
       JOIN lists l ON i.list_id = l.id
       LEFT JOIN planner_people p ON p.id = i.completed_by
       WHERE l.group_id = ? AND i.deleted_at IS NULL AND l.deleted_at IS NULL
       ORDER BY (i.completed_at IS NULL) DESC, i.completed_at DESC, i.name ASC`,
      [groupId],
    );

    items = items.map((i) => ({ ...i, completed: !!i.completed_at }));

    res.json(items);
  } catch (error) {
    req.log.error({ err: error }, "Failed: GET /api/v1/items");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

// GET /api/v1/items/completed -> Pobiera zakupione przedmioty stronami (kursor po completed_at + id)
// ?until=yyyy-MM-dd starts the history at that day (it and everything older).
// The first page also says the oldest day there is, to bound the date picker.
router.get("/completed", async (req, res) => {
  const groupId = req.headers["x-group-id"];
  if (!groupId) return res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });

  const limit = Math.min(Number(req.query.limit) || 50, 100);
  const cursor = req.query.cursor;
  const until = req.query.until;
  if (until && !DATE_RE.test(until)) {
    return res.status(400).json({ code: "INVALID_DATE", message: "Nieprawidłowa data" });
  }

  try {
    const params = [groupId];
    let untilSql = "";
    let cursorSql = "";

    if (until) {
      untilSql = "AND i.completed_at < date(?, '+1 day')";
      params.push(until);
    }

    if (cursor) {
      const separatorIndex = String(cursor).lastIndexOf("_");
      const cursorCompletedAt = cursor.slice(0, separatorIndex);
      const cursorId = cursor.slice(separatorIndex + 1);
      cursorSql = "AND (i.completed_at < ? OR (i.completed_at = ? AND i.id < ?))";
      params.push(cursorCompletedAt, cursorCompletedAt, cursorId);
    }

    const items = await req.db.all(
      `SELECT i.id, i.name, i.quantity, i.unit, i.completed_at, i.list_id, l.name as list_name,
      p.name as completed_by_name, p.color as completed_by_color
    FROM items i
    JOIN lists l ON i.list_id = l.id
    LEFT JOIN planner_people p ON p.id = i.completed_by
    WHERE l.group_id = ? AND i.completed_at IS NOT NULL ${untilSql} ${cursorSql}
    ORDER BY i.completed_at DESC, i.id DESC
    LIMIT ?`,
      [...params, limit + 1],
    );

    const hasMore = items.length > limit;
    const page = items.slice(0, limit).map((item) => ({
      ...item,
      completed: !!item.completed_at,
    }));
    const last = page.at(-1);
    const nextCursor = hasMore && last ? `${last.completed_at}_${last.id}` : null;

    let oldestDay;
    if (!cursor) {
      const oldest = await req.db.get(
        `SELECT date(MIN(i.completed_at)) as day FROM items i JOIN lists l ON i.list_id = l.id WHERE l.group_id = ?`,
        [groupId],
      );
      oldestDay = oldest.day;
    }

    res.json({ items: page, nextCursor, oldestDay });
  } catch (error) {
    req.log.error({ err: error }, "Failed: GET /api/v1/items/completed");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

// PUT /api/v1/items/:id -> Zmiana statusu i edycja pojedynczego produktu
router.put("/:id", async (req, res) => {
  const groupId = req.headers["x-group-id"];
  if (!groupId) return res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });

  const itemId = req.params.id;
  const { completed, quantity, unit, name } = req.body;

  try {
    // Sprawdzamy czy produkt istnieje ORAZ czy należy do grupy użytkownika
    const item = await req.db.get(
      `SELECT i.id, i.list_id FROM items i JOIN lists l ON i.list_id = l.id WHERE i.id = ? AND l.group_id = ? AND i.deleted_at IS NULL`,
      [itemId, groupId],
    );
    if (!item) return res.status(404).json({ code: "ITEM_NOT_FOUND", message: "Nie znaleziono produktu" });

    const updates = [];
    const params = [];

    if (completed === true) {
      // Saving an edit of a bought item sends completed: true again - keep when and who.
      // Who = the member this device is (NULL if it never said).
      updates.push(
        "completed_by = CASE WHEN completed_at IS NULL THEN (SELECT person_id FROM device_members WHERE device_id = ? AND group_id = ?) ELSE completed_by END",
        "completed_at = COALESCE(completed_at, datetime('now','localtime'))",
      );
      params.push(req.headers["x-device-id"] || "", groupId);
    } else if (completed === false) {
      updates.push("completed_at = NULL", "completed_by = NULL");
    }
    if (name !== undefined) {
      updates.push("name = ?");
      params.push(name.trim());
    }
    if (quantity !== undefined) {
      updates.push("quantity = ?");
      params.push(Number(quantity));
    }
    if (unit !== undefined) {
      updates.push("unit = ?");
      params.push(unit.trim());
    }

    if (updates.length > 0) {
      params.push(itemId);
      await req.db.run(`UPDATE items SET ${updates.join(", ")} WHERE id = ?`, params);
    }

    res.json({ message: "Zaktualizowano produkt" });
  } catch (error) {
    req.log.error({ err: error }, "Failed: PUT /api/v1/items/:id");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

// DELETE /api/v1/items/:id -> Usunięcie konkretnego produktu
router.delete("/:id", async (req, res) => {
  const groupId = req.headers["x-group-id"];
  if (!groupId) return res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });
  const itemId = req.params.id;

  try {
    const item = await req.db.get(
      `SELECT i.id FROM items i JOIN lists l ON i.list_id = l.id WHERE i.id = ? AND l.group_id = ? AND i.deleted_at IS NULL`,
      [itemId, groupId],
    );
    if (!item) return res.status(404).json({ code: "ITEM_NOT_FOUND", message: "Nie znaleziono produktu" });

    await req.db.run(`UPDATE items SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?`, [itemId]);
    res.json({ message: "Produkt usunięty" });
  } catch (error) {
    req.log.error({ err: error }, "Failed: DELETE /api/v1/items/:id");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

module.exports = router;
