// Creates a throwaway group full of demo data via the API, so every screen looks lived-in:
// 5 shopping lists (some items already bought), 4 recipes with photos, 3 planner people
// and a week of meals. Idempotent: does nothing if the group already has lists.
// Photos come from RECIPE_PHOTOS_DIR (default backend/uploads/recipes, the dev machine's own
// uploads, which are not in git); a recipe whose photo file is missing is created without one.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const API = process.env.API_URL ?? "http://localhost:3000/api/v1";
const uploads =
  process.env.RECIPE_PHOTOS_DIR ??
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../backend/uploads/recipes");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// [name, quantity, unit, alreadyBought]
const LISTS = [
  // created first -> shown last (the app sorts newest first); each gap >1 s, created_at is per second
  ["Urodziny", [["Napoje", 6, "szt."], ["Chipsy", 4, "szt."], ["Balony", 1, "op."], ["Tort", 1, "szt."]]],
  ["Piekarnia", [["Bułki", 6, "szt.", true], ["Chleb żytni", 1, "szt.", true], ["Drożdżówki", 4, "szt.", true]]],
  [
    "Na weekend",
    [["Dynia", 800, "g", true], ["Śmietanka", 1, "szt.", true], ["Bulion", 1, "op.", true], ["Cebula", 3, "szt."], ["Czosnek", 1, "szt."]],
  ],
  [
    "Drogeria",
    [["Szampon", 1, "szt."], ["Pasta do zębów", 2, "szt."], ["Mydło", 3, "szt."], ["Płyn do naczyń", 1, "szt."], ["Papier toaletowy", 1, "op.", true]],
  ],
  [
    "Biedronka",
    [
      ["Mleko", 2, "l", true],
      ["Chleb", 1, "szt.", true],
      ["Jajka", 10, "szt."],
      ["Masło", 1, "szt."],
      ["Pomidory", 500, "g"],
      ["Ser mozzarella", 200, "g"],
      ["Pierś z kurczaka", 500, "g"],
      ["Makaron", 300, "g"],
      ["Bazylia", 1, "szt."],
    ],
  ],
];

const RECIPES = {
  szak: {
    name: "Szakszuka",
    description: "Jajka w pikantnym sosie pomidorowym, gotowe w 20 minut.",
    time: 20,
    servings: 2,
    image: ["e4e1571a-4286-40dc-bc42-f6a9f7cd6f84.jpg", "image/jpeg"],
    ingredients: [["Jajka", 4, "szt."], ["Pomidory z puszki", 400, "g"], ["Papryka", 1, "szt."], ["Cebula", 1, "szt."]],
    steps: [["Smażenie", "Podsmaż cebulę i paprykę."], ["Sos", "Dodaj pomidory i duś 10 minut."], ["Jajka", "Wbij jajka i gotuj pod przykryciem."]],
  },
  dynia: {
    name: "Krem z dyni",
    description: "Aksamitna zupa z pieczonej dyni z odrobiną chilli.",
    time: 35,
    servings: 4,
    image: ["f34a8a6e-0581-4c57-bda6-178b7ddcc4b1.jpg", "image/jpeg"],
    ingredients: [["Dynia", 800, "g"], ["Cebula", 1, "szt."], ["Czosnek", 2, "szt."], ["Bulion", 700, "ml"], ["Śmietanka", 100, "ml"]],
    steps: [["Pieczenie", "Upiecz dynię w 200 stopniach przez 25 minut."], ["Gotowanie", "Zagotuj z cebulą, czosnkiem i bulionem."], ["Blendowanie", "Zblenduj i dodaj śmietankę."]],
  },
  zap: {
    name: "Zapiekanka z kurczakiem",
    description: "Makaron z kurczakiem w sosie pomidorowym pod grubą warstwą sera.",
    time: 45,
    servings: 4,
    image: ["zapiekanka_1512.webp", "image/webp"],
    ingredients: [["Pierś z kurczaka", 500, "g"], ["Makaron", 300, "g"], ["Sos pomidorowy", 400, "ml"], ["Ser mozzarella", 200, "g"], ["Cebula", 1, "szt."]],
    steps: [["Kurczak", "Podsmaż kurczaka z cebulą."], ["Składanie", "Wymieszaj z makaronem i sosem, przełóż do formy."], ["Zapiekanie", "Posyp serem i piecz 20 minut."]],
  },
  pom: {
    name: "Zupa pomidorowa z makaronem",
    description: "Klasyczna, rozgrzewająca, z nitkami i świeżą bazylią.",
    time: 40,
    servings: 4,
    image: ["zaupa_pomidorowa_1567.webp", "image/webp"],
    ingredients: [["Pomidory z puszki", 800, "g"], ["Bulion", 1000, "ml"], ["Makaron nitki", 100, "g"], ["Śmietanka", 100, "ml"], ["Bazylia", 10, "g"]],
    steps: [["Baza", "Zagotuj bulion z pomidorami."], ["Makaron", "Dodaj makaron i gotuj 5 minut."], ["Wykończenie", "Dolej śmietankę i posyp bazylią."]],
  },
};

