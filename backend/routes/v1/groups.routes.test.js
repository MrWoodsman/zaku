import { describe, it, expect, beforeEach, afterEach } from "vitest";
import request from "supertest";
import { createApp } from "../../app.js";
import { initDB } from "../../db.js";

let app;
let db;

beforeEach(async () => {
  process.env.DB_PATH = ":memory:";
  db = await initDB();
  app = createApp(db);
});

afterEach(async () => {
  await db.close();
});

describe("nieznana grupa w x-group-id", () => {
  it("zwykłe zapytanie -> 401 i grupa NIE jest tworzona", async () => {
    const res = await request(app).get("/api/v1/lists").set("x-group-id", "DOM");

    expect(res.status).toBe(401);
    expect(res.body.message).toBe("Nieznana grupa");
    expect(await db.get(`SELECT id FROM groups WHERE id = 'DOM'`)).toBeUndefined();
  });

  it("istniejąca grupa przechodzi dalej", async () => {
    await db.run(`INSERT INTO groups (id, name) VALUES ('DOM-AB12', 'DOM-AB12')`);
    const res = await request(app).get("/api/v1/lists").set("x-group-id", "DOM-AB12");

    expect(res.status).toBe(200);
  });

  it("/api/test działa bez istniejącej grupy", async () => {
    const res = await request(app).get("/api/test").set("x-group-id", "NIE-MA");

    expect(res.status).toBe(200);
  });
});

describe("kody błędów (do tłumaczenia po stronie klienta)", () => {
  it("błąd ma kod obok polskiego komunikatu", async () => {
    const res = await request(app).get("/api/v1/lists").set("x-group-id", "DOM");

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ code: "UNKNOWN_GROUP", message: "Nieznana grupa" });
  });

  it("zły format kodu grupy -> kod i parametry do komunikatu", async () => {
    const res = await request(app).post("/api/v1/groups").send({ id: "x" });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe("INVALID_GROUP_CODE");
    expect(res.body.params).toEqual({ min: expect.any(Number), max: expect.any(Number) });
  });
});

describe("ustawienia grupy (waluta)", () => {
  beforeEach(async () => {
    await db.run(`INSERT INTO groups (id, name) VALUES ('DOM-AB12', 'DOM-AB12')`);
  });

  it("domyślna waluta to PLN", async () => {
    const res = await request(app).get("/api/v1/groups/settings").set("x-group-id", "DOM-AB12");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ currency: "PLN" });
  });

  it("zmienia walutę tylko tej grupy", async () => {
    await db.run(`INSERT INTO groups (id, name) VALUES ('INNA-GRUPA', 'INNA-GRUPA')`);

    const put = await request(app)
      .put("/api/v1/groups/settings")
      .set("x-group-id", "DOM-AB12")
      .send({ currency: "EUR" });
    expect(put.status).toBe(200);
    expect(put.body).toEqual({ currency: "EUR" });

    const mine = await request(app).get("/api/v1/groups/settings").set("x-group-id", "DOM-AB12");
    const other = await request(app).get("/api/v1/groups/settings").set("x-group-id", "INNA-GRUPA");
    expect(mine.body.currency).toBe("EUR");
    expect(other.body.currency).toBe("PLN");
  });

  it("nieznana waluta -> 400", async () => {
    const res = await request(app)
      .put("/api/v1/groups/settings")
      .set("x-group-id", "DOM-AB12")
      .send({ currency: "XXX" });

    expect(res.status).toBe(400);
  });

  it("bez grupy -> 401, nieznana grupa -> 401", async () => {
    const none = await request(app).get("/api/v1/groups/settings");
    const unknown = await request(app).get("/api/v1/groups/settings").set("x-group-id", "NIE-MA");

    expect(none.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(unknown.body.message).toBe("Nieznana grupa");
  });
});

describe("POST /api/v1/groups", () => {
  it("tworzy grupę i normalizuje kod -> 201", async () => {
    const res = await request(app).post("/api/v1/groups").send({ id: "  dom ab12 " });

    expect(res.status).toBe(201);
    expect(res.body.id).toBe("DOM-AB12");
    expect(await db.get(`SELECT id FROM groups WHERE id = 'DOM-AB12'`)).toBeTruthy();
  });

  it("zajęty kod -> 409", async () => {
    await request(app).post("/api/v1/groups").send({ id: "DOM-AB12" });
    const res = await request(app).post("/api/v1/groups").send({ id: "dom-ab12" });

    expect(res.status).toBe(409);
    expect(res.body.message).toBe("Taki kod już istnieje");
  });

  it.each([{ id: "" }, { id: "ab" }, { id: "a".repeat(65) }, { id: "DOM!@#" }, {}, { id: 123 }])(
    "nieprawidłowy kod %j -> 400",
    async (body) => {
      const res = await request(app).post("/api/v1/groups").send(body);

      expect(res.status).toBe(400);
    },
  );
});

describe("POST /api/v1/groups/join", () => {
  it("istniejąca grupa -> 200 z znormalizowanym kodem", async () => {
    await request(app).post("/api/v1/groups").send({ id: "DOM-AB12" });
    const res = await request(app).post("/api/v1/groups/join").send({ id: " dom-ab12 " });

    expect(res.status).toBe(200);
    expect(res.body.id).toBe("DOM-AB12");
  });

  it("brak grupy -> 404 i nic nie tworzy", async () => {
    const res = await request(app).post("/api/v1/groups/join").send({ id: "DOM" });

    expect(res.status).toBe(404);
    expect(res.body.message).toBe("Nie ma takiej grupy");
    expect(await db.get(`SELECT id FROM groups WHERE id = 'DOM'`)).toBeUndefined();
  });

  it("pusty kod -> 400", async () => {
    const res = await request(app).post("/api/v1/groups/join").send({});

    expect(res.status).toBe(400);
  });
});
