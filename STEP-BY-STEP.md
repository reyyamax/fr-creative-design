# FR Creative Design — Step-by-Step Full Guide

**Final result:** Customer shop ekak (light pink theme + WebGL hero effect) + products add/manage karanna admin panel ekak. Customer kenek "Order Now" obbama order eka WhatsApp ekata yanawa (+94 74 334 3935).

**Tech stack:** React 18 + Vite (frontend) · Tailwind CSS (styles/animations) · Three.js (WebGL hero) · Express (backend API + image upload) · JSON file (demo database)

**Ai React?** Shop + Admin dekama components walin reuse karanna, add/edit/delete nokarapu page reload nathuwa UI update wenna, API ekakin data ganna lesi wenna, WebGL canvas eka component ekak widiyata cleanup/camera handle karanna lesi wenna. Podi static page ekata plain HTML athi — admin panel ona unama React thamai hari.

---

## Step 0 — Prerequisites

- Node.js 18+ install karala thiyenna ona. Check karanna:
  ```bash
  node -v
  npm -v
  ```
- VS Code wage editor ekak + terminal ekak.

## Step 1 — Project folder eka + images

```bash
mkdir fr-creative-design-app
cd fr-creative-design-app
mkdir -p public/images src data
```

Oyaage product/brand photos `public/images/` folder ekata danna. (Me project eke placeholder images thiyenna — passe oyaage real photos walin replace karanna.)
`public/images/` eke ona files: `hero.jpg, rose-bouquet.jpg, photo-frame.jpg, mug.jpg, hamper.jpg, chocolate-bouquet.jpg, photo-bouquet.jpg, magazine.jpg, birthday.jpg, anniversary.jpg, love.jpg, celebration.jpg, brand-logo.jpg, brand-thankyou.jpg`

## Step 2 — package.json + dependencies install

`package.json` file eka hadala me code eka danna:


```json
{
  "name": "fr-creative-design-app",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "description": "FR Creative Design — customer shop with WebGL hero + product management admin panel",
  "scripts": {
    "dev": "concurrently -n api,web -c magenta,gold \"npm run server\" \"vite --host 0.0.0.0 --port 5173\"",
    "server": "node server.js",
    "build": "vite build",
    "preview": "vite preview --host 0.0.0.0 --port 4173"
  },
  "dependencies": {
    "express": "^4.19.2",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "three": "^0.160.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.20",
    "concurrently": "^9.0.1",
    "postcss": "^8.4.47",
    "tailwindcss": "^3.4.17",
    "vite": "^5.4.8"
  }
}

```


Tarapata terminal eke:
```bash
npm install
```
Dn dependencies install wenawa (react, three, express, vite, tailwind...). `"type": "module"` dapu nisa files okkoma ESM style — server.js eka `import` walin liyanna.

| Dependency | Mokadda use karanne |
|---|---|
| react / react-dom | Shop + Admin UI |
| three | WebGL hero particles |
| express | Backend API + image upload |
| vite + @vitejs/plugin-react | Dev server + build |
| tailwindcss / postcss / autoprefixer | Styles + animations |
| concurrently | Frontend + backend ekapata run karanna |

## Step 3 — vite.config.js (dev server + API proxy)



```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
    // Browser eka /api kiyala gahuwama Vite server eka (sandbox eka athula) 
    // backend ekata proxy karanawa — browser ekata localhost pennay na.
    proxy: {
      '/api': 'http://localhost:4001',
      '/uploads': 'http://localhost:4001',
    },
  },
});

```


**Me file eke key dewal 2i:**
1. `proxy` — browser eka `/api/...` kiyala gahuwama Vite eka backend ekata forward karanawa. Browser ekata localhost kiyala pennay na (live preview ekedith wada).
2. `allowedHosts: true` — preview host eka block wena error eka nathuwa wenna.

## Step 4 — Tailwind config



```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink:    "#34202e",
        muted:  "#8d7382",
        brand:  "#e91e63",
        brand2: "#ff5c8a",
        blush:  "#fff0f3",
        blush2: "#ffe3ec",
        cream:  "#fffaf0",
        gold:   "#c9a227",
        gold2:  "#ecd27a",
        wa:     "#25d366",
      },
      fontFamily: {
        serif: ['Georgia', 'Times New Roman', 'serif'],
      },
      animation: {
        float:    "float 3.5s ease-in-out infinite",
        float2:   "float 4.5s ease-in-out infinite",
        'fade-up': "fadeUp .8s cubic-bezier(.2,.8,.2,1) forwards",
        'spin-slow': "spin 16s linear infinite",
        'pulse-ring': "pulseRing 2.2s ease-out infinite",
        'marquee':  "marquee 24s linear infinite",
        'marquee-rev': "marqueeRev 28s linear infinite",
        'wobble':  "wobble 2.5s ease-in-out infinite",
        'pop':     "pop .45s cubic-bezier(.2,1.3,.4,1) forwards",
      },
      keyframes: {
        float:  { "0%,100%": {transform:"translateY(0)"}, "50%": {transform:"translateY(-12px)"} },
        fadeUp: { "0%": {opacity:"0", transform:"translateY(30px)"}, "100%": {opacity:"1", transform:"translateY(0)"} },
        spin:   { "to": {transform:"rotate(360deg)"} },
        pulseRing: {
          "0%": {boxShadow:"0 0 0 0 rgba(37,211,102,.5)"},
          "70%": {boxShadow:"0 0 0 18px rgba(37,211,102,0)"},
          "100%": {boxShadow:"0 0 0 0 rgba(37,211,102,0)"},
        },
        marquee:    { "0%": {transform:"translateX(0)"}, "100%": {transform:"translateX(-50%)"} },
        marqueeRev: { "0%": {transform:"translateX(-50%)"}, "100%": {transform:"translateX(0)"} },
        wobble: { "0%,100%": {transform:"rotate(-4deg)"}, "50%": {transform:"rotate(4deg)"} },
        pop: { "0%": {transform:"scale(.85) translateY(14px)", opacity:"0"}, "100%": {transform:"scale(1) translateY(0)", opacity:"1"} },
      },
    },
  },
  plugins: [],
};

```


```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};

```


Tailwind config eke brand colors (brand pink, gold, wa green...) + animations (float, marquee, fade-up, pop...) keyframes widiyata define karala thiyenna. `content` glob eka `src/` folder eka scan karala classes hoyanawa — aluth file ekak haduwama auto detect wenawa.

## Step 5 — index.html (entry page)



```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="FR Creative Design — Handmade bouquets, photo frames, mug prints, gift hampers & custom gifts in Sri Lanka. Order easily on WhatsApp." />
    <meta name="theme-color" content="#e91e63" />
    <link rel="icon" type="image/jpeg" href="/images/brand-logo.jpg" />
    <title>FR Creative Design — Handmade Gifts, Bouquets & Custom Gifts</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>

```


Favicon eka brand logo eka (`/images/brand-logo.jpg`). Title + meta description ekath meke thiyenna.

## Step 6 — Backend API (server.js)



```js
// FR Creative Design — backend API (products + image upload)
// Dev/demo backend: products are stored in data/products.json.
// Production එකට මේක real database එකකට (Firebase/Supabase/Postgres) 
// මාරු කරන්න ඕන — API shape එක එලෙසම තියේවි.
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 4001;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'products.json');
const UPLOAD_DIR = path.join(__dirname, 'uploads');

const SEED = [
  { id:'p1',  name:'Rose Bouquet',       category:'bouquet',   price:1500, image:'/images/rose-bouquet.jpg',  best:true,  active:true, desc:'Fresh & artificial roses wrapped beautifully with ribbon. Red, pink, white colours.' },
  { id:'p2',  name:'Money Bouquet',      category:'bouquet',   price:2000, image:'/images/hero.jpg',          best:false, active:true, desc:'Creative money bouquet — perfect for birthdays & celebrations.' },
  { id:'p3',  name:'Mini Bouquet',       category:'bouquet',   price:800,  image:'/images/rose-bouquet.jpg',  best:false, active:true, desc:'Small & cute mini bouquet, budget friendly gift.' },
  { id:'p4',  name:'Photo Frame',        category:'frames',    price:1200, image:'/images/photo-frame.jpg',   best:true,  active:true, desc:'Beautiful photo frame with your favourite photo printed.' },
  { id:'p5',  name:'LED Photo Frame',    category:'frames',    price:2500, image:'/images/photo-frame.jpg',   best:false, active:true, desc:'Glowing LED frame — looks magical at night.' },
  { id:'p6',  name:'Magic Mug Print',    category:'mug',       price:1000, image:'/images/mug.jpg',           best:true,  active:true, desc:'Photo appears when hot water is poured! Super fun gift.' },
  { id:'p7',  name:'Custom Photo Mug',   category:'mug',       price:900,  image:'/images/mug.jpg',           best:false, active:true, desc:'Your photo + name printed on a quality mug.' },
  { id:'p8',  name:'Photo Bouquet',      category:'photo',     price:1800, image:'/images/photo-bouquet.jpg', best:true,  active:true, desc:'Bouquet made with your photos — unforgettable gift.' },
  { id:'p9',  name:'Photo Explosion Box',category:'photo',     price:2200, image:'/images/photo-bouquet.jpg', best:false, active:true, desc:'Opens up into photos & messages. Wow factor guaranteed!' },
  { id:'p10', name:'Custom Gift Hamper', category:'hamper',    price:3000, image:'/images/hamper.jpg',        best:true,  active:true, desc:'Chocolates, snacks, flowers & more — packed your way.' },
  { id:'p11', name:'Birthday Hamper',    category:'hamper',    price:3500, image:'/images/birthday.jpg',      best:false, active:true, desc:'Birthday special hamper with cake topper & balloons.' },
  { id:'p12', name:'Magazine Book',      category:'magazine',  price:1500, image:'/images/magazine.jpg',      best:false, active:true, desc:'Your story as a magazine — photos, memories & messages.' },
  { id:'p13', name:'Chocolate Bouquet',  category:'chocolate', price:2000, image:'/images/chocolate-bouquet.jpg', best:true, active:true, desc:'Chocolates arranged as a beautiful bouquet.' },
  { id:'p14', name:'Accessory Bouquet',  category:'accessory', price:2500, image:'/images/hero.jpg',          best:false, active:true, desc:'Jewellery & accessories arranged in a bouquet style.' },
  { id:'p15', name:'Perfume Gift Set',   category:'accessory', price:2800, image:'/images/hamper.jpg',        best:false, active:true, desc:'Perfume + accessories in a cute gift box.' },
];

function ensureFiles() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(SEED, null, 2));
  }
}
function readDB() {
  ensureFiles();
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')); }
  catch { return SEED; }
}
function writeDB(products) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2));
}
function cleanProduct(body, existing = {}) {
  return {
    ...existing,
    name: String(body.name ?? existing.name ?? '').trim(),
    category: String(body.category ?? existing.category ?? 'bouquet'),
    price: Number(body.price ?? existing.price ?? 0) || 0,
    desc: String(body.desc ?? existing.desc ?? ''),
    image: String(body.image ?? existing.image ?? '/images/hero.jpg'),
    best: Boolean(body.best ?? existing.best ?? false),
    active: body.active === undefined ? (existing.active ?? true) : Boolean(body.active),
  };
}

const app = express();
app.use(express.json({ limit: '15mb' }));
app.use('/uploads', express.static(UPLOAD_DIR));

app.get('/api/health', (req, res) => res.json({ ok: true, count: readDB().length }));

app.get('/api/products', (req, res) => res.json(readDB()));

app.post('/api/products', (req, res) => {
  const p = cleanProduct(req.body);
  if (!p.name) return res.status(400).json({ error: 'Name is required' });
  p.id = 'p' + Date.now().toString(36);
  const products = readDB();
  products.unshift(p);
  writeDB(products);
  res.status(201).json(p);
});

app.put('/api/products/:id', (req, res) => {
  const products = readDB();
  const i = products.findIndex(p => p.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Product not found' });
  products[i] = cleanProduct(req.body, products[i]);
  writeDB(products);
  res.json(products[i]);
});

app.delete('/api/products/:id', (req, res) => {
  const products = readDB().filter(p => p.id !== req.params.id);
  writeDB(products);
  res.json({ ok: true });
});

app.post('/api/reset', (req, res) => {
  writeDB(SEED);
  res.json(SEED);
});

// Admin eken upload karana photo eka uploads/ folder eke save karala URL eka denawa
app.post('/api/upload', (req, res) => {
  const { dataUrl } = req.body || {};
  const m = /^data:image\/(png|jpe?g|webp);base64,(.+)$/s.exec(dataUrl || '');
  if (!m) return res.status(400).json({ error: 'Invalid image data' });
  const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOAD_DIR, filename), Buffer.from(m[2], 'base64'));
  res.json({ url: `/uploads/${filename}` });
});

ensureFiles();
app.listen(PORT, '0.0.0.0', () => console.log(`FR Creative Design API running on http://localhost:${PORT}`));

