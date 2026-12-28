// FR Creative Design backend
// sqlite db in data/, old products.json auto-migrates on first run
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";
import crypto from "node:crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4001;
const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "fr-creative-design.db");
const LEGACY_JSON = path.join(DATA_DIR, "products.json");
const UPLOAD_DIR = path.join(__dirname, "uploads");

const SEED = [
  {
    id: "p1",
    name: "Rose Bouquet",
    category: "bouquet",
    price: 1500,
    image: "/images/rose-bouquet.jpg",
    best: true,
    active: true,
    desc: "Fresh real roses wrapped beautifully with ribbon. Red, pink, white colours.",
  },
  {
    id: "p2",
    name: "Money Bouquet",
    category: "bouquet",
    price: 2000,
    image: "/images/hero.jpg",
    best: false,
    active: true,
    desc: "Creative money bouquet — perfect for birthdays & celebrations.",
  },
  {
    id: "p3",
    name: "Mini Bouquet",
    category: "bouquet",
    price: 800,
    image: "/images/love.jpg",
    best: false,
    active: true,
    desc: "Small & cute mini bouquet, budget friendly gift.",
  },
  {
    id: "p4",
    name: "Photo Frame",
    category: "frames",
    price: 1200,
    image: "/images/photo-frame.jpg",
    best: true,
    active: true,
    desc: "Beautiful photo frame with your favourite photo printed.",
  },
  {
    id: "p5",
    name: "LED Photo Frame",
    category: "frames",
    price: 2500,
    image: "/images/photo-frame.jpg",
    best: false,
    active: true,
    desc: "Glowing LED frame — looks magical at night.",
  },
  {
    id: "p6",
    name: "Magic Mug Print",
    category: "mug",
    price: 1000,
    image: "/images/mug.jpg",
    best: true,
    active: true,
    desc: "Photo appears when hot water is poured! Super fun gift.",
  },
  {
    id: "p7",
    name: "Custom Photo Mug",
    category: "mug",
    price: 900,
    image: "/images/mug.jpg",
    best: false,
    active: true,
    desc: "Your photo + name printed on a quality mug.",
  },
  {
    id: "p8",
    name: "Photo Bouquet",
    category: "photo",
    price: 1800,
    image: "/images/photo-bouquet.jpg",
    best: true,
    active: true,
    desc: "Bouquet made with your photos — unforgettable gift.",
  },
  {
    id: "p9",
    name: "Photo Explosion Box",
    category: "photo",
    price: 2200,
    image: "/images/photo-bouquet.jpg",
    best: false,
    active: true,
    desc: "Opens up into photos & messages. Wow factor guaranteed!",
  },
  {
    id: "p10",
    name: "Custom Gift Hamper",
    category: "hamper",
    price: 3000,
    image: "/images/hamper.jpg",
    best: true,
    active: true,
    desc: "Chocolates, snacks, flowers & more — packed your way.",
  },
  {
    id: "p11",
    name: "Birthday Hamper",
    category: "hamper",
    price: 3500,
    image: "/images/birthday.jpg",
    best: false,
    active: true,
    desc: "Birthday special hamper with cake topper & balloons.",
  },
  {
    id: "p12",
    name: "Magazine Book",
    category: "magazine",
    price: 1500,
    image: "/images/magazine.jpg",
    best: false,
    active: true,
    desc: "Your story as a magazine — photos, memories & messages.",
  },
  {
    id: "p13",
    name: "Chocolate Bouquet",
    category: "chocolate",
    price: 2000,
    image: "/images/chocolate-bouquet.jpg",
    best: true,
    active: true,
    desc: "Chocolates arranged as a beautiful bouquet.",
  },
  {
    id: "p14",
    name: "Accessory Bouquet",
    category: "accessory",
    price: 2500,
    image: "/images/hero.jpg",
    best: false,
    active: true,
    desc: "Jewellery & accessories arranged in a bouquet style.",
  },
  {
    id: "p15",
    name: "Perfume Gift Set",
    category: "accessory",
    price: 2800,
    image: "/images/hamper.jpg",
    best: false,
    active: true,
    desc: "Perfume + accessories in a cute gift box.",
  },
  {
    id: "p16",
    name: "Ribbon Flower Bouquet",
    category: "bouquet",
    price: 1500,
    image: "/images/ribbon-bouquet.jpg",
    best: false,
    active: true,
    desc: "Handmade ribbon roses that last forever — a keepsake gift.",
  },
  {
    id: "p17",
    name: "Natural Flower Bouquet",
    category: "bouquet",
    price: 2500,
    image: "/images/natural-bouquet.jpg",
    best: true,
    active: true,
    desc: "Fresh natural flowers, made to order for your special day.",
  },
  {
    id: "p18",
    name: "Single Rose Bouquet",
    category: "bouquet",
    price: 350,
    image: "/images/single-rose.jpg",
    best: false,
    active: true,
    desc: "Sweet single satin rose bouquet — a small surprise that says a lot.",
  },
  {
    id: "p19",
    name: "Single Rose with Glitters",
    category: "bouquet",
    price: 450,
    image: "/images/single-rose-glitter.jpg",
    best: false,
    active: true,
    desc: "Single satin rose with a sparkly glitter finish — small gift, extra shine.",
  },
  {
    id: "p20",
    name: "7 Roses with Glitters",
    category: "bouquet",
    price: 1700,
    image: "/images/seven-rose-glitter.jpg",
    best: true,
    active: true,
    desc: "Seven glitter satin roses — sparkle that lasts forever. Any colour you like.",
  },
  {
    id: "p21",
    name: "7 Roses Birthday Ribbon Bouquet",
    category: "bouquet",
    price: 1750,
    image: "/images/birthday-ribbon-roses.jpg",
    best: true,
    active: true,
    desc: "Seven satin roses with a Happy Birthday greeting ribbon — the perfect birthday surprise.",
  },
  {
    id: "p22",
    name: "10 Roses Double Colour Bouquet",
    category: "bouquet",
    price: 2500,
    image: "/images/double-colour-roses.jpg",
    best: true,
    active: true,
    desc: "Ten double-colour satin roses — pick any two colours, handmade to order.",
  },
  {
    id: "p23",
    name: "Gold Butterfly (Extra)",
    category: "bouquet",
    price: 80,
    image: "/images/gold-butterfly.jpg",
    best: false,
    active: true,
    desc: "Add a golden butterfly decoration to any bouquet for just Rs. 80 — mention it in your order note!",
  },
];