const BREAKFAST = ["Tosty z awokado", "Jajecznica", "Owsianka z owocami", "Naleśniki z serkiem", "Omlet z warzywami", "Jogurt z granolą", "Kanapki z hummusem", "Płatki z mlekiem", "Jajka na miękko"];
const LUNCH = ["pom", "dynia", "zap", "szak", "pom", "dynia", "zap", "szak", "Obiad na mieście"];
const DINNER = ["Makaron z pesto", "zap", "Pizza na mieście", "szak", "Sałatka grecka", "Makaron z pesto", "pom", "Burgery domowe", "Kolacja u znajomych"];

export async function seedDemoGroup(rawId) {
  const groupId = rawId.trim().toUpperCase().replace(/\s+/g, "-"); // same normalisation as the backend
  const res = await fetch(`${API}/groups`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: groupId }),
  });
  if (!res.ok && res.status !== 409) throw new Error(`Cannot create group: ${res.status}`);

  const headers = { "Content-Type": "application/json", "x-group-id": groupId };
  const call = async (method, url, body) => {
    const r = await fetch(`${API}${url}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
    if (!r.ok) throw new Error(`${method} ${url} -> ${r.status}`);
    return r.json();
  };

  if (res.status === 409) {
    const existing = await call("GET", "/lists");
    if (Array.isArray(existing) ? existing.length : existing?.lists?.length) return false; // already seeded
  }

  // Shopping lists, then tick the "already bought" items
  for (const [name, items] of LISTS) {
    const { list } = await call("POST", "/lists", { name });
    for (const [n, quantity, unit] of items) await call("POST", `/lists/${list.id}/items`, { name: n, quantity, unit });
    const saved = await call("GET", `/lists/${list.id}`);
    const bought = new Set(items.filter((i) => i[3]).map((i) => i[0]));
    for (const item of saved.items ?? []) {
      if (bought.has(item.name)) await call("PUT", `/items/${item.id}`, { completed: true });
    }
    await sleep(1100); // created_at has 1 s resolution and lists are shown newest first
  }

  // Recipes with photos
  const recipeIds = {};
  for (const [key, r] of Object.entries(RECIPES)) {
    const form = new FormData();
    form.append("name", r.name);
    form.append("description", r.description);
    form.append("time_to_make", String(r.time));
    form.append("servings", String(r.servings));
    form.append("status", "published");
    form.append("ingredients", JSON.stringify(r.ingredients.map(([name, quantity, unit]) => ({ name, quantity, unit }))));
    form.append("steps", JSON.stringify(r.steps.map(([title, description], i) => ({ order: i + 1, title, description }))));
    const [file, type] = r.image;
    const photo = path.join(uploads, file);
    if (existsSync(photo)) form.append("image", new Blob([readFileSync(photo)], { type }), file);
    else console.warn(`Photo ${file} not found in ${uploads} - "${r.name}" has no image`);
    const rr = await fetch(`${API}/recipes`, { method: "POST", headers: { "x-group-id": groupId }, body: form });
    if (!rr.ok) throw new Error(`recipe ${r.name} -> ${rr.status}`);
    recipeIds[key] = (await rr.json()).id;
  }

  // Planner: three people, a week of meals (today -2 ... +6)
  const colors = { Ja: "#f97316", Kasia: "#ec4899", Tomek: "#3b82f6" };
  const people = {};
  for (const [name, color] of Object.entries(colors)) people[name] = (await call("POST", "/planner/people", { name, color })).id;

  const day = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const meal = (offset, slot, what, person) => {
    const body = { date: day(offset), slot };
    if (recipeIds[what]) body.recipe_id = recipeIds[what];
    else body.title = what;
    if (person) body.person_id = people[person];
    return call("POST", "/planner/meals", body);
  };
  for (let offset = -2; offset <= 6; offset++) {
    const i = offset + 2;
    await meal(offset, "breakfast", BREAKFAST[i]);
    await meal(offset, "lunch", LUNCH[i]);
    await meal(offset, "dinner", DINNER[i]);
    // a few per-person extras so the colours show up
    if (i % 2 === 0) await meal(offset, "lunch", "Sałatka z kurczakiem", "Kasia");
    if (i % 3 === 0) await meal(offset, "lunch", "Kanapki do pracy", "Tomek");
    if (i % 2 === 1) await meal(offset, "dinner", "Zupa krem z soczewicy", "Ja");
  }
  return true;
}