```


**API endpoints:**
| Method | Route | Mokadda karanne |
|---|---|---|
| GET | `/api/products` | Products list eka denawa |
| POST | `/api/products` | Aluth product ekak add karanawa |
| PUT | `/api/products/:id` | Product ekak update karanawa |
| DELETE | `/api/products/:id` | Product ekak delete karanawa |
| POST | `/api/upload` | Admin eken upload karana photo eka `uploads/` walata save karala URL eka denawa |
| POST | `/api/reset` | Sample data walata reset karanawa |
| GET | `/api/health` | `{"ok":true,"count":n}` |

Products save wenne `data/products.json` file ekata. First run eke file eka nathnam `SEED` array eken auto hadenawa. **Note:** `server.js` eke SEED ekai `src/seed.js` eke SEED ekai deka sync karanna — shop eka load wenna kalin pennana fallback data eka `seed.js` eke thiyenne.

Test karanna: `node server.js` run karala browser eke `http://localhost:4001/api/health` balanna.

## Step 7 — Shared data (src/seed.js)



```js
// Shared shop data — API load wenna kalin / fail unoth use karana fallback
export const WA_NUMBER = '94743343935';
export const WA_DISPLAY = '+94 74 334 3935';
export const EMAIL = 'frcreativedesign34@gmail.com';
export const INSTAGRAM_HANDLE = '@_FR_CREATIVE_DESING_';
export const INSTAGRAM_URL = 'https://instagram.com/_fr_creative_desing_';

export const waLink = (text) =>
  `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

export const formatPrice = (n) => 'Rs. ' + (Number(n) || 0).toLocaleString('en-LK') + '+';

export const CATEGORIES = [
  { id: 'bouquet',   name: 'Bouquets',          ico: '💐', grad: 'linear-gradient(135deg,#ffe0e9,#ffc2d4)' },
  { id: 'frames',    name: 'Frames',            ico: '🖼️', grad: 'linear-gradient(135deg,#e0f2fe,#bae6fd)' },
  { id: 'mug',       name: 'Mug Print',         ico: '☕', grad: 'linear-gradient(135deg,#fef3c7,#fde68a)' },
  { id: 'photo',     name: 'Photo Bouquet',     ico: '📸', grad: 'linear-gradient(135deg,#ede9fe,#ddd6fe)' },
  { id: 'hamper',    name: 'Gift Hamper',       ico: '🎁', grad: 'linear-gradient(135deg,#dcfce7,#bbf7d0)' },
  { id: 'magazine',  name: 'Magazine Book',     ico: '📖', grad: 'linear-gradient(135deg,#ffedd5,#fed7aa)' },
  { id: 'chocolate', name: 'Chocolate Bouquet', ico: '🍫', grad: 'linear-gradient(135deg,#f5d0fe,#e9d5ff)' },
  { id: 'accessory', name: 'Accessory Bouquet', ico: '💍', grad: 'linear-gradient(135deg,#ffe4e6,#fecdd3)' },
];

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];

export const SEED_PRODUCTS = [
  { id:'p1',  name:'Rose Bouquet',       category:'bouquet',   price:1500, image:'/images/rose-bouquet.jpg',  best:true,  active:true, desc:'Fresh & artificial roses wrapped beautifully with ribbon. Red, pink, white colours.' },
  { id:'p2',  name:'Money Bouquet',      category:'bouquet',   price:2000, image:'/images/hero.jpg',          best:false, active:true, desc:'Creative money bouquet — perfect for birthdays & celebrations.' },
  { id:'p3',  name:'Mini Bouquet',       category:'bouquet',   price:800,  image:'/images/rose-bouquet.jpg',  best:false, active:true, desc:'Small & cute mini bouquet, budget friendly gift.' },
  { id:'p4',  name:'Photo Frame',        category:'frames',    price:1200, image:'/images/photo-frame.jpg',   best:true,  active:true, desc:'Beautiful photo frame with your favourite photo printed.' },
  { id:'p5',  name:'LED Photo Frame',    category:'frames',    price:2500, image:'/images/photo-frame.jpg',   best:false, active:true, desc:'Glowing LED frame — looks magical at night.' },
  { id:'p6',  name:'Magic Mug Print',    category:'mug',       price:1000, image:'/images/mug.jpg',           best:true,  active:true, desc:'Photo appears when hot water is poured! Super fun gift.' },
  { id:'p7',  name:'Custom Photo Mug',   category:'mug',       price:900,  image:'/images/mug.jpg',           best:false, active:true, desc:'Your photo + name printed on a quality mug.' },
  { id:'p8',  name:'Photo Bouquet',      category:'photo',     price:1800, image:'/images/photo-bouquet.jpg', best:true,  active:true, desc:'Bouquet made with your photos — unforgettable gift.' },
  { id:'p9',  name:'Photo Explosion Box',category:'photo',     price:2200, image:'/images/photo-bouquet.jpg', best:false, active:true, desc:'Opens up into photos & messages. Wow factor guaranteed!' },
  { id:'p10', name:'Custom Gift Hamper', category:'hamper',    price:3000, image:'/images/hamper.jpg',        best:true,  active:true, desc:'Chocolates, snacks, flowers & more — packed your way.' },
  { id:'p11', name:'Birthday Hamper',    category:'hamper',    price:3500, image:'/images/birthday.jpg',      best:false, active:true, desc:'Birthday special hamper with cake topper & balloons.' },
  { id:'p12', name:'Magazine Book',      category:'magazine',  price:1500, image:'/images/magazine.jpg',      best:false, active:true, desc:'Your story as a magazine — photos, memories & messages.' },
  { id:'p13', name:'Chocolate Bouquet',  category:'chocolate', price:2000, image:'/images/chocolate-bouquet.jpg', best:true, active:true, desc:'Chocolates arranged as a beautiful bouquet.' },
  { id:'p14', name:'Accessory Bouquet',  category:'accessory', price:2500, image:'/images/hero.jpg',          best:false, active:true, desc:'Jewellery & accessories arranged in a bouquet style.' },
  { id:'p15', name:'Perfume Gift Set',   category:'accessory', price:2800, image:'/images/hamper.jpg',        best:false, active:true, desc:'Perfume + accessories in a cute gift box.' },
];

