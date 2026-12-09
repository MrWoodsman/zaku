import { describe, it, expect, beforeEach, afterEach } from "vitest";
import request from "supertest";
import { createApp } from "../../app.js";
import { initDB } from "../../db.js";
import { seedGroups } from "../../testHelpers.js";

let app;
let db;
let ania;
let tomek;

const as = (deviceId, groupId = "g1") => ({ "x-group-id": groupId, "x-device-id": deviceId });

// A person in the group plus a device that says "that's me"
const addMember = async (name, deviceId) => {
  const person = await request(app)
    .post("/api/v1/planner/people")
    .set("x-group-id", "g1")
    .send({ name, color: "#f97316" });
  await request(app).put("/api/v1/members/me").set(as(deviceId)).send({ personId: person.body.id });
  return person.body.id;
};

const addTask = (deviceId, body) =>
  request(app)
    .post("/api/v1/tasks")
    .set(as(deviceId))
    .send({ title: "Zadanie", visibility: "shared", ...body });

const titles = async (deviceId, view = "all") => {
  const res = await request(app).get(`/api/v1/tasks?view=${view}`).set(as(deviceId));
  return res.body.map((task) => task.title);
};

beforeEach(async () => {
  process.env.DB_PATH = ":memory:";
  db = await initDB();
  app = createApp(db);
  await seedGroups(db);
  ania = await addMember("Ania", "phone-a");
  tomek = await addMember("Tomek", "phone-t");
});

afterEach(async () => {
  await db.close();
});

describe("POST /api/v1/tasks", () => {
  it("creates a task owned by the member of the device", async () => {
    const res = await addTask("phone-a", { plannedDate: "2030-01-02", plannedTime: "18:00" });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      createdBy: ania,
      plannedDate: "2030-01-02",
      plannedTime: "18:00",
      completedAt: null,
    });
  });

  it("drops a time without a date", async () => {
    const res = await addTask("phone-a", { plannedTime: "18:00" });
    expect(res.body.plannedTime).toBeNull();
  });

  it("rejects a private task from a device that is nobody", async () => {
    const res = await addTask("phone-x", { visibility: "private" });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe("TASK_NEEDS_OWNER");
  });

  it("rejects a missing title and a wrong date", async () => {
    expect((await addTask("phone-a", { title: "  " })).status).toBe(400);
    expect((await addTask("phone-a", { plannedDate: "jutro" })).status).toBe(400);
  });
});

describe("private tasks", () => {
  it("are visible and editable only for their owner", async () => {
    const secret = await addTask("phone-a", { title: "Prezent", visibility: "private" });
    await addTask("phone-a", { title: "Śmieci" });

    expect(await titles("phone-a")).toEqual(["Prezent", "Śmieci"]);
    expect(await titles("phone-a", "personal")).toEqual(["Prezent"]);
    expect(await titles("phone-t")).toEqual(["Śmieci"]);
    expect(await titles("phone-x")).toEqual(["Śmieci"]);

    const url = `/api/v1/tasks/${secret.body.id}`;
    expect((await request(app).put(url).set(as("phone-t")).send({ completed: true })).status).toBe(404);
    expect((await request(app).delete(url).set(as("phone-t"))).status).toBe(404);
  });

  it("only the author can change visibility", async () => {
    const task = await addTask("phone-a", {});
    const res = await request(app)
      .patch(`/api/v1/tasks/${task.body.id}`)
      .set(as("phone-t"))
      .send({ title: "Zadanie", visibility: "private" });

    expect(res.status).toBe(403);
  });

  it("are deleted with their owner, shared ones stay", async () => {
    await addTask("phone-a", { title: "Prezent", visibility: "private" });
    await addTask("phone-a", { title: "Śmieci" });

    await request(app).delete(`/api/v1/planner/people/${ania}`).set("x-group-id", "g1");

    const rows = await db.all(`SELECT title, created_by, deleted_at FROM tasks ORDER BY rowid`);
    expect(rows[0].deleted_at).not.toBeNull();
    expect(rows[1]).toMatchObject({ created_by: null, deleted_at: null });
  });
});

describe("completing", () => {
  it("remembers who was first and clears on undo", async () => {
    const task = await addTask("phone-a", {});
    const url = `/api/v1/tasks/${task.body.id}`;

    const done = await request(app).put(url).set(as("phone-t")).send({ completed: true });
    expect(done.body.completedBy).toBe(tomek);

    const again = await request(app).put(url).set(as("phone-a")).send({ completed: true });
    expect(again.body.completedBy).toBe(tomek);

    const undone = await request(app).put(url).set(as("phone-a")).send({ completed: false });
    expect(undone.body).toMatchObject({ completedAt: null, completedBy: null });
  });
});

describe("GET /api/v1/tasks/archive", () => {
  const doneOn = async (title, day) => {
    const task = await addTask("phone-a", { title, plannedDate: day });
    await db.run(`UPDATE tasks SET completed_at = ? WHERE id = ?`, [`${day} 12:00:00`, task.body.id]);
  };

  it("pages older done days, three at a time, and keeps them out of the list", async () => {
    for (const day of ["2020-01-01", "2020-01-02", "2020-01-03", "2020-01-04"]) await doneOn(day, day);

    expect(await titles("phone-a")).toEqual([]);

    const first = await request(app).get("/api/v1/tasks/archive").set(as("phone-a"));
    expect(first.body.tasks.map((task) => task.title)).toEqual(["2020-01-02", "2020-01-03", "2020-01-04"]);
    expect(first.body.nextCursor).toBe("2020-01-02");

    const second = await request(app)
      .get(`/api/v1/tasks/archive?before=${first.body.nextCursor}`)
      .set(as("phone-a"));
    expect(second.body.tasks.map((task) => task.title)).toEqual(["2020-01-01"]);
    expect(second.body.nextCursor).toBeNull();
  });
});
