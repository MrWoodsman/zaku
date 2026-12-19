require("dotenv").config();
const sqlite3 = require("sqlite3");
const { open } = require("sqlite");
const path = require("path");
const fs = require("fs");
const { logger } = require("./logger");

async function initDB() {
  const dbPath = process.env.DB_PATH || path.join(__dirname, "data", "database.sqlite");

  const dirPath = path.dirname(dbPath);

  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    logger.info(`Utworzono brakujący folder dla bazy danych: ${dirPath}`);
  }

  const db = await open({
    filename: dbPath,
    driver: sqlite3.Database,
  });

  // Włączamy FOREIGN KEY constraints
  await db.exec("PRAGMA foreign_keys = ON;");

  // Tworzymy tabelę Grup
  await db.exec(`
    CREATE TABLE IF NOT EXISTS groups (
      id TEXT PRIMARY KEY,
      name TEXT,
      created_at DATETIME DEFAULT (datetime('now','localtime'))
    )
  `);

  // Currency of the group's amounts (deposits...). Only a label - amounts are never converted.
  // Added after the table existed.
  const groupColumns = await db.all(`PRAGMA table_info(groups)`);
  if (!groupColumns.some((column) => column.name === "currency")) {
    await db.exec(`ALTER TABLE groups ADD COLUMN currency TEXT NOT NULL DEFAULT 'PLN'`);
  }

  // Tworzymy tabelę List
  await db.exec(`
    CREATE TABLE IF NOT EXISTS lists (
      id TEXT PRIMARY KEY,
      group_id TEXT,
      name TEXT,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      deleted_at DATETIME DEFAULT NULL,
      FOREIGN KEY (group_id) REFERENCES groups(id)
    )
  `);

  // Tworzymy tabelę Produktów
  await db.exec(`
    CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      list_id TEXT,
      name TEXT,
      quantity REAL,
      unit TEXT,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      completed_at DATETIME DEFAULT NULL,
      deleted_at DATETIME DEFAULT NULL,
      FOREIGN KEY (list_id) REFERENCES lists(id)
    )
  `);

  // Who ticked the item off (NULL = still to buy, unknown device, or bought before this was
  // recorded). Added after the table existed; planner_people is created further down, which
  // SQLite allows for a foreign key.
  const itemColumns = await db.all(`PRAGMA table_info(items)`);
  if (!itemColumns.some((column) => column.name === "completed_by")) {
    await db.exec(
      `ALTER TABLE items ADD COLUMN completed_by TEXT DEFAULT NULL REFERENCES planner_people(id) ON DELETE SET NULL`,
    );
  }

  // Generated once on first run and reused forever after - existing push
  // subscriptions are tied to this exact key pair, so it must stay stable.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS vapid_keys (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      public_key TEXT NOT NULL,
      private_key TEXT NOT NULL
    )
  `);

  // One push subscription per device (browser). Re-subscribing (e.g. after
  // switching group) just overwrites the row for that deviceId.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS push_subscriptions (
      device_id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL,
      endpoint TEXT NOT NULL,
      p256dh TEXT NOT NULL,
      auth TEXT NOT NULL,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (group_id) REFERENCES groups(id)
    )
  `);

  // Which notifications a device wants, and in which language. Kept apart from
  // push_subscriptions, so the choices survive turning push off and on again.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS notification_settings (
      device_id TEXT PRIMARY KEY,
      list_changes INTEGER NOT NULL DEFAULT 1,
      deposit_reminders INTEGER NOT NULL DEFAULT 0,
      locale TEXT NOT NULL DEFAULT 'pl'
    )
  `);

  // Tracks, per device, when a list was last opened/seen (no user accounts, so
  // "who saw what" is keyed by the client-generated deviceId, not a user id)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS list_views (
      device_id TEXT NOT NULL,
      list_id TEXT NOT NULL,
      last_seen_at DATETIME DEFAULT (datetime('now','localtime')),
      PRIMARY KEY (device_id, list_id),
      FOREIGN KEY (list_id) REFERENCES lists(id)
    )
  `);

  // Tworzeymy tabele Przepisów
  await db.exec(`
    CREATE TABLE IF NOT EXISTS recipes (
      id TEXT PRIMARY KEY,
      group_id TEXT,
      name TEXT,
      description TEXT,
      image_url TEXT,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      last_update DATETIME DEFAULT (datetime('now','localtime')),
      deleted_at DATETIME DEFAULT NULL,
      time_to_make INTEGER,
      is_global BOOLEAN DEFAULT 0,
      status TEXT DEFAULT 'draft',
      FOREIGN KEY (group_id) REFERENCES groups(id)
    )
  `);

  // Tworzymy tabele składników
  await db.exec(`
  CREATE TABLE IF NOT EXISTS ingredients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipe_id TEXT NOT NULL,
      name TEXT NOT NULL,
      quantity REAL,
      unit TEXT,
      FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
  );
`);

  // Tworzymy tabele krokó
  await db.exec(`
  CREATE TABLE IF NOT EXISTS steps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipe_id TEXT NOT NULL,
      "order" INTEGER NOT NULL,
      title TEXT,
      description TEXT,
      image_url TEXT,
      FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
  );
`);

  // Static, global list of shops for deposits (same for every group)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS shops (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE COLLATE NOCASE
    )
  `);

  // Seeded on every startup - INSERT OR IGNORE skips names that already exist,
  // so adding a new shop is just appending it to this array.
  const SHOPS = [
    "Biedronka", "Lidl", "Kaufland", "Auchan", "Carrefour", "Carrefour Express",
    "Dino", "Netto", "Aldi", "Żabka", "Stokrotka", "Intermarché", "E.Leclerc",
    "Polomarket", "Lewiatan", "Delikatesy Centrum", "Groszek", "Spar", "Eurospar",
    "Topaz", "Mila", "Społem", "Chata Polska", "Top Market", "Prim Market",
    "Euro Sklep", "ABC", "Odido", "Freshmarket", "Livio", "Gram Market",
    "Frac", "Arhelan", "Biedronka Express", "Makro", "Selgros", "Rossmann",
    "Hebe", "Orlen", "Circle K", "BP", "Shell", "MOL", "Amic Energy",
    "Inny",
  ];
  const placeholders = SHOPS.map(() => "(?)").join(", ");
  await db.run(`INSERT OR IGNORE INTO shops (name) VALUES ${placeholders}`, SHOPS);

  // Per-group shop preference. No row = normal shop; 'favorite' = shown first;
  // 'hidden' = not shown in the shop picker (still visible on existing deposits).
  await db.exec(`
    CREATE TABLE IF NOT EXISTS group_shop_preferences (
      group_id TEXT NOT NULL,
      shop_id INTEGER NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('favorite', 'hidden')),
      PRIMARY KEY (group_id, shop_id),
      FOREIGN KEY (group_id) REFERENCES groups(id),
      FOREIGN KEY (shop_id) REFERENCES shops(id)
    )
  `);

  // Deposit (bottle return) vouchers
  await db.exec(`
    CREATE TABLE IF NOT EXISTS deposits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id TEXT NOT NULL,
      shop_id INTEGER,
      value REAL NOT NULL,
      code TEXT,
      expiring_date DATETIME,
      image_url TEXT,
      added_at DATETIME DEFAULT (datetime('now','localtime')),
      used_at DATETIME DEFAULT NULL,
      deleted_at DATETIME DEFAULT NULL,
      FOREIGN KEY (group_id) REFERENCES groups(id),
      FOREIGN KEY (shop_id) REFERENCES shops(id)
    )
  `);

  await db.exec(`CREATE INDEX IF NOT EXISTS idx_deposits_group ON deposits (group_id)`);

  // Expiry reminders already sent, one row per voucher and stage (7, 3, 1, 0 days before),
  // so a server restart or a second run on the same day never sends the same one twice
  await db.exec(`
    CREATE TABLE IF NOT EXISTS deposit_reminders (
      deposit_id INTEGER NOT NULL,
      days_before INTEGER NOT NULL,
      sent_at DATETIME DEFAULT (datetime('now','localtime')),
      PRIMARY KEY (deposit_id, days_before),
      FOREIGN KEY (deposit_id) REFERENCES deposits(id) ON DELETE CASCADE
    )
  `);

  // Full-quality original of the photo (image_url is the light display version).
  // Added after the table existed, and SQLite has no "ADD COLUMN IF NOT EXISTS".
  const depositColumns = await db.all(`PRAGMA table_info(deposits)`);
  if (!depositColumns.some((column) => column.name === "image_original_url")) {
    await db.exec(`ALTER TABLE deposits ADD COLUMN image_original_url TEXT DEFAULT NULL`);
  }

  // Barcode format: "gs1" (GS1-128, Code128 with a leading FNC1) or NULL (plain Code128)
  if (!depositColumns.some((column) => column.name === "code_format")) {
    await db.exec(`ALTER TABLE deposits ADD COLUMN code_format TEXT DEFAULT NULL`);
  }

  // v0.59.0 stored GS1 codes in "human readable" form with brackets, e.g. "(20)10(00)...".
  // Strip them back to the printed digits and remember it's GS1. Safe to run every start.
  await db.exec(`
    UPDATE deposits
    SET code = REPLACE(REPLACE(code, '(', ''), ')', ''), code_format = 'gs1'
    WHERE code LIKE '(%'
  `);

  // Meal planner: people the group plans meals for (no accounts - just a name and a color)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS planner_people (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL,
      name TEXT NOT NULL,
      color TEXT NOT NULL,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (group_id) REFERENCES groups(id)
    )
  `);

  // Which member (planner person) this device belongs to, per group - the "who are you" answer.
  // Several devices can be one member (phone + tablet); a member without a device is fine too
  // (kids, guests). Deleting the member unlinks its devices, which then ask again.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS device_members (
      device_id TEXT NOT NULL,
      group_id TEXT NOT NULL,
      person_id TEXT NOT NULL,
      PRIMARY KEY (device_id, group_id),
      FOREIGN KEY (group_id) REFERENCES groups(id),
      FOREIGN KEY (person_id) REFERENCES planner_people(id) ON DELETE CASCADE
    )
  `);

  // Planned meals. person_id NULL = shared (for everyone). recipe_id NULL = a plain note
  // ("pizza na mieście") - title always holds the text, so a meal survives its recipe
  // being deleted.
  // The allowed slots are validated by the route, not by a CHECK - a CHECK can't be
  // changed in SQLite without rebuilding the table, and new slots keep coming.
  const createMealsTable = (name) => `
    CREATE TABLE IF NOT EXISTS ${name} (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL,
      person_id TEXT,
      date TEXT NOT NULL,
      slot TEXT NOT NULL,
      recipe_id TEXT,
      title TEXT NOT NULL,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (group_id) REFERENCES groups(id),
      FOREIGN KEY (person_id) REFERENCES planner_people(id) ON DELETE SET NULL,
      FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE SET NULL
    )
  `;
  await db.exec(createMealsTable("planner_meals"));

  // The first version had CHECK (slot IN ('breakfast', 'lunch', 'dinner')) - rebuild without it
  const mealsTable = await db.get(`SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'planner_meals'`);
  if (/CHECK\s*\(\s*slot/i.test(mealsTable.sql)) {
    await db.exec("BEGIN");
    try {
      await db.exec(`DROP INDEX IF EXISTS idx_planner_meals_group_date`);
      await db.exec(`ALTER TABLE planner_meals RENAME TO planner_meals_old`);
      await db.exec(createMealsTable("planner_meals"));
      await db.exec(`
        INSERT INTO planner_meals (id, group_id, person_id, date, slot, recipe_id, title, created_at)
        SELECT id, group_id, person_id, date, slot, recipe_id, title, created_at FROM planner_meals_old
        ORDER BY rowid
      `);
      await db.exec(`DROP TABLE planner_meals_old`);
      await db.exec("COMMIT");
    } catch (error) {
      await db.exec("ROLLBACK");
      throw error;
    }
  }

  await db.exec(`CREATE INDEX IF NOT EXISTS idx_planner_meals_group_date ON planner_meals (group_id, date)`);

  // Which meals of the day a person wants to see (comma-separated slots, NULL = the default three).
  // Added after the table existed.
  const peopleColumns = await db.all(`PRAGMA table_info(planner_people)`);
  if (!peopleColumns.some((column) => column.name === "slots")) {
    await db.exec(`ALTER TABLE planner_people ADD COLUMN slots TEXT DEFAULT NULL`);
  }

  // Servings the ingredient amounts are written for. NULL = the author never said, so the
  // recipe can't be scaled (existing recipes stay like that until someone fills it in).
  const recipeColumns = await db.all(`PRAGMA table_info(recipes)`);
  if (!recipeColumns.some((column) => column.name === "servings")) {
    await db.exec(`ALTER TABLE recipes ADD COLUMN servings INTEGER DEFAULT NULL`);
  }

  // How many servings a planned recipe is cooked for (NULL = as the recipe says). Added after
  // the table existed.
  const mealColumns = await db.all(`PRAGMA table_info(planner_meals)`);
  if (!mealColumns.some((column) => column.name === "servings")) {
    await db.exec(`ALTER TABLE planner_meals ADD COLUMN servings INTEGER DEFAULT NULL`);
  }

  // Household tasks. planned_date / planned_time are plain "YYYY-MM-DD" / "HH:mm" (no time zone).
  // completed_at NULL = still to do. A private task belongs to created_by and only they see it.
  // visibility is validated by the route, not by a CHECK (same reason as planner_meals.slot).
  await db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      visibility TEXT NOT NULL DEFAULT 'shared',
      planned_date TEXT,
      planned_time TEXT,
      created_by TEXT,
      created_at DATETIME DEFAULT (datetime('now','localtime')),
      updated_at DATETIME DEFAULT (datetime('now','localtime')),
      completed_by TEXT,
      completed_at DATETIME DEFAULT NULL,
      deleted_at DATETIME DEFAULT NULL,
      FOREIGN KEY (group_id) REFERENCES groups(id),
      FOREIGN KEY (created_by) REFERENCES planner_people(id) ON DELETE SET NULL,
      FOREIGN KEY (completed_by) REFERENCES planner_people(id) ON DELETE SET NULL
    )
  `);

  await db.exec(`CREATE INDEX IF NOT EXISTS idx_tasks_group ON tasks (group_id, completed_at)`);

  logger.info("Baza danych SQLite została załadowana i tabele są gotowe!");
  return db;
}

// Eksportujemy funkcję, żeby wywołać ją w index.js
module.exports = { initDB };
