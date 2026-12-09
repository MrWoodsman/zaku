const express = require("express");
const { randomUUID } = require("crypto");
const router = express.Router();
const { localDateString } = require("../../timezone");

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const VISIBILITIES = ["shared", "private"];
const VIEWS = ["all", "personal", "shared"];
const MAX_TITLE = 120;
const MAX_DESCRIPTION = 2000;
const ARCHIVE_DAYS_PER_PAGE = 3;

// The API speaks camelCase (shared/types.ts: Task)
const FIELDS = `
  id, title, description, visibility,
  planned_date AS plannedDate, planned_time AS plannedTime,
  created_by AS createdBy, created_at AS createdAt,
  completed_by AS completedBy, completed_at AS completedAt
`;

// A private task exists only for its owner. Used by EVERY read and write; with no member
// (`me` = null) "created_by = NULL" never matches, so only shared tasks are left.
const VISIBLE_TO_ME = `(visibility = 'shared' OR created_by = ?)`;

const viewScope = (view, me) => {
  if (view === "shared") return { sql: `visibility = 'shared'`, params: [] };
  if (view === "personal") return { sql: `visibility = 'private' AND created_by = ?`, params: [me] };
  return { sql: VISIBLE_TO_ME, params: [me] };
};

// Every request needs a group; req.me = the member this device is (or null)
router.use(async (req, res, next) => {
  const groupId = req.headers["x-group-id"];
  if (!groupId) return res.status(401).json({ code: "NO_GROUP", message: "Brak ID grupy" });

  try {
    const link = await req.db.get(
      `SELECT person_id FROM device_members WHERE device_id = ? AND group_id = ?`,
      [req.headers["x-device-id"] || "", groupId],
    );
    req.groupId = groupId;
    req.me = link?.person_id ?? null;
    next();
  } catch (error) {
    req.log.error({ err: error }, "Failed to read the member of a device");
    res.status(500).json({ code: "SERVER_ERROR", message: "Błąd" });
  }
});

// Another member's private task is reported as missing, not as forbidden
const findTask = (req, id) =>
  req.db.get(
    `SELECT ${FIELDS} FROM tasks
     WHERE id = ? AND group_id = ? AND deleted_at IS NULL AND ${VISIBLE_TO_ME}`,
    [id, req.groupId, req.me],
  );

const notFound = (res) =>
  res.status(404).json({ code: "TASK_NOT_FOUND", message: "Nie znaleziono zadania" });

const fail = (req, res, error, where) => {
  req.log.error({ err: error }, `Failed: ${where}`);
  res.status(500).json({ code: "SERVER_ERROR", message: "Błąd", error: error.message });
};

// Body of POST / PATCH -> { task } or { error } (a ready { code, message } body)
const readTask = (body = {}) => {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const { visibility } = body;
  const plannedDate = body.plannedDate || null;
  const plannedTime = body.plannedTime || null;

  if (!title) return { error: { code: "TASK_NEEDS_TITLE", message: "Podaj nazwę zadania" } };
  if (title.length > MAX_TITLE) return { error: { code: "NAME_TOO_LONG", message: "Zbyt długa nazwa" } };
  if (description.length > MAX_DESCRIPTION) {
    return { error: { code: "DESCRIPTION_TOO_LONG", message: "Zbyt długi opis" } };
  }
  if (!VISIBILITIES.includes(visibility)) {
    return { error: { code: "INVALID_VISIBILITY", message: "Nieprawidłowa widoczność" } };
  }
  if (plannedDate && !DATE_RE.test(plannedDate)) {
    return { error: { code: "INVALID_DATE", message: "Nieprawidłowa data" } };
  }
  if (plannedTime && !TIME_RE.test(plannedTime)) {
    return { error: { code: "INVALID_TIME", message: "Nieprawidłowa godzina" } };
  }

  return {
    task: {
      title,
      description: description || null,
      visibility,
      plannedDate,
      // a time means nothing without a day
      plannedTime: plannedDate ? plannedTime : null,
    },
  };
};

// GET /api/v1/tasks?view=all|personal|shared
// Everything still to do + done tasks that belong to today or later. A done task "belongs" to
// its planned day if that is today or later, otherwise to the day it was ticked off.
router.get("/", async (req, res) => {
  const view = req.query.view || "all";
  if (!VIEWS.includes(view)) return res.status(400).json({ code: "INVALID_VIEW", message: "Nieprawidłowy widok" });

  const today = localDateString();
  const scope = viewScope(view, req.me);

  try {
    const tasks = await req.db.all(
      `SELECT ${FIELDS} FROM tasks
       WHERE group_id = ? AND deleted_at IS NULL AND ${scope.sql}
         AND (completed_at IS NULL OR date(completed_at) >= ? OR planned_date >= ?)
       ORDER BY created_at ASC, rowid ASC`,
      [req.groupId, ...scope.params, today, today],
    );
    res.json(tasks);
  } catch (error) {
    fail(req, res, error, "GET /api/v1/tasks");
  }
});

