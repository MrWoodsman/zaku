const express = require("express");
const { randomUUID } = require("crypto");
const router = express.Router();
const { readServings } = require("../../services/servings");
const { SLOTS, parseSlots } = require("../../services/plannerSlots");

const COLOR_RE = /^#[0-9a-f]{6}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_NAME = 40;
const MAX_TITLE = 120;

// Reads ?from=&to= (yyyy-MM-dd, inclusive); null when missing or malformed
const readRange = (query) => {
  const { from, to } = query;
  if (!DATE_RE.test(from || "") || !DATE_RE.test(to || "")) return null;
  return { from, to };
};

// --- PEOPLE -----------------------------------------------------------------

// Body "slots": undefined = not sent; otherwise a non-empty array of known slots.
// Returns { slots: string | undefined } (stored form) or { error } (a ready { code, message } body).
const readSlots = (value) => {
  if (value === undefined) return { slots: undefined };
  const valid =
    Array.isArray(value) && value.length > 0 && value.every((slot) => SLOTS.includes(slot));
  if (!valid) return { error: { code: "INVALID_MEAL_SLOTS", message: "Nieprawidłowe posiłki" } };
  return { slots: SLOTS.filter((slot) => value.includes(slot)).join(",") };
};

// GET /api/v1/planner/people -> people of this group, oldest first
router.get("/people", async (req, res) => {
  const groupId = req.headers["x-group-id"];
  if (!groupId) return res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });

  try {
    const rows = await req.db.all(
      `SELECT id, name, color, slots FROM planner_people WHERE group_id = ? ORDER BY created_at ASC, rowid ASC`,
      [groupId],
    );
    res.json(rows.map((row) => ({ ...row, slots: parseSlots(row.slots) })));
  } catch (error) {
    req.log.error({ err: error }, "Failed: GET /api/v1/planner/people");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

// POST /api/v1/planner/people -> Body: { name, color, slots? }
router.post("/people", async (req, res) => {
  const groupId = req.headers["x-group-id"];
  if (!groupId) return res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });

  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const color = req.body?.color;
  const { slots, error: slotsError } = readSlots(req.body?.slots);

  if (!name || name.length > MAX_NAME) {
    return res.status(400).json({ code: "INVALID_NAME", message: "Nieprawidłowe imię" });
  }
  if (!COLOR_RE.test(color || "")) {
    return res.status(400).json({ code: "INVALID_COLOR", message: "Nieprawidłowy kolor" });
  }
  if (slotsError) return res.status(400).json(slotsError);

  try {
    const id = randomUUID();
    await req.db.run(
      `INSERT INTO planner_people (id, group_id, name, color, slots) VALUES (?, ?, ?, ?, ?)`,
      [id, groupId, name, color, slots ?? null],
    );
    res.status(201).json({ id, name, color, slots: parseSlots(slots) });
  } catch (error) {
    req.log.error({ err: error }, "Failed: POST /api/v1/planner/people");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

// PUT /api/v1/planner/people/:id -> Body: { name, color, slots? } (slots not sent = unchanged)
router.put("/people/:id", async (req, res) => {
  const groupId = req.headers["x-group-id"];
  if (!groupId) return res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });

  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const color = req.body?.color;
  const { slots, error: slotsError } = readSlots(req.body?.slots);

  if (!name || name.length > MAX_NAME) {
    return res.status(400).json({ code: "INVALID_NAME", message: "Nieprawidłowe imię" });
  }
  if (!COLOR_RE.test(color || "")) {
    return res.status(400).json({ code: "INVALID_COLOR", message: "Nieprawidłowy kolor" });
  }
  if (slotsError) return res.status(400).json(slotsError);

  try {
    const result = await req.db.run(
      `UPDATE planner_people SET name = ?, color = ?, slots = COALESCE(?, slots) WHERE id = ? AND group_id = ?`,
      [name, color, slots ?? null, req.params.id, groupId],
    );
    if (result.changes === 0) return res.status(404).json({ code: "PERSON_NOT_FOUND", message: "Nie znaleziono osoby" });

    const saved = await req.db.get(`SELECT slots FROM planner_people WHERE id = ?`, [req.params.id]);
    res.json({ id: req.params.id, name, color, slots: parseSlots(saved.slots) });
  } catch (error) {
    req.log.error({ err: error }, "Failed: PUT /api/v1/planner/people/:id");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

// DELETE /api/v1/planner/people/:id -> Their meals stay and become shared (person_id = NULL).
// Their private tasks are deleted: without an owner nobody could see them, and making them
// shared would show others what was meant to be private.
router.delete("/people/:id", async (req, res) => {
  const groupId = req.headers["x-group-id"];
  if (!groupId) return res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });

  try {
    // before the person goes: ON DELETE SET NULL would lose whose tasks these were
    await req.db.run(
      `UPDATE tasks SET deleted_at = datetime('now','localtime')
       WHERE created_by = ? AND group_id = ? AND visibility = 'private' AND deleted_at IS NULL`,
      [req.params.id, groupId],
    );

    const result = await req.db.run(`DELETE FROM planner_people WHERE id = ? AND group_id = ?`, [
      req.params.id,
      groupId,
    ]);
    if (result.changes === 0) return res.status(404).json({ code: "PERSON_NOT_FOUND", message: "Nie znaleziono osoby" });

    res.json({ message: "Usunięto osobę" });
  } catch (error) {
    req.log.error({ err: error }, "Failed: DELETE /api/v1/planner/people/:id");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

// --- MEALS ------------------------------------------------------------------

// GET /api/v1/planner/meals?from=yyyy-MM-dd&to=yyyy-MM-dd -> meals in the range (inclusive)
router.get("/meals", async (req, res) => {
  const groupId = req.headers["x-group-id"];
  if (!groupId) return res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });

  const range = readRange(req.query);
  if (!range) return res.status(400).json({ code: "INVALID_DATE_RANGE", message: "Nieprawidłowy zakres dat" });

  try {
    // has_ingredients: false for a plain note and for a recipe with no ingredients - neither
    // adds anything to the shopping list, and the app tells the user so
    const meals = await req.db.all(
      `SELECT m.id, m.date, m.slot, m.title, m.person_id, m.recipe_id, m.servings, r.image_url,
              EXISTS (SELECT 1 FROM ingredients i WHERE i.recipe_id = m.recipe_id) AS has_ingredients
       FROM planner_meals m
       LEFT JOIN recipes r ON r.id = m.recipe_id
       WHERE m.group_id = ? AND m.date BETWEEN ? AND ?
       ORDER BY m.date ASC, m.created_at ASC, m.rowid ASC`,
      [groupId, range.from, range.to],
    );
    res.json(meals.map((meal) => ({ ...meal, has_ingredients: Boolean(meal.has_ingredients) })));
  } catch (error) {
    req.log.error({ err: error }, "Failed: GET /api/v1/planner/meals");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

// POST /api/v1/planner/meals
// Body: { date, slot, person_id?, recipe_id?, title? } - needs a recipe_id or a title
router.post("/meals", async (req, res) => {
  const groupId = req.headers["x-group-id"];
  if (!groupId) return res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });

  const { date, slot, recipe_id: recipeId, person_id: personId } = req.body || {};
  const { value: servings, error: servingsError } = readServings(req.body?.servings);
  let title = typeof req.body?.title === "string" ? req.body.title.trim() : "";

  if (!DATE_RE.test(date || "")) return res.status(400).json({ code: "INVALID_DATE", message: "Nieprawidłowa data" });
  if (!SLOTS.includes(slot)) return res.status(400).json({ code: "INVALID_MEAL", message: "Nieprawidłowy posiłek" });
  if (title.length > MAX_TITLE) return res.status(400).json({ code: "NAME_TOO_LONG", message: "Zbyt długa nazwa" });
  if (servingsError) return res.status(400).json(servingsError);

  try {
    if (personId) {
      const person = await req.db.get(`SELECT id FROM planner_people WHERE id = ? AND group_id = ?`, [
        personId,
        groupId,
      ]);
      if (!person) return res.status(404).json({ code: "PERSON_NOT_FOUND", message: "Nie znaleziono osoby" });
    }

    if (recipeId) {
      const recipe = await req.db.get(
        `SELECT id, name FROM recipes WHERE id = ? AND (group_id = ? OR is_global = 1) AND deleted_at IS NULL`,
        [recipeId, groupId],
      );
      if (!recipe) return res.status(404).json({ code: "RECIPE_NOT_FOUND", message: "Nie znaleziono przepisu" });
      if (!title) title = recipe.name;
    }

    if (!title) return res.status(400).json({ code: "MEAL_NEEDS_NAME", message: "Podaj nazwę posiłku lub wybierz przepis" });

    const id = randomUUID();
    await req.db.run(
      `INSERT INTO planner_meals (id, group_id, person_id, date, slot, recipe_id, title, servings)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      // servings only mean something for a recipe - a plain note has nothing to scale
      [id, groupId, personId || null, date, slot, recipeId || null, title, recipeId ? servings : null],
    );
    res.status(201).json({ id });
  } catch (error) {
    req.log.error({ err: error }, "Failed: POST /api/v1/planner/meals");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

// DELETE /api/v1/planner/meals/:id
router.delete("/meals/:id", async (req, res) => {
  const groupId = req.headers["x-group-id"];
  if (!groupId) return res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });

  try {
    const result = await req.db.run(`DELETE FROM planner_meals WHERE id = ? AND group_id = ?`, [
      req.params.id,
      groupId,
    ]);
    if (result.changes === 0) return res.status(404).json({ code: "MEAL_NOT_FOUND", message: "Nie znaleziono posiłku" });

    res.json({ message: "Usunięto posiłek" });
  } catch (error) {
    req.log.error({ err: error }, "Failed: DELETE /api/v1/planner/meals/:id");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

// --- SHOPPING ---------------------------------------------------------------

// GET /api/v1/planner/ingredients?from=&to=[&person_id=] -> ingredients of all planned
// recipes in the range, summed by name + unit (a recipe planned twice counts twice).
// person_id narrows it to that person's meals plus the shared ones.
router.get("/ingredients", async (req, res) => {
  const groupId = req.headers["x-group-id"];
  if (!groupId) return res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });

  const range = readRange(req.query);
  if (!range) return res.status(400).json({ code: "INVALID_DATE_RANGE", message: "Nieprawidłowy zakres dat" });

  const personId = req.query.person_id;

  try {
    const params = [groupId, range.from, range.to];
    let personFilter = "";
    if (personId) {
      personFilter = "AND (m.person_id = ? OR m.person_id IS NULL)";
      params.push(personId);
    }

    const ingredients = await req.db.all(
      // A meal planned for other servings than the recipe is written for scales its amounts;
      // without either number the amounts are taken as they are. An ingredient with no amount
      // ("do smaku", stored as an empty string) stays without one instead of summing to 0.
      `SELECT MIN(i.name) AS name, i.unit AS unit,
              ROUND(SUM(NULLIF(i.quantity, '') * CASE
                WHEN m.servings IS NOT NULL AND r.servings IS NOT NULL THEN m.servings * 1.0 / r.servings
                ELSE 1 END), 2) AS quantity
       FROM planner_meals m
       JOIN recipes r ON r.id = m.recipe_id
       JOIN ingredients i ON i.recipe_id = m.recipe_id
       WHERE m.group_id = ? AND m.date BETWEEN ? AND ? ${personFilter}
       GROUP BY LOWER(i.name), i.unit
       ORDER BY LOWER(MIN(i.name)) ASC`,
      params,
    );
    res.json(ingredients);
  } catch (error) {
    req.log.error({ err: error }, "Failed: GET /api/v1/planner/ingredients");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
  }
});

module.exports = router;