```


Me file eke thiyenne: WhatsApp number, email, Instagram handle, categories 8, seed products 15. **Phone/email/Instagram change karanna ona nam me file eke udin thiyena constants witharai change karanna.**

## Step 8 — Styles (src/index.css)



```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* ---------- base ---------- */
html { scroll-behavior: smooth; }
body { background: #fff9fb; -webkit-tap-highlight-color: transparent; }
::selection { background: #e91e63; color: #fff; }
::-webkit-scrollbar { width: 10px; }
::-webkit-scrollbar-track { background: #fff0f3; }
::-webkit-scrollbar-thumb { background: linear-gradient(#ff5c8a,#c9a227); border-radius: 8px; }
input[type="date"] { color-scheme: light; }
section[id], header[id] { scroll-margin-top: 86px; }

/* ---------- animated gradient text (pink -> gold) ---------- */
.grad-text {
  background: linear-gradient(90deg,#e91e63,#ff5c8a,#c9a227,#e91e63);
  background-size: 220% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: gradShift 5s linear infinite;
}
@keyframes gradShift { to { background-position: 220% center; } }

/* ---------- soft gradient border for panels ---------- */
.grad-border { position: relative; background: #ffffff; border-radius: 2rem; }
.grad-border::before {
  content: "";
  position: absolute; inset: 0;
  border-radius: inherit;
  padding: 2px;
  background: linear-gradient(120deg,#ff8fb5,#e91e63,#ecd27a,#ff8fb5);
  background-size: 250% 250%;
  animation: gradShift 7s linear infinite;
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}

/* ---------- arch hero image ---------- */
.arch { border-radius: 11rem 11rem 1.75rem 1.75rem; }

/* ---------- scroll reveal ---------- */
.reveal { opacity: 0; transform: translateY(30px); transition: opacity .8s cubic-bezier(.2,.8,.2,1), transform .8s cubic-bezier(.2,.8,.2,1); }
.reveal.visible { opacity: 1; transform: none; }
.reveal-left  { opacity: 0; transform: translateX(-42px); transition: all .85s cubic-bezier(.2,.8,.2,1); }
.reveal-right { opacity: 0; transform: translateX(42px);  transition: all .85s cubic-bezier(.2,.8,.2,1); }
.reveal-left.visible, .reveal-right.visible { opacity: 1; transform: none; }

/* ---------- shine sweep on hover ---------- */
.shine { position: relative; overflow: hidden; }
.shine::after {
  content: "";
  position: absolute; top: 0; left: -80%;
  width: 55%; height: 100%;
  background: linear-gradient(100deg, transparent, rgba(255,255,255,.35), transparent);
  transform: skewX(-18deg);
  transition: left .7s ease;
  pointer-events: none;
}
.shine:hover::after { left: 130%; }

/* ---------- gentle 3D tilt ---------- */
.tilt { transform-style: preserve-3d; will-change: transform; transition: transform .25s ease, box-shadow .3s ease; }

/* ---------- category icon wiggle on hover ---------- */
.cat-tile:hover .cat-ico { animation: wobble .6s ease-in-out; }
@keyframes wobble {
  0%,100% { transform: rotate(0deg); }
  25% { transform: rotate(-8deg) scale(1.12); }
  75% { transform: rotate(8deg) scale(1.12); }
}

/* ---------- form fields ---------- */
.field {
  width: 100%;
  padding: 12px 14px;
  border: 2px solid #ffe3ec;
  border-radius: 12px;
  font-size: .95rem;
  font-family: inherit;
  background: #fff9fb;
  color: #34202e;
  transition: border-color .25s ease, box-shadow .25s ease, background .25s ease;
}
.field:focus { outline: none; border-color: #ff5c8a; background: #fff; box-shadow: 0 0 0 4px rgba(255,92,138,.15); }
.field.err { border-color: #ef4444; box-shadow: 0 0 0 4px rgba(239,68,68,.12); }
.lbl { display: block; font-weight: 600; font-size: .87rem; margin: 14px 0 6px; color: #6b4356; }

/* ---------- FAQ ---------- */
.faq-a { max-height: 0; overflow: hidden; transition: max-height .45s ease; }
.faq-item.open .faq-a { max-height: 240px; }
.faq-plus { transition: transform .3s ease; }
.faq-item.open .faq-plus { transform: rotate(45deg); }

/* ---------- marquee pause on hover ---------- */
.marquee-wrap:hover .marquee-track { animation-play-state: paused; }

/* ---------- hide horizontal scrollbar for filter row ---------- */
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { scrollbar-width: none; }

/* ---------- mobile-first polish ---------- */
.pb-safe { padding-bottom: calc(0.75rem + env(safe-area-inset-bottom)); }
@media (max-width: 640px) {
  .py-24 { padding-top: 4rem; padding-bottom: 4rem; }
  .text-4xl { font-size: 1.8rem; line-height: 1.25; }
  .h-\[290px\] { height: 15rem; }
}

/* ---------- reduced motion ---------- */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
  .reveal, .reveal-left, .reveal-right { opacity: 1; transform: none; }
  html { scroll-behavior: auto; }
}

```


Mehema thiyenne: animated gradient text, gradient border, scroll-reveal classes, card hover shine, form fields (`.field`), FAQ accordion, marquee pause, mobile-first tweaks (`.py-24` phone eke adu karana eka, safe-area).

## Step 9 — WebGL Hero (src/WebGLHero.jsx)



```js
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Soft round sprite texture (petal/bokeh glow) — canvas එකෙන්ම හදනවා, external image ඕනේ නැහැ
function makeDotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,.9)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// Light-theme WebGL hero background:
// pink/gold petals + tiny sparkles හෙමින් පාවෙනවා, mouse එකට parallax වෙනවා. 
// Mobile එකේ particle count අඩු කරනවා + reduced-motion respect කරනවා.
export default function WebGLHero() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 640;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, mount.clientWidth / Math.max(mount.clientHeight, 1), 0.1, 100);
    camera.position.set(0, 0, 18);

    const tex = makeDotTexture();
    const palette = ['#ff8fb5', '#e91e63', '#ffc2d4', '#ecd27a', '#ff5c8a'].map((c) => new THREE.Color(c));

    function makeLayer(count, size, opacity) {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const base = [];
      for (let i = 0; i < count; i++) {
        const x = (Math.random() - 0.5) * 44;
        const y = (Math.random() - 0.5) * 26;
        const z = (Math.random() - 0.5) * 10 - 1;
        pos.set([x, y, z], i * 3);
        const c = palette[Math.floor(Math.random() * palette.length)];
        col.set([c.r, c.g, c.b], i * 3);
        base.push({ x, y, z, phase: Math.random() * Math.PI * 2, speed: 0.5 + Math.random() * 1.2, sway: 0.4 + Math.random() * 1.1 });
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const mat = new THREE.PointsMaterial({
        size, map: tex, transparent: true, opacity,
        vertexColors: true, depthWrite: false, sizeAttenuation: true,
      });
      const points = new THREE.Points(geo, mat);
      return { points, geo, base };
    }

    const petals = makeLayer(isMobile ? 90 : 170, 0.55, 0.75);
    const sparkles = makeLayer(isMobile ? 40 : 80, 0.28, 0.9);
    scene.add(petals.points, sparkles.points);

    let mx = 0, my = 0, tx = 0, ty = 0;
    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const onResize = () => {
      const w = mount.clientWidth, h = mount.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    function animateLayer(layer, t, drift) {
      const arr = layer.geo.attributes.position.array;
      layer.base.forEach((b, i) => {
        let yy = b.y + ((t * 0.4 * b.speed * drift) % 26);
        if (yy > 13) yy -= 26;
        arr[i * 3] = b.x + Math.sin(t * b.speed + b.phase) * b.sway;
        arr[i * 3 + 1] = yy + Math.sin(t * 0.5 * b.speed + b.phase) * 0.6;
        arr[i * 3 + 2] = b.z;
      });
      layer.geo.attributes.position.needsUpdate = true;
    }

    const clock = new THREE.Clock();
    let raf;
    function tick() {
      const t = clock.getElapsedTime();
      animateLayer(petals, t, 1);
      animateLayer(sparkles, t, 1.6);
      mx += (tx - mx) * 0.04;
      my += (ty - my) * 0.04;
      scene.rotation.y = mx * 0.18;
      scene.rotation.x = my * 0.12;
      petals.points.position.x = mx * 0.6;
      sparkles.points.position.x = mx * 1.1;
      renderer.render(scene, camera);
      if (!reduced) raf = requestAnimationFrame(tick);
    }
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      [petals, sparkles].forEach((l) => { l.geo.dispose(); l.points.material.dispose(); });
      tex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none" />;
}

```


**How it works:**
1. Canvas texture ekak code walinma hadanawa (soft round dot) — external image ona na
2. Petals layer (pink/gold bokeh dots, 170 laptop / 90 mobile) + sparkles layer (80 / 40)
3. Particles hamin uparata drift + sine sway motion
4. Mouse move karaddi scene eka slight parallax rotate + layers dekama wenamenam move (depth effect)
5. Mobile eke particle count + pixel ratio adu karanawa; `prefers-reduced-motion` thiyenam static frame ekak witharak render karanawa
6. Component unmount unama RAF cancel + geometry/material/renderer dispose — memory leak na

## Step 10 — React entry (src/main.jsx)



```js
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

```


## Step 11 — Admin panel (src/Admin.jsx)



```js
import { useEffect, useMemo, useState } from 'react';
import { CATEGORIES, SEED_PRODUCTS, categoryById, formatPrice } from './seed.js';

// ⚠️ DEMO PIN — live යන්න කලින් මේක වෙනස් කරලා real login එකක් දාන්න (backend auth).
const ADMIN_PIN = '1234';

const BLANK = { name: '', category: 'bouquet', price: '', desc: '', image: '/images/hero.jpg', best: false, active: true };

async function api(path, options = {}) {
  const res = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (!res.ok) throw new Error('Request failed: ' + res.status);
  return res.json();
}

export default function Admin() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('fr_admin') === '1');
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(BLANK);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3200); };

  async function load() {
    setLoading(true);
    try {
      const data = await api('/api/products');
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      setProducts(SEED_PRODUCTS);
      showToast('⚠️ Server එක load වුණේ නැහැ — sample data පෙන්නනවා');
    } finally { setLoading(false); }
  }
  useEffect(() => { if (authed) load(); }, [authed]);

  function login(e) {
    e.preventDefault();
    if (pin === ADMIN_PIN) {
      sessionStorage.setItem('fr_admin', '1');
      setAuthed(true); setPinError(false);
    } else setPinError(true);
  }
  function logout() { sessionStorage.removeItem('fr_admin'); setAuthed(false); }

  const filtered = useMemo(() => products.filter((p) => {
    const okCat = catFilter === 'all' || p.category === catFilter;
    const q = search.trim().toLowerCase();
    const okSearch = !q || p.name.toLowerCase().includes(q) || (p.desc || '').toLowerCase().includes(q);
    return okCat && okSearch;
  }), [products, search, catFilter]);

  const stats = useMemo(() => ({
    total: products.length,
    active: products.filter((p) => p.active !== false).length,
    best: products.filter((p) => p.best).length,
    cats: new Set(products.map((p) => p.category)).size,
  }), [products]);

  async function onImageFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = reject;
        r.readAsDataURL(file);
      });
      const { url } = await api('/api/upload', { method: 'POST', body: JSON.stringify({ dataUrl }) });
      setEditing((f) => ({ ...f, image: url }));
      showToast('📸 Photo upload වුණා!');
    } catch { showToast('❌ Photo upload failed'); }
    finally { setUploading(false); }
  }

  async function save(e) {
    e.preventDefault();
    if (!editing.name.trim() || !(Number(editing.price) > 0)) { showToast('⚠️ Name එකයි price එකයි ඕනේ'); return; }
    setSaving(true);
    try {
      const payload = { ...editing, name: editing.name.trim(), price: Number(editing.price) };
      if (editing.id) await api(`/api/products/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) });
      else await api('/api/products', { method: 'POST', body: JSON.stringify(payload) });
      await load();
      setShowForm(false);
      showToast('✅ Product saved!');
    } catch { showToast('❌ Save වුණේ නැහැ — server එක check කරන්න'); }
    finally { setSaving(false); }
  }

  async function remove(p) {
    if (!window.confirm(`"${p.name}" delete කරන්නද?`)) return;
    try { await api(`/api/products/${p.id}`, { method: 'DELETE' }); await load(); showToast('🗑️ Deleted'); }
    catch { showToast('❌ Delete වුණේ නැහැ'); }
  }

  async function quickToggle(p, key) {
    try {
      const updated = await api(`/api/products/${p.id}`, { method: 'PUT', body: JSON.stringify({ ...p, [key]: !p[key] }) });
      setProducts((list) => list.map((x) => (x.id === p.id ? updated : x)));
    } catch { showToast('❌ Update වුණේ නැහැ'); }
  }

  async function resetData() {
    if (!window.confirm('සියලුම products මුලින් තිබ්බ sample data වලට reset කරන්නද?')) return;
    try { const data = await api('/api/reset', { method: 'POST' }); setProducts(data); showToast('↺ Data reset වුණා'); }
    catch { showToast('❌ Reset වුණේ නැහැ'); }
  }

  /* ---------- PIN screen ---------- */
  if (!authed) {
    return (
      <div className="min-h-screen bg-[linear-gradient(135deg,#fff0f3,#ffe0e9_45%,#fff8e7)] flex items-center justify-center px-4 py-10">
        <div className="bg-white rounded-[2rem] shadow-[0_25px_60px_rgba(233,30,99,.18)] border border-brand/10 max-w-sm w-full p-8 text-center animate-pop">
          <img src="/images/brand-logo.jpg" alt="FR Creative Design logo" className="w-20 h-20 rounded-full object-cover border-2 border-brand/20 mx-auto mb-4 shadow" />
          <h1 className="font-serif text-2xl text-ink mb-1">Manage Products 🔐</h1>
          <p className="text-muted text-sm mb-5">FR Creative Design — owner panel</p>
          <form onSubmit={login}>
            <input type="password" inputMode="numeric" value={pin} onChange={(e) => { setPin(e.target.value); setPinError(false); }}
              placeholder="PIN එක ගහන්න" className={'field text-center font-bold tracking-[4px]' + (pinError ? ' err' : '')} autoFocus />
            {pinError && <p className="text-red-500 text-sm font-semibold mt-3">❌ Wrong PIN — නැවත try කරන්න</p>}
            <button className="w-full mt-5 bg-gradient-to-r from-brand to-brand2 text-white font-extrabold py-3.5 rounded-2xl shadow-[0_12px_28px_rgba(233,30,99,.35)] hover:scale-[1.02] active:scale-[.98] transition-transform">Unlock Panel</button>
          </form>
          <p className="text-xs text-muted mt-4">Demo PIN: <b className="text-brand">1234</b> (live යන්න කලින් වෙනස් කරන්න)</p>
          <a href="#/" className="inline-block mt-4 text-sm font-semibold text-brand hover:underline">← Back to shop</a>
        </div>
      </div>
    );
  }

  /* ---------- Admin panel ---------- */
  return (
    <div className="min-h-screen bg-[#fff9fb] pb-16">
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-brand/10 shadow-[0_8px_25px_rgba(233,30,99,.07)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-[5%] py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img src="/images/brand-logo.jpg" alt="FR Creative Design logo" className="w-10 h-10 rounded-full object-cover border-2 border-brand/20 shrink-0" />
            <div className="min-w-0">
              <b className="font-serif text-ink block leading-tight truncate">Product Manager</b>
              <span className="text-[.68rem] tracking-[3px] text-muted font-semibold">FR CREATIVE DESIGN</span>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <a href="#/" className="bg-blush text-brand font-bold text-sm px-4 py-2.5 rounded-full hover:bg-blush2 transition-colors">🛍️ Shop</a>
            <button onClick={logout} className="bg-white border-2 border-blush2 text-ink font-bold text-sm px-4 py-2.5 rounded-full hover:border-brand transition-colors">Logout</button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-[5%] py-6">
        {/* stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            ['🎁 Total Products', stats.total],
            ['✅ Live on Shop', stats.active],
            ['⭐ Best Sellers', stats.best],
            ['📂 Categories Used', stats.cats],
          ].map(([label, val]) => (
            <div key={label} className="bg-white border border-brand/10 rounded-3xl p-4 text-center shadow-[0_8px_25px_rgba(233,30,99,.07)]">
              <b className="font-serif text-2xl text-brand block">{val}</b><span className="text-xs text-muted font-medium">{label}</span>
            </div>
          ))}
        </div>

        {/* toolbar */}
        <div className="bg-white border border-brand/10 rounded-3xl p-4 shadow-[0_8px_25px_rgba(233,30,99,.07)] mb-6 flex flex-col sm:flex-row gap-3">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Search products..." className="field flex-1" />
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="field sm:w-52">
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.ico} {c.name}</option>)}
          </select>
          <button onClick={() => { setEditing(BLANK); setShowForm(true); }}
            className="bg-gradient-to-r from-brand to-brand2 text-white font-extrabold px-6 min-h-[48px] rounded-2xl shadow-[0_12px_28px_rgba(233,30,99,.35)] hover:scale-[1.03] active:scale-[.98] transition-transform whitespace-nowrap">
            ＋ Add Product
          </button>
        </div>

        {toast && <div className="mb-5 bg-ink text-white text-sm font-semibold px-5 py-3.5 rounded-2xl shadow-lg animate-pop">{toast}</div>}

        {/* list */}
        {loading ? (
          <p className="text-center text-muted py-16 font-medium">Loading products... 🌸</p>
        ) : filtered.length === 0 ? (
          <div className="text-center bg-white border-2 border-dashed border-blush2 rounded-3xl py-16 px-6">
            <div className="text-5xl mb-3">🎁</div>
            <b className="text-ink block mb-1">No products found</b>
            <p className="text-muted text-sm">Try a different search — or add a new product!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filtered.map((p) => (
              <div key={p.id} className="bg-white border border-brand/10 rounded-3xl p-4 shadow-[0_8px_25px_rgba(233,30,99,.06)] flex gap-4 animate-pop">
                <img src={p.image} alt={p.name} className="w-24 h-24 sm:w-32 sm:h-28 rounded-2xl object-cover shrink-0 border border-brand/10" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <b className="text-ink">{p.name}</b>
                    <span className="bg-blush text-brand text-[.68rem] font-extrabold px-2.5 py-1 rounded-full">{categoryById(p.category).ico} {categoryById(p.category).name}</span>
                    {p.best && <span className="bg-gradient-to-r from-gold to-gold2 text-[#4a3400] text-[.64rem] font-extrabold px-2.5 py-1 rounded-full">⭐ Best Seller</span>}
                    {p.active === false && <span className="bg-red-50 text-red-500 border border-red-100 text-[.64rem] font-extrabold px-2.5 py-1 rounded-full">Hidden</span>}
                  </div>
                  <p className="text-muted text-sm leading-relaxed line-clamp-2 mb-1">{p.desc}</p>
                  <span className="font-extrabold text-brand">{formatPrice(p.price)}</span>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <button onClick={() => { setEditing({ ...p }); setShowForm(true); }} className="min-h-[42px] bg-gradient-to-r from-brand to-brand2 text-white text-sm font-bold px-5 rounded-full hover:scale-105 active:scale-95 transition-transform inline-flex items-center">✏️ Edit</button>
                    <button onClick={() => quickToggle(p, 'best')} className={'min-h-[42px] text-sm font-bold px-4 rounded-full border-2 transition-colors ' + (p.best ? 'bg-gold2/40 border-gold text-[#7a5b00]' : 'bg-white border-blush2 text-muted hover:border-gold')}>⭐ Best</button>
                    <button onClick={() => quickToggle(p, 'active')} className={'min-h-[42px] text-sm font-bold px-4 rounded-full border-2 transition-colors ' + (p.active !== false ? 'bg-green-50 border-green-200 text-green-600' : 'bg-white border-blush2 text-muted')}>{p.active !== false ? '✅ Live' : '🚫 Hidden'}</button>
                    <button onClick={() => remove(p)} className="min-h-[42px] text-sm font-bold px-4 rounded-full border-2 border-red-100 bg-red-50 text-red-500 hover:bg-red-100 transition-colors">🗑️ Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="text-center mt-10">
          <button onClick={resetData} className="text-sm font-semibold text-muted underline hover:text-brand transition-colors">↺ Reset all data to sample products</button>
        </div>
      </main>

      {/* add / edit form */}
      {showForm && (
        <div className="fixed inset-0 z-[200] bg-[#4a0a24]/60 backdrop-blur-sm p-4 flex items-start sm:items-center justify-center overflow-y-auto">
          <div className="bg-white rounded-[1.8rem] max-w-xl w-full shadow-2xl animate-pop my-4">
            <form onSubmit={save} className="p-6 sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl text-ink">{editing.id ? '✏️ Edit Product' : '🎁 Add New Product'}</h2>
                  <p className="text-muted text-sm mt-1">Save කරපු ගමන් shop එකේ පෙන්නනවා</p>
                </div>
                <button type="button" onClick={() => setShowForm(false)} aria-label="Close" className="w-10 h-10 rounded-full bg-blush text-ink flex items-center justify-center hover:rotate-90 transition-transform shrink-0">✕</button>
              </div>

              <label className="lbl" htmlFor="pName">Product Name *</label>
              <input id="pName" className="field" placeholder="e.g. Rose Bouquet" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="lbl" htmlFor="pCat">Category</label>
                  <select id="pCat" className="field" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                    {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.ico} {c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="lbl" htmlFor="pPrice">Price (Rs.) *</label>
                  <input id="pPrice" type="number" min="0" inputMode="numeric" className="field" placeholder="1500" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} />
                </div>
              </div>

              <label className="lbl" htmlFor="pDesc">Description</label>
              <textarea id="pDesc" rows="3" className="field resize-none" placeholder="Product ගැන පොඩි විස්තරයක්..." value={editing.desc} onChange={(e) => setEditing({ ...editing, desc: e.target.value })} />

              <label className="lbl" htmlFor="pImg">Photo URL</label>
              <input id="pImg" className="field" placeholder="/images/my-photo.jpg or https://..." value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })} />

              <label className="lbl" htmlFor="pFile">නැත්නම් Phone එකෙන් Photo Upload කරන්න 📸</label>
              <input id="pFile" type="file" accept="image/*" onChange={onImageFile} className="field" />
              {uploading && <p className="text-sm text-brand font-semibold mt-2">Uploading photo...</p>}
              {editing.image && <img src={editing.image} alt="Preview" className="w-full h-44 object-cover rounded-2xl mt-3 border border-brand/10" />}

              <div className="flex flex-wrap gap-5 mt-5">
                <label className="flex items-center gap-2.5 font-semibold text-sm text-ink cursor-pointer min-h-[44px]">
                  <input type="checkbox" checked={!!editing.best} onChange={(e) => setEditing({ ...editing, best: e.target.checked })} className="w-5 h-5 accent-[#e91e63]" /> ⭐ Best Seller badge
                </label>
                <label className="flex items-center gap-2.5 font-semibold text-sm text-ink cursor-pointer min-h-[44px]">
                  <input type="checkbox" checked={editing.active !== false} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} className="w-5 h-5 accent-[#25d366]" /> ✅ Show on shop
                </label>
              </div>

              <div className="flex gap-3 mt-7">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 min-h-[52px] rounded-2xl border-2 border-blush2 bg-white font-bold text-ink hover:border-brand transition-colors">Cancel</button>
                <button type="submit" disabled={saving || uploading} className="flex-[2] min-h-[52px] rounded-2xl bg-wa text-white font-extrabold shadow-[0_12px_28px_rgba(37,211,102,.35)] hover:scale-[1.02] active:scale-[.98] transition-transform disabled:opacity-60">
                  {saving ? 'Saving...' : '💾 Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
                                               }

```


**Admin panel eke thiyena features:**
- PIN gate (demo PIN: `1234`) — **file eke udama `ADMIN_PIN` variable eka change karanna** live yanna kalin
- Stats cards (total / live / best sellers / categories)
- Search + category filter
- Add / Edit form: name, category, price, description, photo URL **or phone eken upload** (upload unama `/api/upload` eka haraha `uploads/` walata yanawa), Best Seller badge, shop eke penna/hide toggle
- List eke godak ikman toggles: Best badge, Live/Hidden, Delete
- Reset button — sample data walata balik yanna

## Step 12 — Customer shop (src/App.jsx) — lokuma file eka



```js
import { useEffect, useMemo, useRef, useState } from 'react';
import WebGLHero from './WebGLHero.jsx';
import Admin from './Admin.jsx';
import {
  CATEGORIES, SEED_PRODUCTS, WA_NUMBER, WA_DISPLAY, EMAIL,
  INSTAGRAM_HANDLE, INSTAGRAM_URL, waLink, formatPrice, categoryById,
} from './seed.js';

const MARQUEE_ITEMS = '💐 Bouquets ✦ 🖼️ Photo Frames ✦ ☕ Mug Prints ✦ 📸 Photo Bouquets ✦ 🎁 Gift Hampers ✦ 📖 Magazine Books ✦ 🍫 Chocolate Bouquets ✦ 💎 Accessory Bouquets ✦ ';

const WHY_ITEMS = [
  ['💐', '100% Handmade', 'Every piece is made by hand with love & care.'],
  ['🎨', 'Fully Customized', 'Your photos, your message, your colours — your way.'],
  ['💰', 'Fair Prices', 'Beautiful gifts at prices everyone can afford.'],
  ['🚚', 'Fast Delivery', 'Island-wide delivery, packed safely & beautifully.'],
];

const REVIEWS = [
  ['N', 'from-brand to-brand2', 'Nimal Perera', 'Rose Bouquet', 'The rose bouquet was even more beautiful than the photo! My girlfriend loved it so much. Thank you FR Creative Design!'],
  ['S', 'from-gold to-brand2', 'Sanduni Fernando', 'Photo Frame', "Ordered a photo frame for my mom's birthday. The quality is amazing and delivery was super fast. Highly recommended!"],
  ['A', 'from-brand2 to-gold', 'Amaya Silva', 'Magic Mug', "The magic mug is so cool! Photo appears when hot water is poured. Best gift idea for my boyfriend's birthday. 💯"],
];

const FAQS = [
  ['How do I place an order?', 'Simply tap "Order Now" on any product, fill the form, and your order will open in WhatsApp. Send it to us and we will confirm everything with you right away!'],
  ['How long does delivery take?', 'Same-day delivery is available for orders placed before 12 noon. Island-wide delivery usually takes 1–3 days depending on your location.'],
  ['Can I customize my gift?', 'Yes! Almost everything is customizable — your photos, colours, messages and more. Just mention it in the order form or on WhatsApp.'],
  ['What payment methods do you accept?', 'We accept bank transfer and cash on delivery (for selected areas). Payment details will be shared with you on WhatsApp when you order.'],
  ['Do you deliver outside Kandy?', 'Yes! We deliver island-wide across Sri Lanka. Delivery charges depend on your district — we will confirm when you order.'],
];

const QUIZ = [
  { q: 'Who is the gift for?', opts: [['💑 Girlfriend / Boyfriend', 'love'], ['👨‍👩‍👧 Family', 'family'], ['🎉 Friend', 'friend'], ['😊 Myself', 'self']] },
  { q: "What's the occasion?", opts: [['🎂 Birthday', 'birthday'], ['💍 Anniversary', 'anniversary'], ['❤️ Just because / Love', 'love'], ['🎓 Congratulations', 'congrats']] },
  { q: "What's your budget?", opts: [['Under Rs. 1,500', 'low'], ['Rs. 1,500 – 2,500', 'mid'], ['Rs. 2,500+', 'high']] },
];

export default function App() {
  const [route, setRoute] = useState(window.location.hash);
  useEffect(() => {
    const onHash = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  if (route.startsWith('#/admin')) return <Admin />;
  return <Shop />;
}

function Shop() {
  const [products, setProducts] = useState(() => SEED_PRODUCTS.filter((p) => p.active !== false));
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');
  const [orderProduct, setOrderProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [form, setForm] = useState({ name: '', phone: '', date: '', addr: '', msg: '' });
  const [showErr, setShowErr] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [cd, setCd] = useState({ h: '--', m: '--', s: '--' });
  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState([]);
  const blob1Ref = useRef(null);
  const blob2Ref = useRef(null);

  /* products from backend API (fail unoth seed data) */
  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data) && data.length) setProducts(data.filter((p) => p.active !== false)); })
      .catch(() => {});
  }, []);

  /* countdown — same-day cutoff 12 noon */
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const cutoff = new Date(now); cutoff.setHours(12, 0, 0, 0);
      if (now > cutoff) cutoff.setDate(cutoff.getDate() + 1);
      const diff = Math.floor((cutoff - now) / 1000);
      setCd({
        h: String(Math.floor(diff / 3600)).padStart(2, '0'),
        m: String(Math.floor(diff % 3600 / 60)).padStart(2, '0'),
        s: String(diff % 60).padStart(2, '0'),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  /* scroll reveal + counters + gentle tilt */
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } }), { threshold: 0.08 });
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach((el) => io.observe(el));

    const cio = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, target = parseFloat(el.dataset.target);
      const start = performance.now(), dur = 1500;
      const step = (t) => {
        const p = Math.min((t - start) / dur, 1), ease = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * ease);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      cio.unobserve(el);
    }), { threshold: 0.4 });
    document.querySelectorAll('.counter').forEach((el) => cio.observe(el));

    const cleanups = [];
    if (window.matchMedia('(pointer:fine)').matches) {
      document.querySelectorAll('.tilt').forEach((el) => {
        const move = (e) => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          el.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-3px)`;
        };
        const leave = () => { el.style.transform = ''; };
        el.addEventListener('mousemove', move);
        el.addEventListener('mouseleave', leave);
        cleanups.push(() => { el.removeEventListener('mousemove', move); el.removeEventListener('mouseleave', leave); });
      });
    }
    return () => { io.disconnect(); cio.disconnect(); cleanups.forEach((f) => f()); };
  }, []);

  /* esc closes modal / menu */
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { setOrderProduct(null); setMenuOpen(false); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const visibleProducts = useMemo(() => products.filter((p) => {
    const okCat = activeCat === 'all' || p.category === activeCat;
    const q = search.trim().toLowerCase();
    const okSearch = !q || p.name.toLowerCase().includes(q) || (p.desc || '').toLowerCase().includes(q);
    return okCat && okSearch;
  }), [products, activeCat, search]);

  function filterCat(cat, scroll = true) {
    setActiveCat(cat);
    if (scroll) document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  }

  function heroParallax(e) {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    if (blob1Ref.current) blob1Ref.current.style.translate = `${x * -30}px ${y * -22}px`;
    if (blob2Ref.current) blob2Ref.current.style.translate = `${x * 26}px ${y * 18}px`;
  }

  /* quiz */
  function recommend() {
    const [who, occ, budget] = quizAnswers;
    const byName = (frag, fallbackCat) =>
      products.find((p) => p.name.toLowerCase().includes(frag)) ||
      products.find((p) => p.category === fallbackCat) || products[0];
    if (occ === 'birthday') return byName('birthday hamper', 'hamper');
    if (occ === 'anniversary') return byName('photo bouquet', 'photo');
    if (who === 'love' || occ === 'love') return byName('rose bouquet', 'bouquet');
    if (budget === 'low') return [...products].sort((a, b) => a.price - b.price)[0] || products[0];
    if (budget === 'high') return byName('gift hamper', 'hamper');
    return byName('chocolate', 'chocolate') || products[0];
  }
  function quizAnswer(a) { setQuizAnswers((prev) => [...prev, a]); setQuizStep((s) => s + 1); }

  /* order */
  function openOrder(p) { setOrderProduct(p); setQty(1); setShowErr(false); document.body.style.overflow = 'hidden'; }
  function closeOrder() { setOrderProduct(null); document.body.style.overflow = ''; }
  function sendOrder() {
    if (!form.name.trim() || !form.phone.trim()) { setShowErr(true); return; }
    const p = orderProduct;
    const msg =
`🛍️ *New Order — FR Creative Design*
--------------------------
👤 Name: ${form.name.trim()}
📞 Phone: ${form.phone.trim()}
🎁 Product: ${p.name} (${formatPrice(p.price)} onwards)
🔢 Quantity: ${qty}
📅 Delivery Date: ${form.date || '-'}
📍 Address: ${form.addr.trim() || '-'}
💌 Custom Note: ${form.msg.trim() || '-'}
--------------------------
Please confirm my order. Thank you! ❤️`;
    window.open(waLink(msg), '_blank');
  }

  const navLinks = [['Home', '#home'], ['Categories', '#categories'], ['Shop', '#shop'], ['How to Order', '#how'], ['Reviews', '#reviews'], ['FAQ', '#faq']];
  const rec = quizStep >= QUIZ.length ? recommend() : null;

  return (
    <div className="bg-[#fff9fb] text-ink font-sans overflow-x-hidden antialiased pb-[78px] md:pb-0">
      {/* ================= NAV ================= */}
      <nav className="fixed top-0 left-0 right-0 z-[100] bg-white/85 backdrop-blur-xl border-b border-brand/10 shadow-[0_8px_30px_rgba(233,30,99,.08)]">
        <div className="px-[5%] py-3 flex justify-between items-center max-w-7xl mx-auto">
          <a href="#home" className="flex items-center gap-3">
            <img src="/images/brand-logo.jpg" alt="FR Creative Design logo" className="w-11 h-11 rounded-full object-cover border-2 border-brand/20 shadow-[0_8px_20px_rgba(233,30,99,.25)] animate-float shrink-0" />
            <span className="font-serif text-lg sm:text-xl font-bold text-ink leading-tight whitespace-nowrap">
              FR <span className="text-brand">Creative</span> Design
              <small className="block text-[.55rem] tracking-[4px] text-muted font-sans font-semibold">HANDMADE WITH LOVE</small>
            </span>
          </a>
          <div className="flex gap-7 font-semibold text-sm items-center">
            {navLinks.map(([label, href]) => (
              <a key={href} href={href} className="hidden lg:inline hover:text-brand transition-colors">{label}</a>
            ))}
            <a className="bg-wa text-white px-5 py-2.5 rounded-full shadow-[0_6px_18px_rgba(37,211,102,.4)] hover:scale-105 transition-transform animate-pulse-ring font-bold" href={waLink('Hi FR Creative Design! I want to order something ❤️')} target="_blank" rel="noopener">💬 WhatsApp</a>
            <button type="button" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)} className="lg:hidden w-11 h-11 rounded-full border-2 border-blush2 bg-white text-brand text-xl flex items-center justify-center hover:border-brand transition-colors">{menuOpen ? '✕' : '☰'}</button>
          </div>
        </div>
        {menuOpen && (
          <div className="lg:hidden border-t border-blush2 bg-white/95 backdrop-blur px-[5%] py-4">
            <div className="flex flex-col gap-1 font-semibold text-[.95rem]">
              {[['🏠 Home', '#home'], ['💝 Categories', '#categories'], ['🛍️ Shop', '#shop'], ['📲 How to Order', '#how'], ['⭐ Reviews', '#reviews'], ['❓ FAQ', '#faq'], ['💌 Contact', '#contact']].map(([label, href]) => (
                <a key={href} href={href} onClick={() => setMenuOpen(false)} className="py-2.5 px-3 rounded-xl hover:bg-blush hover:text-brand transition-colors">{label}</a>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* ================= HERO (WebGL) ================= */}
      <header id="home" onMouseMove={heroParallax} className="relative overflow-hidden pt-36 pb-20 px-[5%] bg-[linear-gradient(135deg,#fff0f3_0%,#ffe0e9_42%,#fff8e7_100%)]">
        <WebGLHero />
        <div ref={blob1Ref} className="absolute w-[420px] h-[420px] rounded-full bg-brand2/20 blur-[110px] -top-28 -left-24 pointer-events-none animate-float" />
        <div ref={blob2Ref} className="absolute w-[380px] h-[380px] rounded-full bg-gold2/40 blur-[110px] bottom-0 right-0 pointer-events-none animate-float2" />

        <div className="relative z-10 grid lg:grid-cols-2 gap-14 items-center max-w-7xl mx-auto">
          <div className="relative text-center lg:text-left">
            <div className="inline-block bg-white text-brand px-5 py-2 rounded-full font-bold text-xs tracking-wide shadow-[0_6px_20px_rgba(233,30,99,.18)] mb-6 animate-fade-up">✨ Handmade Gifts • Made with Love in Sri Lanka</div>
            <h1 className="font-serif text-[clamp(2.5rem,5.6vw,4.2rem)] leading-[1.12] text-ink mb-5 animate-fade-up" style={{ animationDelay: '.12s' }}>
              Beautiful Gifts for<br /><em className="grad-text italic">Your Loved Ones</em> 💐
            </h1>
            <p className="text-[#6d5561] text-lg leading-relaxed max-w-[540px] mx-auto lg:mx-0 mb-8 animate-fade-up" style={{ animationDelay: '.25s' }}>
              Bouquets, photo frames, mug prints, gift hampers &amp; more — every item is handmade with love and customized just for you. Order in 1 minute via WhatsApp!
            </p>
            <p className="font-serif italic text-brand/80 text-base -mt-4 mb-8 animate-fade-up" style={{ animationDelay: '.32s' }}>“Crafted with care, made to treasure.”</p>
            <div className="flex flex-wrap gap-3 justify-center lg:justify-start animate-fade-up" style={{ animationDelay: '.38s' }}>
              <a className="bg-wa text-white font-bold px-8 py-4 rounded-full shadow-[0_12px_28px_rgba(37,211,102,.4)] hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(37,211,102,.5)] transition-all" href={waLink('Hi! I want to place an order ❤️')} target="_blank" rel="noopener">💬 Order on WhatsApp</a>
              <a className="bg-gradient-to-r from-brand to-brand2 text-white font-bold px-8 py-4 rounded-full shadow-[0_12px_28px_rgba(233,30,99,.35)] hover:-translate-y-1 transition-all" href="#shop">Browse Products ↓</a>
            </div>
            <div className="flex items-center gap-4 justify-center lg:justify-start mt-8 animate-fade-up" style={{ animationDelay: '.48s' }}>
              <div className="flex -space-x-3">
                <span className="w-10 h-10 rounded-full border-[3px] border-white bg-gradient-to-br from-brand2 to-gold text-white text-xs font-extrabold flex items-center justify-center shadow">N</span>
                <span className="w-10 h-10 rounded-full border-[3px] border-white bg-gradient-to-br from-gold to-brand text-white text-xs font-extrabold flex items-center justify-center shadow">S</span>
                <span className="w-10 h-10 rounded-full border-[3px] border-white bg-gradient-to-br from-brand to-gold2 text-white text-xs font-extrabold flex items-center justify-center shadow">A</span>
                <span className="w-10 h-10 rounded-full border-[3px] border-white bg-white text-brand text-xs font-extrabold flex items-center justify-center shadow">500+</span>
              </div>
              <div className="text-left">
                <div className="text-gold text-sm tracking-wide">★★★★★ <b className="text-ink">4.9</b></div>
                <div className="text-xs text-muted font-medium">loved by 500+ happy customers</div>
              </div>
            </div>
            <div className="flex gap-8 sm:gap-10 mt-10 flex-wrap justify-center lg:justify-start animate-fade-up" style={{ animationDelay: '.58s' }}>
              <div><b className="font-serif text-[1.65rem] text-brand block"><span className="counter" data-target="500">0</span>+</b><span className="text-xs text-muted font-medium">Happy Customers</span></div>
              <div><b className="font-serif text-[1.65rem] text-brand block"><span className="counter" data-target="8">0</span>+</b><span className="text-xs text-muted font-medium">Gift Categories</span></div>
              <div><b className="font-serif text-[1.65rem] text-brand block"><span className="counter" data-target="100">0</span>%</b><span className="text-xs text-muted font-medium">Handmade</span></div>
              <div><b className="font-serif text-[1.65rem] text-brand block">Island-wide</b><span className="text-xs text-muted font-medium">Delivery</span></div>
            </div>
          </div>

          <div className="relative reveal-right max-w-[480px] w-full mx-auto lg:mx-0 lg:justify-self-end">
            <div className="absolute -inset-3 arch bg-gradient-to-br from-brand2/40 via-white to-gold2/50 rotate-2" />
            <div className="tilt relative arch overflow-hidden border-[6px] border-white shadow-[0_30px_70px_rgba(233,30,99,.25)]">
              <img src="/images/hero.jpg" alt="Handmade rose bouquet with love" className="w-full h-[440px] sm:h-[520px] max-h-[68vh] object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-brand/25 via-transparent to-transparent" />
            </div>
            <div className="absolute top-10 -left-2 sm:-left-8 bg-white/95 backdrop-blur border border-brand/10 rounded-2xl px-5 py-3 font-bold text-ink text-sm animate-float shadow-[0_14px_35px_rgba(233,30,99,.18)]">💐 Best Seller<small className="block text-muted font-medium text-xs">Rose Bouquet</small></div>
            <div className="absolute bottom-14 -right-2 sm:-right-7 bg-white/95 backdrop-blur border border-brand/10 rounded-2xl px-5 py-3 font-bold text-ink text-sm animate-float2 shadow-[0_14px_35px_rgba(233,30,99,.18)]">⭐ 4.9 Rating<small className="block text-muted font-medium text-xs">500+ happy customers</small></div>
            <div className="absolute -bottom-7 left-5 w-32 h-32 hidden sm:block">
              <svg viewBox="0 0 200 200" className="w-full h-full animate-spin-slow">
                <defs><path id="circ" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
                <text fill="#e91e63" fontSize="15.5" letterSpacing="3.5" fontWeight="bold">
                  <textPath href="#circ">HANDMADE WITH LOVE • FR CREATIVE • </textPath>
                </text>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-3xl animate-wobble">🌸</div>
            </div>
          </div>
        </div>
      </header>

      {/* ================= MARQUEE ================= */}
      <div className="marquee-wrap overflow-hidden bg-gradient-to-r from-brand via-brand2 to-brand py-3.5 shadow-[0_10px_30px_rgba(233,30,99,.25)]">
        <div className="marquee-track flex w-max animate-marquee whitespace-nowrap font-serif font-bold text-white text-lg">
          <span className="px-4">{MARQUEE_ITEMS}&nbsp;</span>
          <span className="px-4">{MARQUEE_ITEMS}&nbsp;</span>
        </div>
      </div>

      {/* ================= COUNTDOWN ================= */}
      <div className="px-[5%] py-6 bg-cream border-b border-gold2/50">
        <div className="max-w-5xl mx-auto flex flex-wrap justify-center items-center gap-4 text-center">
          <div className="font-bold text-ink text-[.98rem]">🚚 Order within <span className="text-brand tabular-nums">{cd.h}:{cd.m}:{cd.s}</span> and get it delivered <span className="text-brand">today!</span></div>
          <div className="flex gap-2">
            <div className="bg-white border border-brand/15 rounded-xl px-3 py-1.5 text-center min-w-[60px] shadow-sm animate-float"><b className="text-brand text-lg font-serif block tabular-nums">{cd.h}</b><span className="text-[.6rem] text-muted tracking-widest font-semibold">HOURS</span></div>
            <div className="bg-white border border-brand/15 rounded-xl px-3 py-1.5 text-center min-w-[60px] shadow-sm animate-float2"><b className="text-brand text-lg font-serif block tabular-nums">{cd.m}</b><span className="text-[.6rem] text-muted tracking-widest font-semibold">MINS</span></div>
            <div className="bg-white border border-brand/15 rounded-xl px-3 py-1.5 text-center min-w-[60px] shadow-sm animate-float" style={{ animationDelay: '.7s' }}><b className="text-brand text-lg font-serif block tabular-nums">{cd.s}</b><span className="text-[.6rem] text-muted tracking-widest font-semibold">SECS</span></div>
          </div>
        </div>
      </div>

      {/* ================= CATEGORIES ================= */}
      <section id="categories" className="px-[5%] py-24">
        <div className="text-center mb-12 reveal">
          <h2 className="font-serif text-4xl text-ink mb-3">What We Make <span className="grad-text">💝</span></h2>
          <p className="text-muted">Tap a category to see products</p>
          <div className="w-[70px] h-1 bg-gradient-to-r from-brand to-gold rounded-full mx-auto mt-4" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 max-w-5xl mx-auto">
          {CATEGORIES.map((c, i) => (
            <div key={c.id} onClick={() => filterCat(c.id, true)} className="cat-tile group rounded-[1.6rem] p-7 text-center cursor-pointer border-2 border-transparent hover:border-brand/40 shadow-[0_10px_30px_rgba(233,30,99,.08)] hover:shadow-[0_18px_42px_rgba(233,30,99,.18)] hover:-translate-y-1.5 transition-all reveal" style={{ background: c.grad, transitionDelay: `${(i % 4) * 0.07}s` }}>
              <div className="cat-ico text-5xl mb-3 inline-block">{c.ico}</div>
              <b className="block text-ink">{c.name}</b>
              <span className="text-xs text-muted font-medium">{products.filter((p) => p.category === c.id).length} items</span>
            </div>
          ))}
        </div>
      </section>

      {/* ================= OCCASIONS ================= */}
      <section className="px-[5%] pb-24 pt-2">
        <div className="text-center mb-12 reveal">
          <h2 className="font-serif text-4xl text-ink mb-3">Shop by <em className="grad-text italic">Occasion</em> 🎉</h2>
          <p className="text-muted">Perfect gift for every special moment</p>
          <div className="w-[70px] h-1 bg-gradient-to-r from-brand to-gold rounded-full mx-auto mt-4" />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {[
            ['/images/birthday.jpg', 'Birthday gifts', '🎂 Birthday', 'Surprise them big →', 'hamper'],
            ['/images/anniversary.jpg', 'Anniversary gifts', '💑 Anniversary', 'Memories made special →', 'photo'],
            ['/images/love.jpg', 'Love gifts', '❤️ Love & Romance', 'Say it with flowers →', 'bouquet'],
            ['/images/celebration.jpg', 'Celebration gifts', '🎁 Celebration', 'Just because →', 'chocolate'],
          ].map(([src, alt, title, sub, cat], i) => (
            <div key={title} onClick={() => filterCat(cat, true)} className="tilt shine relative rounded-[1.7rem] overflow-hidden cursor-pointer h-[290px] shadow-[0_16px_40px_rgba(233,30,99,.15)] hover:shadow-[0_24px_55px_rgba(233,30,99,.28)] transition-shadow reveal" style={{ transitionDelay: `${i * 0.08}s` }}>
              <img src={src} alt={alt} className="w-full h-full object-cover transition-transform duration-700 hover:scale-110" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#4a0a24]/75 via-transparent to-transparent flex flex-col justify-end p-6"><b className="font-serif text-xl text-white">{title}</b><span className="text-blush2 text-sm font-semibold">{sub}</span></div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= GIFT FINDER QUIZ ================= */}
      <section id="finder" className="px-[5%] pb-24">
        <div className="text-center mb-12 reveal">
          <h2 className="font-serif text-4xl text-ink mb-3">Gift Finder <em className="grad-text italic">Quiz</em> 🎁</h2>
          <p className="text-muted">Answer 3 quick questions — we will find the perfect gift for you!</p>
          <div className="w-[70px] h-1 bg-gradient-to-r from-brand to-gold rounded-full mx-auto mt-4" />
        </div>
        <div className="grad-border max-w-2xl mx-auto p-8 sm:p-10 text-center reveal shadow-[0_24px_60px_rgba(233,30,99,.12)]">
          {quizStep < QUIZ.length ? (
            <div key={quizStep}>
              <div className="text-brand text-xs tracking-[3px] font-extrabold mb-3">QUESTION {quizStep + 1} OF {QUIZ.length}</div>
              <div className="w-full max-w-xs mx-auto h-1.5 bg-blush rounded-full mb-7 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-brand to-gold rounded-full transition-all duration-700" style={{ width: `${((quizStep + 1) / QUIZ.length) * 100}%` }} />
              </div>
              <div className="text-xl text-ink font-bold mb-6 animate-pop">{QUIZ[quizStep].q}</div>
              <div className="grid grid-cols-2 gap-3">
                {QUIZ[quizStep].opts.map(([label, val]) => (
                  <button key={val + label} type="button" onClick={() => quizAnswer(val)} className="bg-[#fff9fb] border-2 border-blush2 text-ink px-3 py-4 rounded-2xl font-semibold cursor-pointer transition-all duration-300 hover:border-brand hover:bg-blush hover:-translate-y-1 hover:shadow-[0_12px_25px_rgba(233,30,99,.18)] min-h-[56px] text-[.92rem]">{label}</button>
                ))}
              </div>
            </div>
          ) : rec ? (
            <div className="animate-pop">
              <img src={rec.image} alt={rec.name} className="w-full h-60 object-cover rounded-2xl mb-5 border border-brand/10" />
              <h3 className="font-serif text-2xl text-brand mb-2">🎁 Perfect for you: {rec.name}</h3>
              <p className="text-muted leading-relaxed mb-6">{rec.desc}<br /><b className="text-brand">{formatPrice(rec.price)}</b></p>
              <button type="button" onClick={() => openOrder(rec)} className="bg-wa text-white font-bold px-8 py-3.5 rounded-full shadow-[0_10px_28px_rgba(37,211,102,.4)] hover:-translate-y-1 transition-all">💬 Order This on WhatsApp</button>
              <div>
                <button type="button" onClick={() => { setQuizStep(0); setQuizAnswers([]); }} className="bg-transparent border-none text-muted cursor-pointer mt-4 text-sm underline hover:text-brand transition-colors">↺ Try again</button>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* ================= SHOP ================= */}
      <section id="shop" className="px-[5%] py-24 bg-white border-y border-blush2/70">
        <div className="text-center mb-10 reveal">
          <h2 className="font-serif text-4xl text-ink mb-3">Our Products <span className="grad-text">🛍️</span></h2>
          <p className="text-muted">Choose your favourite &amp; order directly on WhatsApp</p>
          <div className="w-[70px] h-1 bg-gradient-to-r from-brand to-gold rounded-full mx-auto mt-4" />
        </div>
        <div className="flex gap-2.5 justify-start sm:justify-center flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar px-1 py-1 mb-4 max-w-6xl mx-auto">
          {[{ id: 'all', name: '✨ All' }, ...CATEGORIES.map((c) => ({ id: c.id, name: `${c.ico} ${c.name}` }))].map((c) => (
            <button key={c.id} type="button" onClick={() => filterCat(c.id, false)}
              className={'shrink-0 px-5 py-2.5 rounded-full border-2 font-semibold cursor-pointer transition-all duration-300 text-sm whitespace-nowrap hover:border-brand2 hover:-translate-y-0.5 min-h-[44px] ' + (activeCat === c.id ? 'bg-gradient-to-r from-brand to-brand2 text-white border-transparent shadow-[0_10px_24px_rgba(233,30,99,.35)] scale-105' : 'border-blush2 bg-white text-ink')}>
              {c.name}
            </button>
          ))}
        </div>
        <div className="max-w-md mx-auto mb-3 px-1">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Search gifts... (e.g. rose, mug)" className="field text-center" aria-label="Search gifts" />
        </div>
        <p className="text-center text-sm text-muted mb-8 font-medium">
          Showing {visibleProducts.length} handmade gift{visibleProducts.length === 1 ? '' : 's'}{activeCat !== 'all' ? ' in ' + categoryById(activeCat).name : ''}
        </p>

        {visibleProducts.length === 0 ? (
          <div className="text-center bg-[#fff9fb] border-2 border-dashed border-blush2 rounded-[2rem] py-16 px-6 max-w-2xl mx-auto">
            <div className="text-5xl mb-3">🔍</div>
            <b className="text-ink block mb-1">No gifts found</b>
            <p className="text-muted text-sm mb-5">Try a different search or category.</p>
            <button type="button" onClick={() => { setSearch(''); setActiveCat('all'); }} className="bg-gradient-to-r from-brand to-brand2 text-white font-bold px-6 py-3 rounded-full shadow">Show All Gifts</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 max-w-6xl mx-auto">
            {visibleProducts.map((p, i) => {
              const c = categoryById(p.category);
              return (
                <article key={p.id} className="shine group bg-white rounded-[1.6rem] overflow-hidden border border-brand/10 shadow-[0_12px_35px_rgba(233,30,99,.08)] hover:shadow-[0_24px_55px_rgba(233,30,99,.2)] hover:-translate-y-2 transition-all duration-300 animate-pop flex flex-col" style={{ animationDelay: `${(i % 8) * 0.07}s` }}>
                  <div className="h-40 sm:h-52 overflow-hidden relative">
                    <img src={p.image} alt={p.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <span className="absolute top-3 left-3 bg-white/90 backdrop-blur text-brand text-[.68rem] font-extrabold px-3 py-1.5 rounded-full shadow tracking-wide">{c.name}</span>
                    {p.best && <span className="absolute top-3 right-3 bg-gradient-to-r from-gold to-gold2 text-[#4a3400] text-[.64rem] font-extrabold px-2.5 py-1.5 rounded-full shadow">⭐ Best Seller</span>}
                  </div>
                  <div className="p-4 sm:p-5 flex flex-col flex-1">
                    <div className="text-gold text-sm mb-1 tracking-wide">★★★★★ <span className="text-muted text-xs font-medium">(4.9)</span></div>
                    <h3 className="text-ink font-bold text-[.95rem] sm:text-[1.05rem] mb-1.5">{p.name}</h3>
                    <p className="text-muted text-[.8rem] sm:text-sm leading-relaxed mb-3 sm:mb-4 line-clamp-2 sm:min-h-[42px]">{p.desc}</p>
                    <div className="mt-auto flex flex-col items-stretch gap-2.5 sm:flex-row sm:justify-between sm:items-center">
                      <span className="font-extrabold text-brand text-sm sm:text-[1.05rem] text-center sm:text-left">{formatPrice(p.price)}</span>
                      <button type="button" onClick={() => openOrder(p)} className="bg-wa text-white w-full sm:w-auto min-h-[44px] px-4 sm:px-5 py-2.5 rounded-full font-bold text-[.85rem] sm:text-sm inline-flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow-[0_8px_20px_rgba(37,211,102,.35)]">Order Now</button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* reverse marquee */}
      <div className="marquee-wrap overflow-hidden bg-blush py-3 border-b border-brand/10">
        <div className="marquee-track flex w-max animate-marquee-rev whitespace-nowrap font-serif italic text-brand/70 text-base">
          <span className="px-4">Made with ❤️ in Sri Lanka ✦ 100% Handmade ✦ Fully Customizable ✦ Island-wide Delivery ✦ Order on WhatsApp ✦&nbsp;</span>
          <span className="px-4">Made with ❤️ in Sri Lanka ✦ 100% Handmade ✦ Fully Customizable ✦ Island-wide Delivery ✦ Order on WhatsApp ✦&nbsp;</span>
        </div>
      </div>

      {/* ================= HOW TO ORDER ================= */}
      <section id="how" className="px-[5%] py-24">
        <div className="grad-border max-w-6xl mx-auto px-7 py-12 sm:px-12 shadow-[0_24px_60px_rgba(233,30,99,.12)] reveal">
          <h2 className="text-center font-serif text-3xl text-ink mb-4">How to Order 📲 <span className="grad-text italic">(Super Easy!)</span></h2>
          <p className="text-center text-muted mb-12 max-w-xl mx-auto">No apps, no sign-ups, no complicated checkout — just WhatsApp in under a minute.</p>
          <div className="relative">
            <div className="hidden lg:block absolute top-8 left-[12%] right-[12%] border-t-[3px] border-dashed border-brand2/40" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 text-center relative">
              {[
                ['1', 'animate-float', '', 'Choose a Product', 'Pick your favourite bouquet, frame or gift from the shop above.'],
                ['2', 'animate-float2', '', 'Tap "Order Now"', 'Fill your name, delivery date & custom message in the form.'],
                ['3', 'animate-float', '.5s', 'Send via WhatsApp', 'Your order opens directly in WhatsApp — just press Send!'],
                ['4', 'animate-float2', '.9s', 'We Make & Deliver', 'We confirm, make it with love & deliver to your doorstep. 🎁'],
              ].map(([num, anim, delay, title, text], i) => (
                <div key={num} className="reveal" style={{ transitionDelay: `${i * 0.08}s` }}>
                  <div className={`relative z-10 w-16 h-16 bg-gradient-to-br from-brand to-brand2 text-white rounded-full flex items-center justify-center text-2xl font-extrabold mx-auto mb-4 shadow-[0_12px_28px_rgba(233,30,99,.35)] ring-8 ring-white ${anim}`} style={delay ? { animationDelay: delay } : undefined}>{num}</div>
                  <b className="block text-ink mb-2">{title}</b><p className="text-muted text-sm leading-relaxed">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= WHY US ================= */}
      <section id="why" className="px-[5%] pb-24">
        <div className="text-center mb-12 reveal"><h2 className="font-serif text-4xl text-ink mb-3">Why <em className="grad-text italic">FR Creative Design?</em> 🌸</h2><div className="w-[70px] h-1 bg-gradient-to-r from-brand to-gold rounded-full mx-auto mt-4" /></div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {WHY_ITEMS.map(([ico, title, text], i) => (
            <div key={title} className="shine bg-white border border-brand/10 hover:border-brand/30 rounded-[1.7rem] p-8 text-center shadow-[0_10px_32px_rgba(233,30,99,.08)] hover:-translate-y-1.5 hover:shadow-[0_20px_45px_rgba(233,30,99,.16)] transition-all reveal" style={{ transitionDelay: `${i * 0.08}s` }}>
              <div className="text-4xl mb-3 animate-wobble inline-block" style={{ animationDelay: `${i * 0.4}s` }}>{ico}</div>
              <b className="text-ink block">{title}</b><p className="text-muted text-sm mt-2 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= REVIEWS ================= */}
      <section id="reviews" className="px-[5%] py-24 bg-gradient-to-b from-blush/60 to-white">
        <div className="text-center mb-12 reveal"><h2 className="font-serif text-4xl text-ink mb-3">Happy <em className="grad-text italic">Customers</em> ❤️</h2><p className="text-muted">What our customers say about us</p><div className="w-[70px] h-1 bg-gradient-to-r from-brand to-gold rounded-full mx-auto mt-4" /></div>
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {REVIEWS.map(([initial, grad, name, item, quote], i) => (
            <div key={name} className="bg-white border border-brand/10 border-t-4 border-t-brand rounded-[1.7rem] p-7 shadow-[0_12px_35px_rgba(233,30,99,.08)] hover:-translate-y-1.5 transition-transform reveal" style={{ transitionDelay: `${i * 0.1}s` }}>
              <div className="text-gold mb-3 tracking-wide">★★★★★</div>
              <p className="text-[#5f4654] leading-relaxed italic text-[.95rem]">“{quote}”</p>
              <div className="mt-5 flex items-center gap-3">
                <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${grad} text-white flex items-center justify-center font-extrabold shadow`}>{initial}</div>
                <div><b className="text-ink block text-sm">{name}</b><span className="text-muted text-xs">{item}</span></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= FAQ ================= */}
      <section id="faq" className="px-[5%] py-24">
        <div className="text-center mb-12 reveal"><h2 className="font-serif text-4xl text-ink mb-3">Frequently Asked <em className="grad-text italic">Questions</em> ❓</h2><div className="w-[70px] h-1 bg-gradient-to-r from-brand to-gold rounded-full mx-auto mt-4" /></div>
        <div className="max-w-2xl mx-auto">
          {FAQS.map(([q, a], i) => (
            <div key={q} className={'faq-item bg-white border border-brand/15 rounded-2xl mb-3.5 overflow-hidden shadow-sm reveal' + (openFaq === i ? ' open' : '')} style={{ transitionDelay: `${i * 0.05}s` }}>
              <button type="button" onClick={() => setOpenFaq(openFaq === i ? -1 : i)} className="w-full bg-transparent text-ink text-base font-bold text-left px-6 py-5 flex justify-between items-center hover:text-brand transition-colors min-h-[56px]">
                {q}<span className="faq-plus text-brand text-2xl leading-none shrink-0 ml-3">+</span>
              </button>
              <div className="faq-a"><p className="px-6 pb-6 text-muted leading-relaxed text-[.93rem]">{a}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= THANK YOU / CONTACT ================= */}
      <section id="contact" className="px-[5%] pb-24">
        <div className="grad-border max-w-6xl mx-auto grid lg:grid-cols-2 gap-9 items-center p-6 sm:p-10 shadow-[0_24px_60px_rgba(233,30,99,.12)] reveal">
          <div className="reveal-left">
            <img src="/images/brand-thankyou.jpg" alt="Thank you for your order — FR Creative Design" className="w-full rounded-[1.4rem] shadow-[0_20px_50px_rgba(51,32,46,.35)] border border-brand/10" loading="lazy" />
          </div>
          <div className="reveal-right text-center lg:text-left">
            <div className="inline-block bg-blush text-brand px-4 py-1.5 rounded-full font-bold text-xs tracking-wide mb-4">💌 A NOTE FROM US</div>
            <h2 className="font-serif text-3xl sm:text-4xl text-ink mb-4">Thank you for <em className="grad-text italic">choosing us!</em></h2>
            <p className="font-serif italic text-brand/80 text-lg mb-4">“Crafted with care, made to treasure.”</p>
            <p className="text-[#6d5561] leading-relaxed mb-7">Thank you for choosing <b className="text-ink">{INSTAGRAM_HANDLE}</b>! Each order means the world to me, and I am so happy you choose my small business. ❤️</p>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center lg:justify-start">
              <a className="bg-wa text-white font-bold px-6 py-3.5 rounded-full shadow-[0_10px_26px_rgba(37,211,102,.4)] hover:-translate-y-0.5 transition-transform text-sm inline-flex items-center justify-center min-h-[48px]" href={waLink('Hi! I want to order a gift ❤️')} target="_blank" rel="noopener">💬 {WA_DISPLAY}</a>
              <a className="bg-gradient-to-r from-brand to-brand2 text-white font-bold px-6 py-3.5 rounded-full shadow-[0_10px_26px_rgba(233,30,99,.35)] hover:-translate-y-0.5 transition-transform text-sm inline-flex items-center justify-center min-h-[48px]" href={INSTAGRAM_URL} target="_blank" rel="noopener">📸 {INSTAGRAM_HANDLE}</a>
              <a className="bg-white text-ink border-2 border-brand/25 font-bold px-6 py-3.5 rounded-full hover:border-brand hover:text-brand hover:-translate-y-0.5 transition-all text-sm break-all inline-flex items-center justify-center min-h-[48px]" href={`mailto:${EMAIL}`}>✉️ {EMAIL}</a>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="px-[5%] pb-24">
        <div className="relative overflow-hidden max-w-6xl mx-auto text-center px-8 py-16 rounded-[2rem] bg-gradient-to-br from-brand via-brand2 to-[#ff7aa5] shadow-[0_28px_60px_rgba(233,30,99,.3)] reveal">
          <div className="absolute -top-10 -left-10 text-8xl opacity-20 animate-float">🌸</div>
          <div className="absolute -bottom-12 -right-8 text-8xl opacity-20 animate-float2">💐</div>
          <div className="relative">
            <div className="text-5xl mb-4 animate-wobble inline-block">🎁</div>
            <h2 className="font-serif text-4xl text-white mb-3">Ready to Surprise <em className="italic">Someone Special?</em></h2>
            <p className="text-white/85 mb-8 max-w-lg mx-auto">Send us a message now — we reply fast and make your gift extra special!</p>
            <a className="inline-block bg-white text-wa font-extrabold px-9 py-4 rounded-full shadow-[0_14px_35px_rgba(0,0,0,.18)] hover:-translate-y-1 transition-all" href={waLink('Hi! I want to order a gift ❤️')} target="_blank" rel="noopener">💬 Chat on WhatsApp</a>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-blush/70 text-muted px-[5%] pt-14 pb-10 border-t border-brand/10">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <img src="/images/brand-logo.jpg" alt="FR Creative Design logo" className="w-12 h-12 rounded-full object-cover border-2 border-brand/20 shadow" />
            <b className="text-ink font-serif text-2xl">FR Creative Design</b>
          </div>
          <p>Handmade with ❤️ in Sri Lanka</p>
          <p className="font-serif italic text-brand/80 mt-1">Crafted with care, made to treasure.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 justify-center mt-5 text-sm font-semibold">
            <a href="#shop" className="hover:text-brand transition-colors">Shop</a>
            <a href="#how" className="hover:text-brand transition-colors">How to Order</a>
            <a href="#faq" className="hover:text-brand transition-colors">FAQ</a>
            <a href="#contact" className="hover:text-brand transition-colors">Contact</a>
            <a href="#/admin" className="text-brand/70 hover:text-brand transition-colors">🔐 Manage Products</a>
          </div>
          <div className="mt-5 flex flex-col sm:flex-row gap-2 sm:gap-4 justify-center items-center text-sm font-semibold">
            <a href={waLink('Hi! I want to order a gift ❤️')} target="_blank" rel="noopener" className="text-ink hover:text-brand transition-colors">📲 WhatsApp: {WA_DISPLAY}</a>
            <span className="hidden sm:inline text-brand/40">•</span>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener" className="text-ink hover:text-brand transition-colors">📸 {INSTAGRAM_HANDLE}</a>
            <span className="hidden sm:inline text-brand/40">•</span>
            <a href={`mailto:${EMAIL}`} className="text-ink hover:text-brand transition-colors break-all">✉️ {EMAIL}</a>
          </div>
          <p className="mt-4 text-xs text-muted/70">© {new Date().getFullYear()} FR Creative Design. All rights reserved.</p>
        </div>
      </footer>

      {/* floating WA */}
      <a aria-label="Chat on WhatsApp" className="group fixed bottom-24 md:bottom-6 right-5 z-[150] bg-wa text-white h-[60px] w-[60px] hover:w-[168px] rounded-full flex items-center justify-start pl-[18px] gap-0 hover:gap-2 overflow-hidden shadow-[0_12px_30px_rgba(37,211,102,.45)] animate-pulse-ring transition-all duration-300" href={waLink('Hi! I have a question ❤️')} target="_blank" rel="noopener" title="Chat on WhatsApp">
        <span className="text-[1.55rem] leading-none shrink-0">💬</span>
        <span className="whitespace-nowrap font-bold text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">Chat with us</span>
      </a>

      {/* sticky mobile bar */}
      <div className="fixed bottom-0 left-0 right-0 z-[140] bg-white/95 backdrop-blur border-t border-brand/15 px-[5%] py-3 pb-safe flex md:hidden justify-between items-center gap-3 shadow-[0_-8px_25px_rgba(233,30,99,.1)]">
        <div className="text-sm text-ink">🎁 <b className="text-brand">Same-day delivery</b> available!</div>
        <a className="bg-wa text-white px-6 py-2.5 rounded-full font-extrabold text-sm whitespace-nowrap shadow-[0_8px_20px_rgba(37,211,102,.4)]" href={waLink('Hi! I want to order a gift ❤️')} target="_blank" rel="noopener">💬 Order Now</a>
      </div>

      {/* ================= ORDER MODAL ================= */}
      {orderProduct && (
        <div className="fixed inset-0 bg-[#4a0a24]/60 backdrop-blur-sm z-[200] p-4 flex items-center justify-center" role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) closeOrder(); }}>
          <div className="bg-white border border-brand/15 rounded-[1.8rem] max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl animate-pop">
            <div className="relative">
              <img src={orderProduct.image} alt={orderProduct.name} className="w-full h-48 object-cover" />
              <button type="button" aria-label="Close" onClick={closeOrder} className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/95 text-ink text-lg flex items-center justify-center shadow hover:rotate-90 transition-transform">✕</button>
              <span className="absolute bottom-3 left-3 bg-white/95 text-brand font-extrabold text-sm px-4 py-1.5 rounded-full shadow">{formatPrice(orderProduct.price)} onwards</span>
            </div>
            <div className="p-6 sm:p-7 pt-5">
              <h3 className="font-serif text-ink text-2xl">🛍️ {orderProduct.name}</h3>
              <p className="text-muted text-sm mt-1">Fill this &amp; your order will open in WhatsApp automatically 👇</p>

              <label className="lbl" htmlFor="fName">Your Name *</label>
              <input id="fName" className={'field' + (showErr && !form.name.trim() ? ' err' : '')} placeholder="e.g. Nimal Perera" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <label className="lbl" htmlFor="fPhone">Phone Number *</label>
              <input id="fPhone" className={'field' + (showErr && !form.phone.trim() ? ' err' : '')} placeholder="07X XXX XXXX" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <label className="lbl" htmlFor="fProduct">Product</label>
              <input id="fProduct" className="field bg-blush/60" value={orderProduct.name} readOnly />
              <label className="lbl">Quantity</label>
              <div className="flex items-center gap-2">
                <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-12 h-[48px] rounded-xl border-2 border-blush2 bg-white text-brand text-xl font-extrabold hover:border-brand transition-colors">−</button>
                <input className="field text-center font-bold" value={qty} readOnly aria-label="Quantity" />
                <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => q + 1)} className="w-12 h-[48px] rounded-xl border-2 border-blush2 bg-white text-brand text-xl font-extrabold hover:border-brand transition-colors">+</button>
              </div>
              <label className="lbl" htmlFor="fDate">Delivery Date</label>
              <input id="fDate" type="date" className="field" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              <label className="lbl" htmlFor="fAddr">Delivery Address</label>
              <textarea id="fAddr" rows="2" placeholder="House no, street, city" className="field resize-none" value={form.addr} onChange={(e) => setForm({ ...form, addr: e.target.value })} />
              <label className="lbl" htmlFor="fMsg">Custom Message / Photo note</label>
              <textarea id="fMsg" rows="2" placeholder="e.g. Red roses, card message: 'Happy Birthday!'" className="field resize-none" value={form.msg} onChange={(e) => setForm({ ...form, msg: e.target.value })} />

              {showErr && <p className="mt-4 text-sm font-semibold text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-3">Please enter your name &amp; phone number 🙏</p>}
              <button type="button" onClick={sendOrder} className="w-full mt-5 bg-wa text-white py-4 rounded-2xl text-base font-extrabold hover:scale-[1.02] active:scale-[.98] transition-transform shadow-[0_12px_28px_rgba(37,211,102,.4)]">💬 Send Order via WhatsApp</button>
              <p className="text-center text-xs text-muted mt-3">🔒 No payment needed now — we will confirm everything on WhatsApp.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

```


**App.jsx structure eka (udun pahalata):**
1. `App()` — hash routing: `#/admin` nam Admin, nathnam Shop
2. `Shop()` state: products (API load wenna kalin seed), activeCat, search, orderProduct, qty, form, quiz answers, countdown
3. Fetch `/api/products` → active products witharak filter karala shop eka
4. Nav (logo + links + mobile menu) → WebGL hero → marquee → countdown bar → categories → occasions → Gift Finder quiz → shop (filters + search + grid) → how to order → why us → reviews → FAQ → thank-you/contact → CTA → footer
5. Order modal: name/phone validation, quantity stepper, WhatsApp message format:
   `Product: Rose Bouquet (Rs. 1,500+ onwards)` wage price ekath ekkama yanawa
6. Countdown: haradara 12:00 cutoff වෙනකම් ඉතුරු වෙලා තියෙන වෙලාව — cutoff time change karanna ona nam `tick()` function eke `setHours(12,0,0,0)` eka change karanna

## Step 13 — Run karala test karanna

```bash
npm run dev
```
- Shop: http://localhost:5173
- Admin: http://localhost:5173/#/admin (PIN: `1234`)
- Test: admin eken product ekak add karala shop ekata gihin balanna — update wela thiyenawa!
- Test: product ekaka "Order Now" obbama WhatsApp form eka open wenawa; name/phone dala send kalama +94 74 334 3935 number ekata message eka yanawa

## Step 14 — Customize karanna

| Deya | Koheda change karanne |
|---|---|
| Phone / email / Instagram | `src/seed.js` constants |
| Products + prices | Admin panel eken, nathnam seed + admin Reset |
| Real photos | Admin upload, nathnam `public/images/` wala files replace |
| Colors | `tailwind.config.js` colors section |
| Admin PIN | `src/Admin.jsx` udin `ADMIN_PIN` |
| Same-day cutoff time | `src/App.jsx` countdown `tick()` |

## Step 15 — Build + deploy

```bash
npm run build   # error nathuwa build wenawada balanna
```
Live yaddi: frontend eka Vercel/Netlify walata, backend + database eka wenama (Render/Firebase/Supabase). Static-only version ekak ona nam kalina v6 single HTML file eka use karanna puluwan.

## Step 16 — Production checklist

- [ ] Admin PIN eka change karala real login/auth dala (demo PIN backend eke check wenne na — mokadda me demo eke)
- [ ] JSON file database eka real DB ekakata maru karala (API shape eka eka nisa frontend change karanna ona na)
- [ ] Uploaded photos walata permanent storage ekak (Cloudinary/Supabase Storage)
- [ ] Custom domain + HTTPS
- [ ] Real prices + real photos daala
- [ ] `data/products.json` backup

## Troubleshooting

| Problem eka | Solution eka |
|---|---|
| Port 5173/4001 in use | Vera terminal wala run wena dev server eka nawaththanna, nathnam port change karanna |
| "Blocked request. This host is not allowed" | `vite.config.js` eke `allowedHosts: true` thiyenawada balanna |
| Shop eke products penna na | Backend eka run wenawada (`/api/health` check); seed data eka fallback widiyata penna ona |
| Tailwind style wada na | `content` glob eka hariyada; dev server eka restart karanna |
| Image 404 | Path eka `/images/xxx.jpg` widiyata `public/images/` eke file eka thiyenawada balanna |
| WebGL blank | Browser console eke error balanna; `prefers-reduced-motion` on unama static penna puluwan |
| Data reset karanna ona | Admin panel eke "Reset" button, nathnam `data/products.json` delete karala server restart |

## Files list (project eke thiyena okkoma)

```
package.json / vite.config.js / tailwind.config.js / postcss.config.js
index.html
server.js
src/main.jsx / src/App.jsx / src/Admin.jsx / src/WebGLHero.jsx / src/seed.js / src/index.css
public/images/*.jpg
data/products.json (auto-generated)
uploads/ (auto-generated)
README.md
```

Good luck! 🚀 Monawa hari stuck unoth error message eka ekkama ahanna, fix karala dennam.
