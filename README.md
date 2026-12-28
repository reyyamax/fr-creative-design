<div align="center"> <img src="public/images/brand-logo.jpg" width="120" alt="FR Creative Design logo" /> </div><h1 align="center">FR Creative Design</h1><p align="center"> <b>Crafted with care, made to treasure. 💐</b><br /> A handmade gift shop website for Sri Lanka — bouquets, photo frames, mug prints, gift hampers & fully customized presents, ordered straight through WhatsApp. </p><p align="center"> <img src="https://img.shields.io/badge/React-18-61dafb?style=for-the-badge&logo=react&logoColor=white" alt="React 18" /> <img src="https://img.shields.io/badge/Vite-5-646cff?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 5" /> <img src="https://img.shields.io/badge/Node.js-20-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 20" /> <img src="https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express 4" /> <img src="https://img.shields.io/badge/PostgreSQL-Supabase-4169e1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL via Supabase" /> <img src="https://img.shields.io/badge/Tailwind_CSS-3-38bdf8?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 3" /> </p><p align="center"> <a href="https://frcreativedesign.com"><b>🌐 Live Website — frcreativedesign.com</b></a> · <a href="https://wa.me/94743343935"><b>💬 WhatsApp</b></a> · <a href="https://instagram.com/_fr_creative_desing_"><b>📸 Instagram</b></a> </p><img src="public/images/hero.jpg" width="100%" alt="Handmade bouquet by FR Creative Design" />
✨ About
FR Creative Design is a handmade gifting business from Sri Lanka. This repository
contains the complete web experience: a fast, phone-first customer shop with a
Three.js animated hero, and a full admin panel the owner uses to manage products,
categories and customer reviews — no code changes needed for day-to-day updates.

Customers browse, customize, and place orders through a tidy order form that opens
directly in WhatsApp — no accounts, no checkout, no fuss.

🎁 What customers can do
🛍️ Browse the shop — paginated product grid (8 per page), live search,
category filters, and a Bouquets price-list poster on the Bouquets tab
🔍 Product detail view — big photos with tap-to-zoom, share button,
related gifts, ratings and handmade-to-order delivery info (minimum 3 days)
🎬 Watch it being made — a behind-the-scenes bouquet-making video showcase
🎉 Gift Finder Quiz — answer 3 questions, get a perfect recommendation
❤️ Customer feedback spotlight — real customer photos & chat screenshots,
tap any photo to view it full size
💬 Order on WhatsApp — name, phone, quantity stepper with live total,
delivery date & custom message, sent as one clean WhatsApp message
🛠️ Admin panel (/#/admin)
🔐 Email/password login, change-password & recovery-code reset flow
📦 Products: create / edit / delete (permanent), photo upload with automatic
compression, Best Seller badge, show/hide on shop
🗂️ Categories: custom names, emoji icons, photos & "onwards from" prices
⭐ Reviews: add customer feedback with photos
📱 Fully responsive — works beautifully on the owner's phone
⚡ Performance
Code-split bundles — the Three.js hero and admin panel load on demand,
keeping the first paint light (~68 KB gzip main JS)
Gzip compression + long-lived cache headers for hashed assets
Responsive images — phones automatically get 480px variants via srcset,
everything below the fold lazy-loads, and a photo fallback means images
are never blank
The WebGL hero and video pause automatically when off-screen / on low-power devices
🧱 Tech stack
Layer	Technology
Frontend	React 18 · Vite 5 · Tailwind CSS 3 · Three.js (WebGL hero)
Backend	Node.js 20 · Express 4 · gzip compression
Database	PostgreSQL — Supabase in production, embedded local Postgres (PGlite) for dev
Hosting	Render (free web service) + Supabase (free Postgres) · frontend also runs great on Vercel
Ordering	WhatsApp deep links — zero checkout backend
text

Customer ──► Shop frontend ──► Express API ──► PostgreSQL (Supabase)
                  ▲                  ▲
                  │                  └── Admin panel
           Order on WhatsApp
🚀 Quick start
Prerequisites: Node.js 18+ (20 recommended) and npm.

Bash

git clone https://github.com/YOUR-USERNAME/fr-creative-design.git
cd fr-creative-design
npm install
npm run dev
Then open:

URL
🛍️ Shop	http://localhost:5173
🔐 Admin panel	http://localhost:5173/#/admin
❤️ Health check	http://localhost:4001/api/health
npm run dev runs the Vite frontend (5173) and the Express API (4001) together.
Without any configuration the API auto-seeds a local embedded Postgres
(data/pglite) with 23 products, categories and customer reviews, so the shop
works instantly.

Environment variables
Copy 
.env.example
 to .env (never commit .env):

Variable	Description
DATABASE_URL	Supabase pooler connection string (port 6543). Unset = local embedded Postgres
ADMIN_EMAIL	Owner email — only used to seed the first admin account
ADMIN_PASSWORD	Owner password for first seed — set a strong one before first start
PORT	Server port (local default 4001; hosting assigns it automatically)
Migrating an old local database
Coming from the previous SQLite version? One command copies products, categories,
reviews, the admin login and photos into Supabase:

Bash

npm run migrate
Production
Bash

npm run build    # build the frontend into dist/
npm start        # Express serves the site + API on $PORT
Full deployment walkthrough (Supabase project → GitHub → Render → custom domain →
keep-alive for the free tiers): see 
DEPLOY.md
.

📸 Gallery
<p> <img src="public/images/seven-rose-glitter.jpg" width="48%" alt="7 Roses with Glitters bouquet" /> <img src="public/images/natural-bouquet.jpg" width="48%" alt="Natural Flower Bouquet" /> </p> <p> <img src="public/images/ribbon-bouquet.jpg" width="48%" alt="Ribbon Flower Bouquet" /> <img src="public/images/hero.jpg" width="48%" alt="Signature handmade bouquet" /> </p>
📁 Project structure
text

├── index.html                  SEO/social meta + entry page
├── server.js                   Express API + Postgres data layer + static hosting
├── render.yaml                 Render Blueprint (free web service)
├── DEPLOY.md                   step-by-step deployment guide
├── scripts/
│   └── migrate-to-supabase.mjs SQLite → Supabase one-time migration
├── .github/workflows/
│   └── keep-alive.yml          daily ping so free tiers never sleep/pause
├── src/
│   ├── main.jsx                React entry
│   ├── App.jsx                 customer shop (hero, bento, quiz, shop, reviews, FAQ)
│   ├── BentoShowcase.jsx       category showcase grid + making-of video tile
│   ├── WebGLHero.jsx           Three.js petals/sparkles hero (lazy-loaded)
│   ├── Admin.jsx               owner admin panel (lazy-loaded)
│   ├── seed.js                 fallback shop data (shown until the API responds)
│   └── index.css               design system & animations
└── public/
    ├── images/                 product & brand photos (+ 480px mobile variants)
    └── videos/
        └── bouquet-making.mp4  handmade process video
📬 Contact
💬 WhatsApp: +94 74 334 3935
✉️ Email: frcreativedesign34@gmail.com
📸 Instagram: @FR_CREATIVE_DESING
<div align="center"> <b>Handmade with ❤️ in Sri Lanka</b><br /> © 2026 FR Creative Design — Crafted with care, made to treasure. </div>
