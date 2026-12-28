# FR Creative Design — Website + Admin Panel

Handmade gift shop website (React + WebGL hero) with a product management
admin panel. Customers order via WhatsApp — no checkout backend needed.

## Run කරන්න (development)

```bash
npm install
npm run dev
```

- Shop: http://localhost:5173
- Admin panel: http://localhost:5173/#/admin  (demo PIN: `1234`)
- API: http://localhost:4001/api/products

`npm run dev` runs both the Vite frontend (5173) and the Express API (4001)
together. Vite proxies `/api` and `/uploads` to the backend, so the browser
only ever talks to one origin.

## Project structure

```
index.html                  entry page
server.js                   Express API (products CRUD + image upload)
src/
  main.jsx                  React entry
  App.jsx                   customer shop (hero, categories, quiz, shop, FAQ...)
  WebGLHero.jsx             Three.js floating petals/sparkles hero background
  Admin.jsx                 product manager (add / edit / delete / search)
  seed.js                   shared data (categories, contacts, fallback products)
public/images/              product + brand photos
data/products.json          saved products (created on first run)
uploads/                    photos uploaded from the admin panel
```

## Admin panel එකෙන් කරන්න පුළුවන් දේවල්

- Product අලුතින් add කරන්න (name, category, price, description)
- Phone එකෙන් photo upload කරන්න, නැත්නම් image URL එකක් දාන්න
- Edit / delete, Best Seller badge toggle, shop එකේ hide කරන්න (active toggle)
- Search + category filter, stats (total / live / best sellers)
- Save කරපු ගමන් customer shop එකේ update වෙනවා

## Production එකට යද්දි (live කරන්න කලින්)

1. Admin PIN එක වෙනස් කරලා real login/auth එකක් දාන්න (`src/Admin.jsx` + `server.js`)
2. `data/products.json` වෙනුවට database එකක් දාන්න (Firebase / Supabase / Postgres) —
   API shape එක (`GET/POST/PUT/DELETE /api/products`) එලෙසම තියෙන නිසා frontend එක
   වෙනස් කරන්න ඕනේ නැහැ
3. Frontend එක static hosting එකකට (Vercel / Netlify) දාලා, backend එක
   වෙනම server එකකින් run කරන්න, නැත්නම් හැමදේම එකම server එකකින් serve කරන්න

## Contacts (site එකේ දැනට දාලා තියෙන)

- WhatsApp: +94 74 334 3935
- Email: frcreativedesign34@gmail.com
- Instagram: @_FR_CREATIVE_DESING_
