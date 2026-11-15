const express = require("express");
const router = express.Router();

const MIN_LENGTH = 3;
const MAX_LENGTH = 64;
// Letters (incl. Polish), digits, dash and underscore
const ALLOWED = /^[\p{L}\p{N}_-]+$/u;

// Single source of truth for the group code format: trim, uppercase, spaces -> "-"
function normalizeGroupId(raw) {
  if (typeof raw !== "string") return "";
  return raw.trim().toUpperCase().replace(/\s+/g, "-");
}

// POST /api/v1/groups -> Creates a group with the given code (the only place groups are created)
router.post("/", async (req, res) => {
  const id = normalizeGroupId(req.body?.id);
  if (id.length < MIN_LENGTH || id.length > MAX_LENGTH || !ALLOWED.test(id)) {
    return res.status(400).json({
      code: "INVALID_GROUP_CODE",
      params: { min: MIN_LENGTH, max: MAX_LENGTH },
      message: `Kod grupy musi mieć ${MIN_LENGTH}-${MAX_LENGTH} znaków (litery, cyfry, - lub _)`,
    });
  }

  try {
    const existing = await req.db.get(`SELECT id FROM groups WHERE id = ?`, [id]);
    if (existing) return res.status(409).json({ code: "GROUP_CODE_TAKEN", message: "Taki kod już istnieje" });

    await req.db.run(`INSERT INTO groups (id, name) VALUES (?, ?)`, [id, id]);
    res.status(201).json({ id });
  } catch (err) {
    req.log.error({ err }, "Failed to create group");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd serwera" });
  }
});

// POST /api/v1/groups/join -> Confirms the group exists (never creates it)
router.post("/join", async (req, res) => {
  const id = normalizeGroupId(req.body?.id);
  if (!id) return res.status(400).json({ code: "ENTER_GROUP_CODE", message: "Podaj kod grupy" });

  try {
    const existing = await req.db.get(`SELECT id FROM groups WHERE id = ?`, [id]);
    if (!existing) return res.status(404).json({ code: "UNKNOWN_GROUP", message: "Nie ma takiej grupy" });
    res.json({ id });
  } catch (err) {
    req.log.error({ err }, "Failed to join group");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd serwera" });
  }
});

// Currencies a group can pick (ISO 4217). Keep in sync with frontend/src/config/currencies.ts.
const CURRENCIES = ["PLN", "EUR", "USD", "GBP", "CZK", "CHF", "SEK", "NOK", "DKK", "HUF", "RON", "UAH"];

// Group endpoints skip the group check in app.js, so the settings ones do it themselves
async function findGroup(req, res) {
  const groupId = req.headers["x-group-id"];
  if (!groupId) {
    res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });
    return null;
  }

  const group = await req.db.get(`SELECT id, currency FROM groups WHERE id = ?`, [groupId]);
  if (!group) {
    res.status(401).json({ code: "UNKNOWN_GROUP", message: "Nieznana grupa" });
    return null;
  }
  return group;
}

// GET /api/v1/groups/settings -> Settings shared by the whole group: { currency }
router.get("/settings", async (req, res) => {
  try {
    const group = await findGroup(req, res);
    if (!group) return;
    res.json({ currency: group.currency });
  } catch (err) {
    req.log.error({ err }, "Failed to read group settings");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd serwera" });
  }
});

// PUT /api/v1/groups/settings -> Body: { currency }. Only changes the label of the amounts.
router.put("/settings", async (req, res) => {
  try {
    const group = await findGroup(req, res);
    if (!group) return;

    const currency = req.body?.currency;
    if (!CURRENCIES.includes(currency)) {
      return res.status(400).json({ code: "INVALID_CURRENCY", message: "Nieprawidłowa waluta" });
    }

    await req.db.run(`UPDATE groups SET currency = ? WHERE id = ?`, [currency, group.id]);
    res.json({ currency });
  } catch (err) {
    req.log.error({ err }, "Failed to update group settings");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd serwera" });
  }
});

module.exports = router;
module.exports.normalizeGroupId = normalizeGroupId;