const DEFAULT_CATEGORIES = [
  { id: "bouquet", name: "Bouquets", ico: "💐" },
  { id: "frames", name: "Frames", ico: "🖼️" },
  { id: "mug", name: "Mug Print", ico: "☕" },
  { id: "photo", name: "Photo Bouquet", ico: "📸" },
  { id: "hamper", name: "Gift Hamper", ico: "🎁" },
  { id: "magazine", name: "Magazine Book", ico: "📖" },
  { id: "chocolate", name: "Chocolate Bouquet", ico: "🍫" },
  { id: "accessory", name: "Accessory Bouquet", ico: "💍" },
];

const DEFAULT_REVIEWS = [
  {
    id: "seed-r1",
    name: "Nimal Perera",
    product: "Rose Bouquet",
    rating: 5,
    text: "The rose bouquet was even more beautiful than the photo! My girlfriend loved it so much. Thank you FR Creative Design!",
    image: "",
  },
  {
    id: "seed-r2",
    name: "Sanduni Fernando",
    product: "Photo Frame",
    rating: 5,
    text: "Ordered a photo frame for my mom's birthday. The quality is amazing and delivery was super fast. Highly recommended!",
    image: "",
  },
  {
    id: "seed-r3",
    name: "Amaya Silva",
    product: "Magic Mug",
    rating: 5,
    text: "The magic mug is so cool! Photo appears when hot water is poured. Best gift idea for my boyfriend's birthday. 💯",
    image: "",
  },
  {
    id: "seed-fb1",
    name: "Saliha Sis",
    product: "Natural Flower Bouquet",
    rating: 5,
    text: "Sisss thank you so much flower bouquet ekta... Eka marama lassanii... Natural flowers nisa bayen hitiye... Habaii oya lassanta hadala dunna flower bouquet eka marama fresh wa thibba thank you so so so much.... 🥹🫂❤️",
    image: "/images/customer-feedback-saliha.jpg",
  },
  {
    id: "seed-fb2",
    name: "Birthday Customer",
    product: "Roses Bouquet",
    rating: 5,
    text: "Birthday surprise eka ta ganna blue roses bouquet eka harima lassanai! Thank you so much FR Creative Design 💐✨",
    image: "/images/customer-birthday-bouquet.jpg",
  },
  {
    id: "seed-fb3",
    name: "Happy Customer",
    product: "Flower Bouquet",
    rating: 5,
    text: "Alhamdulillah done ✅✨ Flower bouquet eka godak lassanai. Thank you FR Creative Design! 💐",
    image: "/images/customer-green-bouquet.jpg",
  },
];