// GET /api/v1/tasks/archive?view=&before=yyyy-MM-dd
// Done tasks of the few nearest days before `before` (default today) -> { tasks, nextCursor }
router.get("/archive", async (req, res) => {
  const view = req.query.view || "all";
  if (!VIEWS.includes(view)) return res.status(400).json({ code: "INVALID_VIEW", message: "Nieprawidłowy widok" });

  const today = localDateString();
  const before = req.query.before || today;
  if (!DATE_RE.test(before)) return res.status(400).json({ code: "INVALID_DATE", message: "Nieprawidłowa data" });

  const scope = viewScope(view, req.me);
  // the exact complement of the list above: done, and neither day is today or later
  const archived = `
    group_id = ? AND deleted_at IS NULL AND ${scope.sql}
    AND completed_at IS NOT NULL AND date(completed_at) < ?
    AND (planned_date IS NULL OR planned_date < ?)
  `;
  const params = [req.groupId, ...scope.params, before < today ? before : today, today];

  try {
    // one day more than a page, to know whether anything older exists
    const days = await req.db.all(
      `SELECT DISTINCT date(completed_at) AS day FROM tasks
       WHERE ${archived} ORDER BY day DESC LIMIT ?`,
      [...params, ARCHIVE_DAYS_PER_PAGE + 1],
    );
    const page = days.slice(0, ARCHIVE_DAYS_PER_PAGE).map((row) => row.day);
    if (page.length === 0) return res.json({ tasks: [], nextCursor: null });

    const tasks = await req.db.all(
      `SELECT ${FIELDS} FROM tasks
       WHERE ${archived} AND date(completed_at) IN (${page.map(() => "?").join(", ")})
       ORDER BY completed_at ASC, rowid ASC`,
      [...params, ...page],
    );
    res.json({ tasks, nextCursor: days.length > page.length ? page[page.length - 1] : null });
  } catch (error) {
    fail(req, res, error, "GET /api/v1/tasks/archive");
  }
});

// POST /api/v1/tasks -> Body: { title, description?, visibility, plannedDate?, plannedTime? }
router.post("/", async (req, res) => {
  const { task, error: invalid } = readTask(req.body);
  if (invalid) return res.status(400).json(invalid);
  if (task.visibility === "private" && !req.me) {
    return res.status(400).json({ code: "TASK_NEEDS_OWNER", message: "Wybierz, kim jesteś, żeby dodać zadanie osobiste" });
  }

  try {
    const id = randomUUID();
    await req.db.run(
      `INSERT INTO tasks (id, group_id, title, description, visibility, planned_date, planned_time, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, req.groupId, task.title, task.description, task.visibility, task.plannedDate, task.plannedTime, req.me],
    );
    res.status(201).json(await findTask(req, id));
  } catch (error) {
    fail(req, res, error, "POST /api/v1/tasks");
  }
});

// PUT /api/v1/tasks/:id -> Body: { completed: boolean }
router.put("/:id", async (req, res) => {
  const completed = req.body?.completed;
  if (typeof completed !== "boolean") {
    return res.status(400).json({ code: "INVALID_REQUEST", message: "Nieprawidłowe żądanie" });
  }

  try {
    if (!(await findTask(req, req.params.id))) return notFound(res);

    if (completed) {
      // "completed_at IS NULL": a second tick (another phone) keeps who was first
      await req.db.run(
        `UPDATE tasks SET completed_at = datetime('now','localtime'), completed_by = ?,
                          updated_at = datetime('now','localtime')
         WHERE id = ? AND completed_at IS NULL`,
        [req.me, req.params.id],
      );
    } else {
      await req.db.run(
        `UPDATE tasks SET completed_at = NULL, completed_by = NULL,
                          updated_at = datetime('now','localtime')
         WHERE id = ?`,
        [req.params.id],
      );
    }
    res.json(await findTask(req, req.params.id));
  } catch (error) {
    fail(req, res, error, "PUT /api/v1/tasks/:id");
  }
});

// PATCH /api/v1/tasks/:id -> Replaces the editable fields (same body as POST)
router.patch("/:id", async (req, res) => {
  const { task, error: invalid } = readTask(req.body);
  if (invalid) return res.status(400).json(invalid);

  try {
    const current = await findTask(req, req.params.id);
    if (!current) return notFound(res);

    const isOwner = req.me !== null && current.createdBy === req.me;
    if (task.visibility !== current.visibility && !isOwner) {
      return res.status(403).json({ code: "TASK_NOT_OWNER", message: "Widoczność może zmienić tylko autor zadania" });
    }

    await req.db.run(
      `UPDATE tasks SET title = ?, description = ?, visibility = ?, planned_date = ?, planned_time = ?,
                        updated_at = datetime('now','localtime')
       WHERE id = ?`,
      [task.title, task.description, task.visibility, task.plannedDate, task.plannedTime, req.params.id],
    );
    res.json(await findTask(req, req.params.id));
  } catch (error) {
    fail(req, res, error, "PATCH /api/v1/tasks/:id");
  }
});

// DELETE /api/v1/tasks/:id -> soft delete
router.delete("/:id", async (req, res) => {
  try {
    if (!(await findTask(req, req.params.id))) return notFound(res);

    await req.db.run(`UPDATE tasks SET deleted_at = datetime('now','localtime') WHERE id = ?`, [req.params.id]);
    res.status(204).end();
  } catch (error) {
    fail(req, res, error, "DELETE /api/v1/tasks/:id");
  }
});

module.exports = router;