// sqlite setup
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const db = new Database(DB_FILE);
db.pragma("journal_mode = WAL");
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id         TEXT PRIMARY KEY,
    name       TEXT NOT NULL,
    category   TEXT NOT NULL DEFAULT 'bouquet',
    price      REAL NOT NULL DEFAULT 0,
    desc       TEXT DEFAULT '',
    image      TEXT DEFAULT '',
    best       INTEGER DEFAULT 0,
    active     INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    admin_id INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS recovery_codes (
    email TEXT PRIMARY KEY,
    code_hash TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id         TEXT PRIMARY KEY,
    name       TEXT NOT NULL,
    ico        TEXT DEFAULT '🎁',
    sort_order INTEGER DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS reviews (
    id         TEXT PRIMARY KEY,
    name       TEXT NOT NULL,
    product    TEXT DEFAULT '',
    rating     INTEGER DEFAULT 5,
    text       TEXT DEFAULT '',
    image      TEXT DEFAULT '',
    active     INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0
  )
`);

// add new columns to old dbs (keeps existing data)
const catCols = db
  .prepare("PRAGMA table_info(categories)")
  .all()
  .map((r) => r.name);
if (!catCols.includes("image"))
  db.exec("ALTER TABLE categories ADD COLUMN image TEXT DEFAULT ''");
if (!catCols.includes("onwards_price"))
  db.exec("ALTER TABLE categories ADD COLUMN onwards_price INTEGER");

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  const [salt, expected] = String(stored || "").split(":");
  if (!salt || !expected) return false;
  const actual = crypto.scryptSync(password || "", salt, 64);
  const expBuf = Buffer.from(expected, "hex");
  return (
    actual.length === expBuf.length && crypto.timingSafeEqual(actual, expBuf)
  );
}
function hashCode(code) {
  const clean = String(code || "")
    .replace(/[^a-z0-9]/gi, "")
    .toUpperCase();
  return crypto.createHash("sha256").update(clean).digest("hex");
}
function makeRecoveryCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let raw = "";
  for (let i = 0; i < 12; i++)
    raw += alphabet[crypto.randomInt(alphabet.length)];
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}
function seedOwner() {
  const { c } = db.prepare("SELECT COUNT(*) AS c FROM admins").get();
  if (c > 0) return;
  const email = (
    process.env.ADMIN_EMAIL || "frcreativedesign34@gmail.com"
  ).toLowerCase();
  const fromEnv = Boolean(process.env.ADMIN_PASSWORD);
  const password =
    process.env.ADMIN_PASSWORD || crypto.randomBytes(12).toString("base64url");
  db.prepare("INSERT INTO admins (email, password_hash) VALUES (?, ?)").run(
    email,
    hashPassword(password),
  );
  if (fromEnv) {
    console.log(`Owner account ready: ${email}`);
  } else {
    console.log(
      `Owner account created: ${email} | Temporary password: ${password} (please change it after first sign-in!)`,
    );
  }
}
function requireAuth(req, res, next) {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ error: "Sign in required" });
  const s = db.prepare("SELECT * FROM sessions WHERE token = ?").get(token);
  if (!s)
    return res
      .status(401)
      .json({ error: "Session expired. Please sign in again." });
  if (Date.now() - s.created_at > 7 * 24 * 3600 * 1000) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return res
      .status(401)
      .json({ error: "Session expired. Please sign in again." });
  }
  req.adminId = s.admin_id;
  req.token = token;
  next();
}

const insertStmt = db.prepare(`
  INSERT INTO products (id, name, category, price, desc, image, best, active, sort_order)
  VALUES (@id, @name, @category, @price, @desc, @image, @best, @active, @sort_order)
`);

function toRow(p, sortOrder) {
  return {
    id: p.id,
    name: p.name,
    category: p.category || "bouquet",
    price: Number(p.price) || 0,
    desc: p.desc || "",
    image: p.image || "/images/hero.jpg",
    best: p.best ? 1 : 0,
    active: p.active === false ? 0 : 1,
    sort_order: sortOrder,
  };
}
function rowToProduct(r) {
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    price: Number(r.price),
    desc: r.desc,
    image: r.image,
    best: r.best === 1,
    active: r.active !== 0,
  };
}
function readDB() {
  return db
    .prepare("SELECT * FROM products ORDER BY sort_order ASC")
    .all()
    .map(rowToProduct);
}
function insertMany(list) {
  const tx = db.transaction((rows) => {
    rows.forEach((p, i) => insertStmt.run(toRow(p, i)));
  });
  tx(list);
}
function seedIfEmpty() {
  const { c } = db.prepare("SELECT COUNT(*) AS c FROM products").get();
  if (c > 0) return false; // false = db already had products
  let initial = SEED;
  // migrate old json db if present
  try {
    if (fs.existsSync(LEGACY_JSON)) {
      const parsed = JSON.parse(fs.readFileSync(LEGACY_JSON, "utf-8"));
      if (Array.isArray(parsed) && parsed.length) initial = parsed;
    }
  } catch {
    /* fall through to seed */
  }
  insertMany(initial);
  return true;
}
// add ribbon + natural bouquets once, on fresh db only —
// after that, admin deletions of them stay deleted
function ensureBouquetProducts(freshInstall = false) {
  db.exec("CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT)");
  if (db.prepare("SELECT value FROM meta WHERE key = 'bouquet_ensured'").get())
    return;
  if (freshInstall) {
    const wanted = SEED.filter((p) => p.id === "p16" || p.id === "p17");
    const { m } = db.prepare("SELECT MAX(sort_order) AS m FROM products").get();
    let order = (m ?? -1) + 1;
    const tx = db.transaction((rows) => {
      rows.forEach((p) => {
        const exists = db
          .prepare("SELECT id FROM products WHERE id = ? OR name = ?")
          .get(p.id, p.name);
        if (!exists) insertStmt.run(toRow(p, order++));
      });
    });
    tx(wanted);
  }
  db.prepare(
    "INSERT OR REPLACE INTO meta (key, value) VALUES ('bouquet_ensured', '1')",
  ).run();
}
// add the ribbon rose range once (existing dbs too) — meta flag stops re-adding after admin deletes them
function ensureRibbonRange() {
  db.exec("CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT)");
  if (
    db.prepare("SELECT value FROM meta WHERE key = 'ribbon_range_added'").get()
  )
    return;
  const wanted = SEED.filter((p) =>
    ["p18", "p19", "p20", "p21", "p22", "p23"].includes(p.id),
  );
  const { m } = db.prepare("SELECT MAX(sort_order) AS m FROM products").get();
  let order = (m ?? -1) + 1;
  const tx = db.transaction((rows) => {
    rows.forEach((p) => {
      const exists = db
        .prepare("SELECT id FROM products WHERE id = ? OR name = ?")
        .get(p.id, p.name);
      if (!exists) insertStmt.run(toRow(p, order++));
    });
  });
  tx(wanted);
  db.prepare(
    "INSERT OR REPLACE INTO meta (key, value) VALUES ('ribbon_range_added', '1')",
  ).run();
}
function seedCategoriesIfEmpty() {
  const { c } = db.prepare("SELECT COUNT(*) AS c FROM categories").get();
  if (c > 0) return;
  const tx = db.transaction((rows) => {
    const stmt = db.prepare(
      "INSERT INTO categories (id, name, ico, sort_order) VALUES (?, ?, ?, ?)",
    );
    rows.forEach((cat, i) => stmt.run(cat.id, cat.name, cat.ico, i));
  });
  tx(DEFAULT_CATEGORIES);
}
function seedReviewsIfEmpty(freshInstall = false) {
  // seed reviews only once, on fresh install
  db.exec("CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT)");
  const done = db
    .prepare("SELECT value FROM meta WHERE key = 'reviews_seeded'")
    .get();
  if (done) return;
  const { c } = db.prepare("SELECT COUNT(*) AS c FROM reviews").get();
  if (c === 0 && freshInstall) {
    const tx = db.transaction((rows) => {
      const stmt = db.prepare(
        "INSERT INTO reviews (id, name, product, rating, text, image, active, sort_order) VALUES (?, ?, ?, ?, ?, ?, 1, ?)",
      );
      rows.forEach((r, i) =>
        stmt.run(r.id, r.name, r.product, r.rating, r.text, r.image, i),
      );
    });
    tx(DEFAULT_REVIEWS);
  }
  db.prepare(
    "INSERT OR REPLACE INTO meta (key, value) VALUES ('reviews_seeded', '1')",
  ).run();
}
// add customer photo reviews once (existing dbs too) — meta flag stops re-adding after admin deletes them
function ensureFeedbackPhotos() {
  db.exec("CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT)");
  if (
    db
      .prepare("SELECT value FROM meta WHERE key = 'feedback_photos_added'")
      .get()
  )
    return;
  const wanted = DEFAULT_REVIEWS.filter((r) =>
    ["seed-fb1", "seed-fb2", "seed-fb3"].includes(r.id),
  );
  const { m } = db.prepare("SELECT MAX(sort_order) AS m FROM reviews").get();
  let order = (m ?? -1) + 1;
  const tx = db.transaction((rows) => {
    rows.forEach((r) => {
      const exists = db
        .prepare("SELECT id FROM reviews WHERE id = ? OR name = ?")
        .get(r.id, r.name);
      if (!exists)
        db.prepare(
          "INSERT INTO reviews (id, name, product, rating, text, image, active, sort_order) VALUES (?, ?, ?, ?, ?, ?, 1, ?)",
        ).run(r.id, r.name, r.product, r.rating, r.text, r.image, order++);
    });
  });
  tx(wanted);
  db.prepare(
    "INSERT OR REPLACE INTO meta (key, value) VALUES ('feedback_photos_added', '1')",
  ).run();
}
function rowToCategory(r) {
  return {
    id: r.id,
    name: r.name,
    ico: r.ico,
    image: r.image || "",
    onwardsPrice: r.onwards_price != null ? Number(r.onwards_price) : null,
  };
}
function rowToReview(r) {
  return {
    id: r.id,
    name: r.name,
    product: r.product || "",
    rating: Number(r.rating) || 5,
    text: r.text || "",
    image: r.image || "",
    active: r.active !== 0,
  };
}
function readCategories() {
  return db
    .prepare("SELECT * FROM categories ORDER BY sort_order ASC")
    .all()
    .map(rowToCategory);
}
function slugify(s) {
  return (
    String(s || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "category"
  );
}
function cleanReview(body, existing = {}) {
  const rating = Math.min(
    5,
    Math.max(1, parseInt(body.rating ?? existing.rating ?? 5, 10) || 5),
  );
  return {
    name: String(body.name ?? existing.name ?? "").trim(),
    product: String(body.product ?? existing.product ?? "").trim(),
    rating,
    text: String(body.text ?? existing.text ?? "").trim(),
    image: String(body.image ?? existing.image ?? "").trim(),
    active:
      body.active === undefined
        ? (existing.active ?? true)
        : Boolean(body.active),
  };
}
function cleanProduct(body, existing = {}) {
  return {
    ...existing,
    name: String(body.name ?? existing.name ?? "").trim(),
    category: String(body.category ?? existing.category ?? "bouquet"),
    price: Number(body.price ?? existing.price ?? 0) || 0,
    desc: String(body.desc ?? existing.desc ?? ""),
    image: String(body.image ?? existing.image ?? "/images/hero.jpg"),
    best: Boolean(body.best ?? existing.best ?? false),
    active:
      body.active === undefined
        ? (existing.active ?? true)
        : Boolean(body.active),
  };
}

// api routes
const app = express();
app.use(express.json({ limit: "5mb" }));
app.use("/uploads", express.static(UPLOAD_DIR));

app.get("/api/health", (req, res) => {
  const { c } = db.prepare("SELECT COUNT(*) AS c FROM products").get();
  res.json({ ok: true, count: c, database: "sqlite" });
});

app.get("/api/products", (req, res) => res.json(readDB()));

// auth
app.post("/api/auth/login", (req, res) => {
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();
  const password = String(req.body?.password || "");
  const adminRow = db
    .prepare("SELECT * FROM admins WHERE email = ?")
    .get(email);
  if (!adminRow || !verifyPassword(password, adminRow.password_hash)) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  const token = crypto.randomBytes(32).toString("hex");
  db.prepare(
    "INSERT INTO sessions (token, admin_id, created_at) VALUES (?, ?, ?)",
  ).run(token, adminRow.id, Date.now());
  res.json({ token, email: adminRow.email });
});

app.post("/api/auth/logout", requireAuth, (req, res) => {
  db.prepare("DELETE FROM sessions WHERE token = ?").run(req.token);
  res.json({ ok: true });
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  const a = db
    .prepare("SELECT email FROM admins WHERE id = ?")
    .get(req.adminId);
  res.json({ email: a?.email || "" });
});

app.post("/api/auth/change-password", requireAuth, (req, res) => {
  const current = String(req.body?.currentPassword || "");
  const nextPw = String(req.body?.newPassword || "");
  if (nextPw.length < 6)
    return res
      .status(400)
      .json({ error: "New password must be at least 6 characters" });
  const a = db.prepare("SELECT * FROM admins WHERE id = ?").get(req.adminId);
  if (!a || !verifyPassword(current, a.password_hash)) {
    return res.status(401).json({ error: "Current password is incorrect" });
  }
  db.prepare("UPDATE admins SET password_hash = ? WHERE id = ?").run(
    hashPassword(nextPw),
    req.adminId,
  );
  res.json({ ok: true });
});

app.post("/api/auth/recovery-code", requireAuth, (req, res) => {
  const a = db.prepare("SELECT * FROM admins WHERE id = ?").get(req.adminId);
  if (!a) return res.status(404).json({ error: "Admin not found" });
  const code = makeRecoveryCode();
  db.prepare(
    `
    INSERT INTO recovery_codes (email, code_hash, attempts, created_at)
    VALUES (?, ?, 0, ?)
    ON CONFLICT(email) DO UPDATE SET code_hash = excluded.code_hash, attempts = 0, created_at = excluded.created_at
  `,
  ).run(a.email, hashCode(code), Date.now());
  res.json({ ok: true, recoveryCode: code });
});

app.post("/api/auth/reset-password", (req, res) => {
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();
  const code = String(req.body?.recoveryCode || "");
  const nextPw = String(req.body?.newPassword || "");
  if (nextPw.length < 6)
    return res
      .status(400)
      .json({ error: "New password must be at least 6 characters" });
  const invalid = () =>
    res.status(400).json({ error: "Invalid email or recovery code" });
  const a = db.prepare("SELECT * FROM admins WHERE email = ?").get(email);
  const rc = db
    .prepare("SELECT * FROM recovery_codes WHERE email = ?")
    .get(email);
  if (!a || !rc) return invalid();
  const expected = Buffer.from(rc.code_hash, "hex");
  const actual = Buffer.from(hashCode(code), "hex");
  if (
    expected.length !== actual.length ||
    !crypto.timingSafeEqual(expected, actual)
  ) {
    const attempts = rc.attempts + 1;
    if (attempts >= 5)
      db.prepare("DELETE FROM recovery_codes WHERE email = ?").run(email);
    else
      db.prepare("UPDATE recovery_codes SET attempts = ? WHERE email = ?").run(
        attempts,
        email,
      );
    return invalid();
  }
  db.prepare("UPDATE admins SET password_hash = ? WHERE id = ?").run(
    hashPassword(nextPw),
    a.id,
  );
  db.prepare("DELETE FROM recovery_codes WHERE email = ?").run(email);
  db.prepare("DELETE FROM sessions WHERE admin_id = ?").run(a.id);
  res.json({ ok: true });
});

// categories
app.get("/api/categories", (req, res) => res.json(readCategories()));

app.post("/api/categories", requireAuth, (req, res) => {
  const name = String(req.body?.name || "").trim();
  const ico =
    String(req.body?.ico || "🎁")
      .trim()
      .slice(0, 8) || "🎁";
  if (!name)
    return res.status(400).json({ error: "Category name is required" });
  const base = slugify(req.body?.id || name);
  let id = base;
  let n = 2;
  while (db.prepare("SELECT id FROM categories WHERE id = ?").get(id))
    id = `${base}-${n++}`;
  const image = String(req.body?.image || "")
    .trim()
    .slice(0, 500);
  const owRaw = req.body?.onwardsPrice;
  const onwardsPrice =
    owRaw === null || owRaw === undefined || owRaw === ""
      ? null
      : parseInt(owRaw, 10) || null;
  const { m } = db.prepare("SELECT MAX(sort_order) AS m FROM categories").get();
  db.prepare(
    "INSERT INTO categories (id, name, ico, image, onwards_price, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(id, name, ico, image, onwardsPrice, (m ?? 0) + 1);
  res.status(201).json(readCategories());
});

app.put("/api/categories/:id", requireAuth, (req, res) => {
  const cur = db
    .prepare("SELECT * FROM categories WHERE id = ?")
    .get(req.params.id);
  if (!cur) return res.status(404).json({ error: "Category not found" });
  const has = (k) => Object.prototype.hasOwnProperty.call(req.body || {}, k);
  const ico =
    String(req.body?.ico || "")
      .trim()
      .slice(0, 8) || cur.ico;
  const name = String(req.body?.name || "").trim() || cur.name;
  const image = has("image")
    ? String(req.body.image || "")
        .trim()
        .slice(0, 500)
    : cur.image || "";
  const onwardsPrice = has("onwardsPrice")
    ? req.body.onwardsPrice === null || req.body.onwardsPrice === ""
      ? null
      : parseInt(req.body.onwardsPrice, 10) || null
    : cur.onwards_price != null
      ? Number(cur.onwards_price)
      : null;
  db.prepare(
    "UPDATE categories SET ico = ?, name = ?, image = ?, onwards_price = ? WHERE id = ?",
  ).run(ico, name, image, onwardsPrice, req.params.id);
  res.json(readCategories());
});

app.delete("/api/categories/:id", requireAuth, (req, res) => {
  const { c } = db
    .prepare("SELECT COUNT(*) AS c FROM products WHERE category = ?")
    .get(req.params.id);
  if (c > 0)
    return res.status(400).json({
      error: "This category has products. Move or delete those products first.",
    });
  db.prepare("DELETE FROM categories WHERE id = ?").run(req.params.id);
  res.json(readCategories());
});

// reviews
app.get("/api/reviews", (req, res) => {
  res.json(
    db
      .prepare("SELECT * FROM reviews WHERE active = 1 ORDER BY sort_order ASC")
      .all()
      .map(rowToReview),
  );
});
app.get("/api/admin/reviews", requireAuth, (req, res) => {
  res.json(
    db
      .prepare("SELECT * FROM reviews ORDER BY sort_order ASC")
      .all()
      .map(rowToReview),
  );
});
app.post("/api/reviews", requireAuth, (req, res) => {
  const r = cleanReview(req.body);
  if (!r.name)
    return res.status(400).json({ error: "Customer name is required" });
  r.id = "r" + Date.now().toString(36);
  const { m } = db.prepare("SELECT MIN(sort_order) AS m FROM reviews").get();
  db.prepare(
    `
    INSERT INTO reviews (id, name, product, rating, text, image, active, sort_order)
    VALUES (@id, @name, @product, @rating, @text, @image, @active, @sort_order)
  `,
  ).run({ ...r, active: r.active ? 1 : 0, sort_order: (m ?? 0) - 1 });
  res.status(201).json(r);
});
app.put("/api/reviews/:id", requireAuth, (req, res) => {
  const row = db
    .prepare("SELECT * FROM reviews WHERE id = ?")
    .get(req.params.id);
  if (!row) return res.status(404).json({ error: "Review not found" });
  const merged = cleanReview(req.body, rowToReview(row));
  if (!merged.name)
    return res.status(400).json({ error: "Customer name is required" });
  db.prepare(
    `
    UPDATE reviews
    SET name = @name, product = @product, rating = @rating, text = @text, image = @image, active = @active
    WHERE id = @id
  `,
  ).run({ ...merged, active: merged.active ? 1 : 0, id: row.id });
  res.json({ ...merged, id: row.id });
});
app.delete("/api/reviews/:id", requireAuth, (req, res) => {
  db.prepare("DELETE FROM reviews WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

app.post("/api/products", requireAuth, (req, res) => {
  const p = cleanProduct(req.body);
  if (!p.name) return res.status(400).json({ error: "Name is required" });
  p.id = "p" + Date.now().toString(36);
  const { m } = db.prepare("SELECT MIN(sort_order) AS m FROM products").get();
  insertStmt.run(toRow(p, (m ?? 0) - 1)); // new product goes on top
  res.status(201).json(p);
});

app.put("/api/products/:id", requireAuth, (req, res) => {
  const row = db
    .prepare("SELECT * FROM products WHERE id = ?")
    .get(req.params.id);
  if (!row) return res.status(404).json({ error: "Product not found" });
  const merged = cleanProduct(req.body, rowToProduct(row));
  db.prepare(
    `
    UPDATE products
    SET name = @name, category = @category, price = @price, desc = @desc,
        image = @image, best = @best, active = @active
    WHERE id = @id
  `,
  ).run({ ...toRow(merged, 0), id: merged.id });
  res.json(merged);
});

app.delete("/api/products/:id", requireAuth, (req, res) => {
  db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

app.post("/api/reset", requireAuth, (req, res) => {
  const tx = db.transaction(() => {
    db.prepare("DELETE FROM products").run();
    insertMany(SEED);
  });
  tx();
  res.json(readDB());
});

// uploaded photo goes to uploads/, returns its url
const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3MB
app.post("/api/upload", requireAuth, (req, res) => {
  const { dataUrl } = req.body || {};
  const m = /^data:image\/(png|jpe?g|webp);base64,(.+)$/s.exec(dataUrl || "");
  if (!m) return res.status(400).json({ error: "Invalid image data" });
  const buf = Buffer.from(m[2], "base64");
  if (buf.length > MAX_UPLOAD_BYTES) {
    return res.status(413).json({ error: "Image must be 3MB or smaller" });
  }
  const ext = m[1] === "jpeg" ? "jpg" : m[1];
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOAD_DIR, filename), buf);
  res.json({ url: `/uploads/${filename}` });
});

// serve built frontend in production
app.use(express.static(path.join(__dirname, "dist")));
app.get("*", (req, res) => {
  if (
    req.path.startsWith("/api") ||
    req.path.startsWith("/uploads") ||
    req.path.startsWith("/images")
  ) {
    return res.status(404).json({ error: "Not found" });
  }
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

const freshInstall = seedIfEmpty();
ensureBouquetProducts(freshInstall);
ensureRibbonRange();
seedOwner();
seedCategoriesIfEmpty();
seedReviewsIfEmpty(freshInstall);
ensureFeedbackPhotos();
app.listen(PORT, "0.0.0.0", () =>
  console.log(
    `FR Creative Design API (SQLite) running on http://localhost:${PORT}`,
  ),
);
