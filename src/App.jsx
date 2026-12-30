import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import BentoShowcase from "./BentoShowcase.jsx";

// heavy parts load on demand — the Three.js hero and the admin panel stay
// out of the first bundle so the shop page paints fast, even on phones
const WebGLHero = lazy(() => import("./WebGLHero.jsx"));
const Admin = lazy(() => import("./Admin.jsx"));
import {
  CATEGORIES,
  WA_NUMBER,
  WA_DISPLAY,
  EMAIL,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  waLink,
  formatPrice,
  categoryById,
} from "./seed.js";
import { supabase } from "./supabase.js";

const MARQUEE_ITEMS =
  "💐 Bouquets ✦ 🖼️ Photo Frames ✦ ☕ Mug Prints ✦ 📸 Photo Bouquets ✦ 🎁 Gift Hampers ✦ 📖 Magazine Books ✦ 🍫 Chocolate Bouquets ✦ 💎 Accessory Bouquets ✦ ";

const WHY_ITEMS = [
  ["💐", "100% Handmade", "Every piece is made by hand with love & care."],
  [
    "🎨",
    "Fully Customized",
    "Your photos, your message, your colours — your way.",
  ],
  ["💰", "Fair Prices", "Beautiful gifts at prices everyone can afford."],
  ["🚚", "Fast Delivery", "Island-wide delivery, packed safely & beautifully."],
];

const GRADS = [
  "linear-gradient(135deg,#ffe0e9,#ffc2d4)",
  "linear-gradient(135deg,#e0f2fe,#bae6fd)",
  "linear-gradient(135deg,#fef3c7,#fde68a)",
  "linear-gradient(135deg,#ede9fe,#ddd6fe)",
  "linear-gradient(135deg,#dcfce7,#bbf7d0)",
  "linear-gradient(135deg,#ffedd5,#fed7aa)",
  "linear-gradient(135deg,#f5d0fe,#e9d5ff)",
  "linear-gradient(135deg,#ffe4e6,#fecdd3)",
];
const AVATAR_GRADS = [
  "linear-gradient(135deg,#e91e63,#ff7aa5)",
  "linear-gradient(135deg,#d4a017,#e91e63)",
  "linear-gradient(135deg,#ff7aa5,#f5b942)",
];

// hero spotlight cards
const HERO_SPOTLIGHT = [
  {
    id: "bouquet",
    emoji: "💐",
    label: "Rose Bouquet",
    sub: "Best Seller",
    img: "/images/hero.jpg",
    cat: "bouquet",
  },
  // cards sit inside safe area; photo/chocolate cards only on large screens
  {
    id: "mug",
    emoji: "☕",
    label: "Mug Print",
    sub: "Magic Photo Mug",
    img: "/images/mug.jpg",
    cat: "mug",
    float: "mini-float-1",
    pos: "absolute top-3 right-3 sm:top-5 sm:right-5",
  },
  {
    id: "frames",
    emoji: "🖼️",
    label: "Photo Frame",
    sub: "Your Photo, Framed",
    img: "/images/photo-frame.jpg",
    cat: "frames",
    float: "mini-float-2",
    pos: "absolute left-3 top-[38%] sm:left-4",
  },
  {
    id: "hamper",
    emoji: "🎁",
    label: "Gift Hamper",
    sub: "Custom Packed",
    img: "/images/hamper.jpg",
    cat: "hamper",
    float: "mini-float-3",
    pos: "absolute right-3 bottom-[20%] sm:right-4 sm:bottom-[14%]",
  },
  {
    id: "photo",
    emoji: "📸",
    label: "Photo Bouquet",
    sub: "Your Photos in Flowers",
    img: "/images/photo-bouquet.jpg",
    cat: "photo",
    float: "mini-float-4",
    pos: "absolute left-4 bottom-[7%] hidden lg:block",
  },
  {
    id: "chocolate",
    emoji: "🍫",
    label: "Chocolate Bouquet",
    sub: "Sweet & Special",
    img: "/images/chocolate-bouquet.jpg",
    cat: "chocolate",
    float: "mini-float-5",
    pos: "absolute right-4 top-[36%] hidden lg:block",
  },
];
const HERO_SPOT_MS = 2800;

// mobile වලට -480 variant එක; නැත්නම් original එකම පෙන්නනවා
const SRCSET_480 = "-480.jpg";
const srcSetFor = (src = "") =>
  typeof src === "string" &&
  src.startsWith("/images/") &&
  !src.includes("brand-logo") &&
  /\.jpg$/i.test(src)
    ? `${src.replace(/\.jpg$/i, SRCSET_480)} 480w, ${src} 800w`
    : undefined;
// variant නැත්නම් original එකට fallback
const imgFallback = (e) => {
  const t = e.currentTarget;
  if (t.dataset.fbk === "1") {
    // original photo also missing — show default instead of a blank card
    if (!t.dataset.fbk2) {
      t.dataset.fbk2 = "1";
      t.src = "/images/hero.jpg";
    }
    return;
  }
  t.dataset.fbk = "1";
  const bad = t.currentSrc || t.src || "";
  t.removeAttribute("srcset");
  t.removeAttribute("sizes");
  const good = bad.replace(/-480\.jpg$/i, ".jpg").split("?")[0];
  if (good) t.src = good + "?fbk=1";
};

const FAQS = [
  [
    "How do I place an order?",
    'Simply tap "Order Now" on any product, fill the form, and your order will open in WhatsApp. Send it to us and we will confirm everything with you right away!',
  ],
  [
    "How long does delivery take?",
    "Every gift is handmade to order, so please place your order at least 3 days before your delivery date. Delivery: Galle Rs. 400 · Out of Galle Rs. 500 — island-wide across Sri Lanka.",
  ],
  [
    "Can I customize my gift?",
    "Yes! Almost everything is customizable — your photos, colours, messages and more. Just mention it in the order form or on WhatsApp.",
  ],
  [
    "What payment methods do you accept?",
    "We accept bank transfer and cash on delivery (for selected areas). Payment details will be shared with you on WhatsApp when you order.",
  ],
  [
    "Do you deliver outside Kandy?",
    "Yes! We deliver island-wide across Sri Lanka. Delivery charges depend on your district — we will confirm when you order.",
  ],
];

const QUIZ = [
  {
    q: "Who is the gift for?",
    opts: [
      ["💑 Girlfriend / Boyfriend", "love"],
      ["👨‍👩‍👧 Family", "family"],
      ["🎉 Friend", "friend"],
      ["😊 Myself", "self"],
    ],
  },
  {
    q: "What's the occasion?",
    opts: [
      ["🎂 Birthday", "birthday"],
      ["💍 Anniversary", "anniversary"],
      ["❤️ Just because / Love", "love"],
      ["🎓 Congratulations", "congrats"],
    ],
  },
  {
    q: "What's your budget?",
    opts: [
      ["Under Rs. 1,500", "low"],
      ["Rs. 1,500 – 2,500", "mid"],
      ["Rs. 2,500+", "high"],
    ],
  },
];

export default function App() {
  const [route, setRoute] = useState(window.location.hash);
  useEffect(() => {
    const onHash = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  if (route.startsWith("#/admin"))
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center text-brand font-bold">
            Loading admin… 💐
          </div>
        }
      >
        <Admin />
      </Suspense>
    );
  return <Shop />;
}

// countdown in its own component so the page doesn't re-render every second
function CountdownTimer() {
  const [cd, setCd] = useState({ h: "--", m: "--", s: "--" });
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const cutoff = new Date(now);
      cutoff.setHours(12, 0, 0, 0);
      if (now > cutoff) cutoff.setDate(cutoff.getDate() + 1);
      const diff = Math.floor((cutoff - now) / 1000);
      setCd({
        h: String(Math.floor(diff / 3600)).padStart(2, "0"),
        m: String(Math.floor((diff % 3600) / 60)).padStart(2, "0"),
        s: String(diff % 60).padStart(2, "0"),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="px-[5%] py-6 bg-cream border-b border-gold2/50">
      <div className="max-w-5xl mx-auto flex flex-wrap justify-center items-center gap-4 text-center">
        <div className="font-bold text-ink text-[.98rem]">
          ⏰ Order within{" "}
          <span className="text-brand tabular-nums">
            {cd.h}:{cd.m}:{cd.s}
          </span>{" "}
          and we start making it <span className="text-brand">today!</span>
        </div>
        <div className="flex gap-2">
          <div className="bg-white border border-brand/15 rounded-xl px-3 py-1.5 text-center min-w-[60px] shadow-sm">
            <b className="text-brand text-lg font-serif block tabular-nums">
              {cd.h}
            </b>
            <span className="text-[.6rem] text-muted tracking-widest font-semibold">
              HOURS
            </span>
          </div>
          <div className="bg-white border border-brand/15 rounded-xl px-3 py-1.5 text-center min-w-[60px] shadow-sm">
            <b className="text-brand text-lg font-serif block tabular-nums">
              {cd.m}
            </b>
            <span className="text-[.6rem] text-muted tracking-widest font-semibold">
              MINS
            </span>
          </div>
          <div className="bg-white border border-brand/15 rounded-xl px-3 py-1.5 text-center min-w-[60px] shadow-sm">
            <b className="text-brand text-lg font-serif block tabular-nums">
              {cd.s}
            </b>
            <span className="text-[.6rem] text-muted tracking-widest font-semibold">
              SECS
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// product description: intro paragraphs, item rows and a Perfect For box
function ProductDesc({ text }) {
  const raw = String(text || "").trim();
  if (!raw) return null;
  const blocks = [];
  const pushPerfect = (s) => {
    const noteAt = s.indexOf(" (");
    if (noteAt > 0) {
      blocks.push({ type: "perfect", text: s.slice(0, noteAt).trim() });
      blocks.push({ type: "note", text: s.slice(noteAt + 1).trim() });
    } else blocks.push({ type: "perfect", text: s.trim() });
  };
  const pushPart = (part, forceItem) => {
    const pf = part.search(/perfect for:/i);
    if (pf > 0) {
      const before = part.slice(0, pf).trim();
      const beforeIsItem =
        forceItem ||
        (/^\p{Extended_Pictographic}/u.test(before) && before.length <= 90);
      if (before)
        blocks.push({ type: beforeIsItem ? "item" : "para", text: before });
      pushPerfect(part.slice(pf).trim());
      return;
    }
    if (forceItem) {
      blocks.push({ type: "item", text: part });
      return;
    }
    if (/^perfect for:/i.test(part)) {
      pushPerfect(part);
      return;
    }
    blocks.push({ type: "para", text: part });
  };
  raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((line) => {
      if (/^(\p{Extended_Pictographic}|[•\-*✓])/u.test(line)) {
        pushPart(line.replace(/^[•\-*✓]\s*/, ""), true);
        return;
      }
      const pfAt = line.search(/perfect for:/i);
      const parts = line
        .split(/(?=\p{Extended_Pictographic})/u)
        .map((s) => s.trim())
        .filter(Boolean);
      const emojiSegs = parts.filter((p) =>
        /^\p{Extended_Pictographic}/u.test(p),
      );
      if (emojiSegs.length >= 2) {
        parts.forEach((p) =>
          pushPart(p, /^\p{Extended_Pictographic}/u.test(p) && p.length <= 90),
        );
      } else if (pfAt === 0) {
        pushPerfect(line);
      } else if (pfAt > 0) {
        const before = line.slice(0, pfAt).trim();
        pushPart(
          before,
          /^\p{Extended_Pictographic}/u.test(before) && before.length <= 90,
        );
        pushPerfect(line.slice(pfAt).trim());
      } else {
        blocks.push({ type: "para", text: line });
      }
    });

  return (
    <div className="mt-5 space-y-3">
      {blocks.map((b, i) => {
        if (b.type === "item")
          return (
            <div
              key={i}
              className="flex gap-2.5 items-start bg-white border border-blush2/80 rounded-2xl px-3.5 py-2.5 shadow-[0_4px_14px_rgba(233,30,99,.05)]"
            >
              <span
                className="w-5 h-5 mt-0.5 shrink-0 rounded-full bg-brand text-white text-[.65rem] font-extrabold flex items-center justify-center"
                aria-hidden="true"
              >
                ✓
              </span>
              <span className="text-[#5f4654] text-[.95rem] leading-relaxed">
                {b.text}
              </span>
            </div>
          );
        if (b.type === "perfect") {
          const cut = b.text.indexOf(":");
          return (
            <div
              key={i}
              className="bg-blush border border-blush2 rounded-2xl px-4 py-3"
            >
              <b className="text-brand">
                {cut > 0 ? b.text.slice(0, cut + 1) : "Perfect For:"}
              </b>{" "}
              <span className="text-[#5f4654] leading-relaxed">
                {cut > 0 ? b.text.slice(cut + 1).trim() : b.text}
              </span>
            </div>
          );
        }
        if (b.type === "note")
          return (
            <p key={i} className="text-xs text-muted italic leading-relaxed">
              {b.text}
            </p>
          );
        return (
          <p key={i} className="text-[#5f4654] leading-relaxed">
            {b.text}
          </p>
        );
      })}
    </div>
  );
}

const SHOP_PAGE_SIZE = 8; // shop grid — show 8 cards per page
const DELIVERY_FEES = { galle: 400, out: 500 }; // delivery fee by area (Rs.)
const deliveryFeeLabel = (area) =>
  area === "galle" ? "Galle" : "Out of Galle";

function Shop() {
  const [products, setProducts] = useState(() => []);
  const [productsLoading, setProductsLoading] = useState(true); // until first Supabase load settles
  const [categories, setCategories] = useState(() => CATEGORIES);
  const [reviews, setReviews] = useState([]); // from db only
  const [reviewSpot, setReviewSpot] = useState(0); // active customer feedback spotlight
  const [lightbox, setLightbox] = useState(null);
  const [detail, setDetail] = useState(null); // selected product for detail view
  const detailRef = useRef(null); // detail scroll box
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeCat, setActiveCat] = useState("all");
  const [search, setSearch] = useState("");
  const [shopPage, setShopPage] = useState(1); // pagination — 8 cards per page
  const [pageDir, setPageDir] = useState("next"); // slide direction on page change
  const shopGridRef = useRef(null); // scroll target after page change
  const [orderProduct, setOrderProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    date: "",
    addr: "",
    msg: "",
  });
  const [deliveryArea, setDeliveryArea] = useState("galle"); // delivery fee area (galle | out)
  const [showErr, setShowErr] = useState(false);
  const [dateErr, setDateErr] = useState(false); // date too early flag
  const [openFaq, setOpenFaq] = useState(0);
  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState([]);
  const [heroSpot, setHeroSpot] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const blob1Ref = useRef(null);
  const blob2Ref = useRef(null);
  const parallaxRaf = useRef(0);

  // load shop data from Supabase — only what's in the database is shown
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [pRes, cRes, rRes] = await Promise.all([
        supabase
          .from("products")
          .select("id,name,category,price,desc,image,best,active,sort_order")
          .order("sort_order", { ascending: true }),
        supabase
          .from("categories")
          .select("id,name,ico,image,onwards_price,sort_order")
          .order("sort_order", { ascending: true }),
        supabase
          .from("reviews")
          .select("id,name,product,rating,text,image,active,sort_order")
          .order("sort_order", { ascending: true }),
      ]);
      if (cancelled) return;
      if (!pRes.error && Array.isArray(pRes.data))
        setProducts(pRes.data.filter((p) => p.active !== false)); // even if empty — deletions stay deleted
      if (!cRes.error && Array.isArray(cRes.data) && cRes.data.length)
        setCategories(
          cRes.data.map((c, i) => ({
            ...c,
            grad: c.grad || GRADS[i % GRADS.length],
            onwardsPrice: c.onwards_price ?? null,
          })),
        );
      if (!rRes.error && Array.isArray(rRes.data))
        setReviews(rRes.data.filter((r) => r.active !== false));
      setProductsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // spotlight cycle
  useEffect(() => {
    if (heroPaused) return;
    const id = setTimeout(
      () => setHeroSpot((s) => (s + 1) % HERO_SPOTLIGHT.length),
      HERO_SPOT_MS,
    );
    return () => clearTimeout(id);
  }, [heroPaused, heroSpot]);

  // reveal animations + counters
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.08 },
    );
    document
      .querySelectorAll(".reveal, .reveal-left, .reveal-right")
      .forEach((el) => io.observe(el));

    const cio = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target,
            target = parseFloat(el.dataset.target);
          const start = performance.now(),
            dur = 1500;
          const step = (t) => {
            const p = Math.min((t - start) / dur, 1),
              ease = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(target * ease);
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          cio.unobserve(el);
        }),
      { threshold: 0.4 },
    );
    document.querySelectorAll(".counter").forEach((el) => cio.observe(el));

    const cleanups = [];
    if (window.matchMedia("(pointer:fine)").matches) {
      document.querySelectorAll(".tilt").forEach((el) => {
        let raf = 0;
        const move = (e) => {
          if (raf) return;
          const cx = e.clientX,
            cy = e.clientY;
          raf = requestAnimationFrame(() => {
            raf = 0;
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) return;
            const x = (cx - r.left) / r.width - 0.5;
            const y = (cy - r.top) / r.height - 0.5;
            el.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 7}deg) translateY(-3px)`;
            el.style.setProperty("--mx", `${((cx - r.left) / r.width) * 100}%`);
            el.style.setProperty("--my", `${((cy - r.top) / r.height) * 100}%`);
          });
        };
        const leave = () => {
          if (raf) cancelAnimationFrame(raf);
          raf = 0;
          el.style.transform = "";
        };
        el.addEventListener("mousemove", move, { passive: true });
        el.addEventListener("mouseleave", leave);
        cleanups.push(() => {
          el.removeEventListener("mousemove", move);
          el.removeEventListener("mouseleave", leave);
        });
      });
    }
    // pause hero animations when off screen
    const heroEl = document.getElementById("home");
    let heroIo = null;
    if (heroEl) {
      heroIo = new IntersectionObserver(
        ([entry]) => {
          heroEl.classList.toggle("is-offscreen", !entry.isIntersecting);
        },
        { threshold: 0.02 },
      );
      heroIo.observe(heroEl);
    }
    return () => {
      io.disconnect();
      cio.disconnect();
      if (heroIo) heroIo.disconnect();
      cleanups.forEach((f) => f());
    };
  }, []);

  /* esc closes modal / menu */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOrderProduct(null);
        setDetail(null);
        setMenuOpen(false);
        setLightbox(null);
        document.body.style.overflow = "";
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const visibleProducts = useMemo(
    () =>
      products.filter((p) => {
        const okCat = activeCat === "all" || p.category === activeCat;
        const q = search.trim().toLowerCase();
        const okSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.desc || "").toLowerCase().includes(q);
        return okCat && okSearch;
      }),
    [products, activeCat, search],
  );

  // shop pagination — 8 per page, back to page 1 on filter/search change
  useEffect(() => {
    setShopPage(1);
  }, [activeCat, search]);
  const totalShopPages = Math.max(
    1,
    Math.ceil(visibleProducts.length / SHOP_PAGE_SIZE),
  );
  const currentShopPage = Math.min(shopPage, totalShopPages);
  const pagedProducts = visibleProducts.slice(
    (currentShopPage - 1) * SHOP_PAGE_SIZE,
    currentShopPage * SHOP_PAGE_SIZE,
  );
  const showingFrom = visibleProducts.length
    ? (currentShopPage - 1) * SHOP_PAGE_SIZE + 1
    : 0;
  const showingTo = Math.min(
    currentShopPage * SHOP_PAGE_SIZE,
    visibleProducts.length,
  );
  const shopPageNumbers = (() => {
    if (totalShopPages <= 7)
      return Array.from({ length: totalShopPages }, (_, i) => i + 1);
    const nums = [
      ...new Set(
        [
          1,
          totalShopPages,
          currentShopPage - 1,
          currentShopPage,
          currentShopPage + 1,
        ].filter((n) => n >= 1 && n <= totalShopPages),
      ),
    ].sort((a, b) => a - b);
    const out = [];
    nums.forEach((n, i) => {
      if (i && n - nums[i - 1] > 1) out.push("…");
      out.push(n);
    });
    return out;
  })();
  function goToShopPage(n) {
    const target = Math.max(1, Math.min(totalShopPages, n));
    if (target === currentShopPage) return;
    setPageDir(target > currentShopPage ? "next" : "prev");
    setShopPage(target);
    setTimeout(
      () =>
        shopGridRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        }),
      60,
    );
  }

  const catById = (id) =>
    categories.find((c) => c.id === id) || categoryById(id);

  function filterCat(cat, scroll = true) {
    setActiveCat(cat);
    if (scroll)
      document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  }

  function heroParallax(e) {
    if (parallaxRaf.current) return; // one frame at a time
    const cx = e.clientX,
      cy = e.clientY,
      current = e.currentTarget;
    parallaxRaf.current = requestAnimationFrame(() => {
      parallaxRaf.current = 0;
      if (!current.isConnected) return;
      const r = current.getBoundingClientRect();
      const x = (cx - r.left) / r.width - 0.5;
      const y = (cy - r.top) / r.height - 0.5;
      if (blob1Ref.current)
        blob1Ref.current.style.translate = `${x * -30}px ${y * -22}px`;
      if (blob2Ref.current)
        blob2Ref.current.style.translate = `${x * 26}px ${y * 18}px`;
    });
  }

  /* quiz */
  function recommend() {
    const [who, occ, budget] = quizAnswers;
    const byName = (frag, fallbackCat) =>
      products.find((p) => p.name.toLowerCase().includes(frag)) ||
      products.find((p) => p.category === fallbackCat) ||
      products[0];
    if (occ === "birthday") return byName("birthday hamper", "hamper");
    if (occ === "anniversary") return byName("photo bouquet", "photo");
    if (who === "love" || occ === "love")
      return byName("rose bouquet", "bouquet");
    if (budget === "low")
      return [...products].sort((a, b) => a.price - b.price)[0] || products[0];
    if (budget === "high") return byName("gift hamper", "hamper");
    return byName("chocolate", "chocolate") || products[0];
  }
  function quizAnswer(a) {
    setQuizAnswers((prev) => [...prev, a]);
    setQuizStep((s) => s + 1);
  }

  // orders need min. 3 days
  const minDeliveryDate = new Date();
  minDeliveryDate.setDate(minDeliveryDate.getDate() + 3);
  const pad2 = (n) => String(n).padStart(2, "0");
  const minDeliveryISO = `${minDeliveryDate.getFullYear()}-${pad2(minDeliveryDate.getMonth() + 1)}-${pad2(minDeliveryDate.getDate())}`;
  const minDeliveryLabel = minDeliveryDate.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const prettyDate = (iso) => {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const deliveryFee = DELIVERY_FEES[deliveryArea] ?? DELIVERY_FEES.galle;
  const orderGrandTotal = orderProduct
    ? orderProduct.price * qty + deliveryFee
    : deliveryFee;

  /* order */
  function openOrder(p) {
    setDeliveryArea("galle");
    setOrderProduct(p);
    setQty(1);
    setShowErr(false);
    setDateErr(false);
    document.body.style.overflow = "hidden";
  }
  function closeOrder() {
    setOrderProduct(null);
    document.body.style.overflow = "";
  }

  /* single product view */
  function openDetail(p) {
    setDetail(p);
    document.body.style.overflow = "hidden";
  }
  function closeDetail() {
    setDetail(null);
    document.body.style.overflow = "";
  }
  function switchDetail(p) {
    setDetail(p);
    detailRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }
  function orderFromDetail(p) {
    setDetail(null);
    openOrder(p);
  }
  async function shareProduct(p) {
    const text =
      p.name +
      " — " +
      formatPrice(p.price) +
      " onwards | FR Creative Design ❤️";
    const url = window.location.href.split("#")[0];
    if (navigator.share) {
      try {
        await navigator.share({ title: p.name, text, url });
      } catch {
        /* user cancelled */
      }
      return;
    }
    window.open(
      "https://api.whatsapp.com/send/?text=" +
        encodeURIComponent(text + " " + url),
      "_blank",
    );
  }
  function sendOrder() {
    if (!form.name.trim() || !form.phone.trim()) {
      setShowErr(true);
      return;
    }
    if (form.date && form.date < minDeliveryISO) {
      setDateErr(true);
      return;
    }
    setShowErr(false);
    setDateErr(false);
    const p = orderProduct;
    const clean = (v) =>
      String(v || "")
        .replace(/[*_~`]/g, "")
        .trim();
    const msg = `🛍️ *New Order — FR Creative Design*
━━━━━━━━━━━━━━━━━━━━━━

👤 *Name:* ${clean(form.name)}
📞 *Phone:* ${clean(form.phone)}

━━━━━━━━━━━━━━━━━━━━━━
🎁 *Product:* ${clean(p.name)}
💰 *Price:* ${formatPrice(p.price)} onwards
🔢 *Quantity:* ${qty}
🚚 *Delivery Area:* ${deliveryFeeLabel(deliveryArea)} — Rs. ${deliveryFee.toLocaleString()}
🧾 *Estimated Total:* ${formatPrice(p.price * qty + deliveryFee)} onwards
━━━━━━━━━━━━━━━━━━━━━━

📅 *Delivery Date:* ${form.date ? prettyDate(form.date) : "To be confirmed (minimum 3 days)"}
📍 *Delivery Address:* ${clean(form.addr) || "-"}
💌 *Custom Note:* ${clean(form.msg) || "-"}

━━━━━━━━━━━━━━━━━━━━━━
💳 Please make the advance payment & send the transfer screenshot / deposit slip to confirm your order 🙏
⏰ Handmade to order — minimum 3 days needed.
Please confirm my order. Thank you! ❤️`;
    window.open(waLink(msg), "_blank");
  }

  const navLinks = [
    ["Home", "#home"],
    ["Categories", "#categories"],
    ["Shop", "#shop"],
    ["How to Order", "#how"],
    ["Reviews", "#reviews"],
    ["FAQ", "#faq"],
  ];
  const rec = quizStep >= QUIZ.length ? recommend() : null;
  const related = detail
    ? products
        .filter((x) => x.category === detail.category && x.id !== detail.id)
        .slice(0, 4)
    : [];
  const activeReviewIdx = reviews.length
    ? Math.min(reviewSpot, reviews.length - 1)
    : 0;
  const spotReview = reviews[activeReviewIdx] || null;
  const spotRating = Math.min(
    5,
    Math.max(0, Number(spotReview && spotReview.rating) || 5),
  );
  const goReview = (dir) => {
    if (reviews.length > 1)
      setReviewSpot((activeReviewIdx + dir + reviews.length) % reviews.length);
  };

  return (
    <div className="bg-[#fff9fb] text-ink font-sans overflow-x-hidden antialiased pb-[78px] md:pb-0">
      {/* nav */}
      <nav className="fixed top-0 left-0 right-0 z-[100] bg-white/85 backdrop-blur-xl border-b border-brand/10 shadow-[0_8px_30px_rgba(233,30,99,.08)]">
        <div className="px-[5%] py-3 flex justify-between items-center max-w-7xl mx-auto">
          <a
            href="#home"
            className="flex items-center gap-2.5 sm:gap-3 min-w-0"
          >
            <span className="brand-logo-3d">
              <img src="/images/brand-logo.jpg" alt="FR Creative Design logo" />
            </span>
            <span className="hidden min-[480px]:block font-serif text-[1.3rem] sm:text-[1.55rem] font-bold text-ink leading-none whitespace-nowrap">
              FR <span className="text-brand">Creative</span> Design
              <small className="block text-[.62rem] tracking-[3.5px] text-muted font-sans font-semibold mt-1">
                HANDMADE WITH LOVE
              </small>
            </span>
            <span className="min-[480px]:hidden block truncate font-serif text-[1.05rem] font-bold text-ink leading-tight">
              FR <span className="text-brand">Creative</span> Design
            </span>
          </a>
          <div className="flex gap-7 font-semibold text-sm items-center">
            {navLinks.map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="hidden lg:inline hover:text-brand transition-colors"
              >
                {label}
              </a>
            ))}
            <a
              className="bg-wa text-white px-3.5 sm:px-5 py-2.5 min-h-[44px] inline-flex items-center gap-1.5 rounded-full shadow-[0_6px_18px_rgba(37,211,102,.4)] hover:scale-105 transition-transform animate-pulse-ring font-bold shrink-0"
              href={waLink(
                "Hi FR Creative Design! I want to order something ❤️",
              )}
              target="_blank"
              rel="noopener"
            >
              <span aria-hidden="true">💬</span>
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
              className="lg:hidden w-11 h-11 shrink-0 rounded-full border-2 border-blush2 bg-white text-brand text-xl flex items-center justify-center hover:border-brand transition-colors"
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="lg:hidden border-t border-blush2 bg-white/95 backdrop-blur px-[5%] py-4">
            <div className="flex flex-col gap-1 font-semibold text-[.95rem]">
              {[
                ["🏠 Home", "#home"],
                ["💝 Categories", "#categories"],
                ["🛍️ Shop", "#shop"],
                ["📲 How to Order", "#how"],
                ["⭐ Reviews", "#reviews"],
                ["❓ FAQ", "#faq"],
                ["💌 Contact", "#contact"],
              ].map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className="py-2.5 px-3 rounded-xl hover:bg-blush hover:text-brand transition-colors"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* hero */}
      <header
        id="home"
        onMouseMove={heroParallax}
        className="relative overflow-hidden pt-24 sm:pt-36 pb-20 sm:pb-24 px-[5%] bg-[linear-gradient(135deg,#fff0f3_0%,#ffe0e9_42%,#fff8e7_100%)]"
      >
        <Suspense fallback={null}>
          <WebGLHero />
        </Suspense>
        <div
          ref={blob1Ref}
          className="absolute w-[420px] h-[420px] rounded-full -top-28 -left-24 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(255,92,138,.20) 0%, rgba(255,92,138,0) 68%)",
          }}
        />
        <div
          ref={blob2Ref}
          className="absolute w-[380px] h-[380px] rounded-full bottom-0 right-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(236,210,122,.35) 0%, rgba(236,210,122,0) 68%)",
          }}
        />

        <div className="relative z-10 grid lg:grid-cols-2 gap-14 items-center max-w-7xl mx-auto">
          <div className="relative text-center lg:text-left">
            <div className="flex justify-center mb-5 animate-fade-up lg:hidden">
              <span className="hero-logo-3d">
                <img
                  src="/images/brand-logo.jpg"
                  alt="FR Creative Design logo"
                />
              </span>
            </div>
            <div className="inline-block bg-white text-brand px-5 py-2 rounded-full font-bold text-xs tracking-wide shadow-[0_6px_20px_rgba(233,30,99,.18)] mb-6 animate-fade-up">
              ✨ Handmade Gifts • Made with Love in Sri Lanka
            </div>
            <h1
              className="font-serif text-[2.35rem] sm:text-[clamp(2.8rem,6vw,4.2rem)] leading-[1.12] text-ink mb-5 animate-fade-up"
              style={{ animationDelay: ".12s" }}
            >
              Beautiful Gifts for
              <br />
              <em className="grad-text italic">Your Loved Ones</em> 💐
            </h1>
            <p
              className="text-[#6d5561] text-lg leading-relaxed max-w-[540px] mx-auto lg:mx-0 mb-8 animate-fade-up"
              style={{ animationDelay: ".25s" }}
            >
              Bouquets, photo frames, mug prints, gift hampers &amp; more —
              every item is handmade with love and customized just for you.
              Order in 1 minute via WhatsApp!
            </p>
            <p
              className="font-serif italic text-brand/80 text-base -mt-4 mb-8 animate-fade-up"
              style={{ animationDelay: ".32s" }}
            >
              “Crafted with care, made to treasure.”
            </p>
            <div
              className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center lg:justify-start animate-fade-up"
              style={{ animationDelay: ".38s" }}
            >
              <a
                className="bg-wa text-white font-bold w-full sm:w-auto text-center px-8 py-4 rounded-full shadow-[0_12px_28px_rgba(37,211,102,.4)] hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(37,211,102,.5)] transition-all"
                href={waLink("Hi! I want to place an order ❤️")}
                target="_blank"
                rel="noopener"
              >
                💬 Order on WhatsApp
              </a>
              <a
                className="bg-gradient-to-r from-brand to-brand2 text-white font-bold w-full sm:w-auto text-center px-8 py-4 rounded-full shadow-[0_12px_28px_rgba(233,30,99,.35)] hover:-translate-y-1 transition-all"
                href="#shop"
              >
                Browse Products ↓
              </a>
            </div>
            <div
              className="flex flex-wrap items-center gap-4 justify-center lg:justify-start mt-8 animate-fade-up"
              style={{ animationDelay: ".48s" }}
            >
              <div className="flex -space-x-3">
                <span className="w-10 h-10 rounded-full border-[3px] border-white bg-gradient-to-br from-brand2 to-gold text-white text-xs font-extrabold flex items-center justify-center shadow">
                  N
                </span>
                <span className="w-10 h-10 rounded-full border-[3px] border-white bg-gradient-to-br from-gold to-brand text-white text-xs font-extrabold flex items-center justify-center shadow">
                  S
                </span>
                <span className="w-10 h-10 rounded-full border-[3px] border-white bg-gradient-to-br from-brand to-gold2 text-white text-xs font-extrabold flex items-center justify-center shadow">
                  A
                </span>
                <span className="w-10 h-10 rounded-full border-[3px] border-white bg-white text-brand text-xs font-extrabold flex items-center justify-center shadow">
                  500+
                </span>
              </div>
              <div className="text-left">
                <div className="text-gold text-sm tracking-wide">
                  ★★★★★ <b className="text-ink">4.9</b>
                </div>
                <div className="text-xs text-muted font-medium">
                  loved by 500+ happy customers
                </div>
              </div>
            </div>
            <div
              className="flex gap-6 sm:gap-10 mt-10 flex-wrap justify-center lg:justify-start animate-fade-up"
              style={{ animationDelay: ".58s" }}
            >
              <div>
                <b className="font-serif text-[1.65rem] text-brand block">
                  <span className="counter" data-target="500">
                    0
                  </span>
                  +
                </b>
                <span className="text-xs text-muted font-medium">
                  Happy Customers
                </span>
              </div>
              <div>
                <b className="font-serif text-[1.65rem] text-brand block">
                  <span className="counter" data-target="8">
                    0
                  </span>
                  +
                </b>
                <span className="text-xs text-muted font-medium">
                  Gift Categories
                </span>
              </div>
              <div>
                <b className="font-serif text-[1.65rem] text-brand block">
                  <span className="counter" data-target="100">
                    0
                  </span>
                  %
                </b>
                <span className="text-xs text-muted font-medium">Handmade</span>
              </div>
              <div>
                <b className="font-serif text-[1.65rem] text-brand block">
                  Island-wide
                </b>
                <span className="text-xs text-muted font-medium">Delivery</span>
              </div>
            </div>
          </div>

          <div className="relative reveal-right max-w-[480px] w-full mx-auto lg:mx-0 lg:justify-self-end">
            <div
              className="hero-sway relative"
              onMouseEnter={() => setHeroPaused(true)}
              onMouseLeave={() => setHeroPaused(false)}
              onFocusCapture={() => setHeroPaused(true)}
              onBlurCapture={() => setHeroPaused(false)}
            >
              <div
                className="absolute -top-6 -right-2 w-44 h-44 sm:w-52 sm:h-52 rounded-full border-2 border-dashed border-brand/20 pointer-events-none hidden sm:block"
                aria-hidden="true"
              >
                <span className="absolute top-2 left-1/2 w-3 h-3 -translate-x-1/2 rounded-full bg-gold2 shadow" />
                <span className="absolute bottom-4 right-3 w-2.5 h-2.5 rounded-full bg-brand2 shadow" />
              </div>
              <div className="hero-ground-shadow" aria-hidden="true" />
              <div
                className={
                  "hero-glow absolute -inset-2 arch bg-gradient-to-br from-brand2/35 via-white to-gold2/45 rotate-1" +
                  (heroSpot === 0 ? " hero-glow-strong" : "")
                }
              />
              <div className="relative arch overflow-hidden border-[6px] border-white shadow-[0_24px_55px_rgba(233,30,99,.22)]">
                <img
                  src="/images/hero.jpg"
                  srcSet={srcSetFor("/images/hero.jpg")}
                  sizes="(max-width:768px) 92vw, 640px"
                  onError={imgFallback}
                  alt="Handmade rose bouquet with love"
                  className="w-full h-[360px] sm:h-[520px] max-h-[68vh] object-cover hero-img-zoom"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand/25 via-transparent to-transparent" />
              </div>
              <span className="hero-sparkle w-2 h-2 bg-brand2 left-[5%] top-[18%]" />
              <span
                className="hero-sparkle w-1.5 h-1.5 bg-gold2 right-[7%] top-[30%]"
                style={{ animationDelay: "1.4s" }}
              />
              <span
                className="hero-sparkle w-2 h-2 bg-brand2 right-[16%] bottom-[30%]"
                style={{ animationDelay: "2.6s" }}
              />
              <span
                className="hero-sparkle w-1.5 h-1.5 bg-white left-[42%] top-[8%]"
                style={{ animationDelay: ".7s" }}
              />
              {HERO_SPOTLIGHT.slice(1).map((item, idx) => {
                const isLive = heroSpot === idx + 1;
                const liveProduct = products.find(
                  (p) => p.category === item.cat,
                );
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => filterCat(item.cat, true)}
                    aria-label={`Shop ${item.label}`}
                    className={`${item.float} ${item.pos} hero-live-card z-20 block bg-white/95 rounded-2xl p-1.5 text-left cursor-pointer${isLive ? " is-live" : ""}`}
                  >
                    <span className="relative block overflow-hidden rounded-xl">
                      <img
                        src={(liveProduct && liveProduct.image) || item.img}
                        srcSet={srcSetFor(
                          (liveProduct && liveProduct.image) || item.img,
                        )}
                        sizes="96px"
                        onError={imgFallback}
                        alt={item.label}
                        loading="lazy"
                        decoding="async"
                        className="hero-card-img w-20 h-16 sm:w-24 sm:h-20 object-cover"
                        style={{ animationDelay: `${idx * 1.3}s` }}
                      />
                      {isLive && (
                        <span key={heroSpot} className="hero-live-badge">
                          <span className="hero-live-dot" />
                          LIVE
                        </span>
                      )}
                    </span>
                    <span className="block text-[10px] sm:text-[11px] font-extrabold text-ink px-1 pt-1">
                      {item.emoji} {item.label}
                    </span>
                    <span className="block text-[9px] sm:text-[10px] font-semibold text-muted px-1 pb-0.5">
                      {isLive ? "Tap to shop →" : item.sub}
                    </span>
                    {isLive && !heroPaused && (
                      <span key={`bar-${heroSpot}`} className="hero-progress">
                        <span />
                      </span>
                    )}
                  </button>
                );
              })}
              <div
                className={
                  "hero-best-pill absolute top-3 left-3 sm:top-5 sm:left-5 z-20 flex items-center gap-2 bg-white/95 rounded-full pl-1.5 pr-4 py-1.5 shadow-[0_10px_26px_rgba(233,30,99,.18)]" +
                  (heroSpot === 0 ? " is-live" : "")
                }
              >
                <span
                  className="w-8 h-8 rounded-full bg-blush flex items-center justify-center text-base shrink-0"
                  aria-hidden="true"
                >
                  💐
                </span>
                <span className="leading-tight text-left">
                  <b className="block text-[11px] sm:text-xs font-extrabold text-ink">
                    Best Seller
                  </b>
                  <small className="block text-[9px] sm:text-[10px] font-semibold text-muted">
                    Rose Bouquet
                  </small>
                </span>
              </div>
              <div
                className="absolute -bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-1 z-20"
                role="tablist"
                aria-label="Hero highlights"
              >
                {HERO_SPOTLIGHT.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={heroSpot === i}
                    aria-label={`Highlight ${item.label}`}
                    onClick={() => setHeroSpot(i)}
                    className="h-7 w-7 flex items-center justify-center cursor-pointer bg-transparent border-none"
                    style={{ padding: 0 }}
                  >
                    <span
                      className={
                        "block h-2.5 rounded-full transition-all duration-500 " +
                        (heroSpot === i
                          ? "w-8 bg-gradient-to-r from-brand to-brand2 shadow-[0_4px_12px_rgba(233,30,99,.45)]"
                          : "w-2.5 bg-brand/25 hover:bg-brand/60")
                      }
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* marquee */}
      <div className="marquee-wrap overflow-hidden bg-gradient-to-r from-brand via-brand2 to-brand py-3.5 shadow-[0_10px_30px_rgba(233,30,99,.25)]">
        <div className="marquee-track flex w-max animate-marquee whitespace-nowrap font-serif font-bold text-white text-lg">
          <span className="px-4">{MARQUEE_ITEMS}&nbsp;</span>
          <span className="px-4">{MARQUEE_ITEMS}&nbsp;</span>
        </div>
      </div>

      {/* countdown bar */}
      <CountdownTimer />

      <BentoShowcase
        products={products}
        categories={categories}
        onPick={filterCat}
      />

      {/* categories */}
      <section id="categories" className="px-[5%] py-24">
        <div className="text-center mb-12 reveal">
          <h2 className="font-serif text-4xl text-ink mb-3">
            What We Make <span className="grad-text">💝</span>
          </h2>
          <p className="text-muted">Tap a category to see products</p>
          <div className="w-[70px] h-1 bg-gradient-to-r from-brand to-gold rounded-full mx-auto mt-4" />
        </div>
        <div className="flex flex-wrap justify-center gap-5 max-w-5xl mx-auto">
          {categories.map((c, i) => (
            <div
              key={c.id}
              onClick={() => filterCat(c.id, true)}
              className="cat-tile group w-[calc(50%-0.625rem)] md:w-[calc(25%-0.9375rem)] shrink-0 rounded-[1.6rem] p-5 sm:p-7 text-center cursor-pointer border-2 border-transparent hover:border-brand/40 shadow-[0_10px_30px_rgba(233,30,99,.08)] hover:shadow-[0_18px_42px_rgba(233,30,99,.18)] hover:-translate-y-1.5 transition-all animate-pop"
              style={{
                background: c.grad,
                transitionDelay: `${(i % 4) * 0.07}s`,
              }}
            >
              <div className="cat-ico text-4xl sm:text-5xl mb-3 inline-block">
                {c.ico}
              </div>
              <b className="block text-ink">{c.name}</b>
              <span className="text-xs text-muted font-medium">
                {products.filter((p) => p.category === c.id).length} items
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* occasions */}
      <section className="px-[5%] pb-24 pt-2">
        <div className="text-center mb-12 reveal">
          <h2 className="font-serif text-4xl text-ink mb-3">
            Shop by <em className="grad-text italic">Occasion</em> 🎉
          </h2>
          <p className="text-muted">Perfect gift for every special moment</p>
          <div className="w-[70px] h-1 bg-gradient-to-r from-brand to-gold rounded-full mx-auto mt-4" />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {[
            [
              "/images/birthday.jpg",
              "Birthday gifts",
              "🎂 Birthday",
              "Surprise them big →",
              "hamper",
            ],
            [
              "/images/anniversary.jpg",
              "Anniversary gifts",
              "💑 Anniversary",
              "Memories made special →",
              "photo",
            ],
            [
              "/images/love.jpg",
              "Love gifts",
              "❤️ Love & Romance",
              "Say it with flowers →",
              "bouquet",
            ],
            [
              "/images/celebration.jpg",
              "Celebration gifts",
              "🎁 Celebration",
              "Just because →",
              "chocolate",
            ],
          ].map(([src, alt, title, sub, cat], i) => (
            <div
              key={title}
              onClick={() => filterCat(cat, true)}
              className="tilt shine relative rounded-[1.7rem] overflow-hidden cursor-pointer h-[290px] shadow-[0_16px_40px_rgba(233,30,99,.15)] hover:shadow-[0_24px_55px_rgba(233,30,99,.28)] transition-shadow reveal"
              style={{ transitionDelay: `${i * 0.08}s` }}
            >
              <img
                src={src}
                srcSet={srcSetFor(src)}
                sizes="(max-width:640px) 92vw, 300px"
                onError={imgFallback}
                alt={alt}
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#4a0a24]/75 via-transparent to-transparent flex flex-col justify-end p-6">
                <b className="font-serif text-xl text-white">{title}</b>
                <span className="text-blush2 text-sm font-semibold">{sub}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* gift finder quiz */}
      <section id="finder" className="px-[5%] pb-24">
        <div className="text-center mb-12 reveal">
          <h2 className="font-serif text-4xl text-ink mb-3">
            Gift Finder <em className="grad-text italic">Quiz</em> 🎁
          </h2>
          <p className="text-muted">
            Answer 3 quick questions — we will find the perfect gift for you!
          </p>
          <div className="w-[70px] h-1 bg-gradient-to-r from-brand to-gold rounded-full mx-auto mt-4" />
        </div>
        <div className="grad-border max-w-2xl mx-auto p-8 sm:p-10 text-center reveal shadow-[0_24px_60px_rgba(233,30,99,.12)]">
          {quizStep < QUIZ.length ? (
            <div key={quizStep}>
              <div className="text-brand text-xs tracking-[3px] font-extrabold mb-3">
                QUESTION {quizStep + 1} OF {QUIZ.length}
              </div>
              <div className="w-full max-w-xs mx-auto h-1.5 bg-blush rounded-full mb-7 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-brand to-gold rounded-full transition-all duration-700"
                  style={{ width: `${((quizStep + 1) / QUIZ.length) * 100}%` }}
                />
              </div>
              <div className="text-xl text-ink font-bold mb-6 animate-pop">
                {QUIZ[quizStep].q}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {QUIZ[quizStep].opts.map(([label, val]) => (
                  <button
                    key={val + label}
                    type="button"
                    onClick={() => quizAnswer(val)}
                    className="bg-[#fff9fb] border-2 border-blush2 text-ink px-3 py-4 rounded-2xl font-semibold cursor-pointer transition-all duration-300 hover:border-brand hover:bg-blush hover:-translate-y-1 hover:shadow-[0_12px_25px_rgba(233,30,99,.18)] min-h-[56px] text-[.92rem]"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ) : rec ? (
            <div className="animate-pop">
              <img
                src={rec.image}
                srcSet={srcSetFor(rec.image)}
                sizes="(max-width:640px) 92vw, 520px"
                onError={imgFallback}
                alt={rec.name}
                className="w-full h-60 object-cover rounded-2xl mb-5 border border-brand/10"
              />
              <h3 className="font-serif text-2xl text-brand mb-2">
                🎁 Perfect for you: {rec.name}
              </h3>
              <p className="text-muted leading-relaxed mb-6">
                {rec.desc}
                <br />
                <b className="text-brand">{formatPrice(rec.price)}</b>
              </p>
              <button
                type="button"
                onClick={() => openOrder(rec)}
                className="bg-wa text-white font-bold px-8 py-3.5 rounded-full shadow-[0_10px_28px_rgba(37,211,102,.4)] hover:-translate-y-1 transition-all"
              >
                💬 Order This on WhatsApp
              </button>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setQuizStep(0);
                    setQuizAnswers([]);
                  }}
                  className="bg-transparent border-none text-muted cursor-pointer mt-4 text-sm underline hover:text-brand transition-colors"
                >
                  ↺ Try again
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* shop */}
      <section
        id="shop"
        className="px-[5%] py-24 bg-white border-y border-blush2/70"
      >
        <div className="text-center mb-10 reveal">
          <h2 className="font-serif text-4xl text-ink mb-3">
            Our Products <span className="grad-text">🛍️</span>
          </h2>
          <p className="text-muted">
            Choose your favourite &amp; order directly on WhatsApp
          </p>
          <div className="w-[70px] h-1 bg-gradient-to-r from-brand to-gold rounded-full mx-auto mt-4" />
        </div>
        <div className="flex gap-2.5 justify-start sm:justify-center flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar px-1 py-1 mb-4 max-w-6xl mx-auto">
          {[
            { id: "all", name: "✨ All" },
            ...categories.map((c) => ({
              id: c.id,
              name: `${c.ico} ${c.name}`,
            })),
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => filterCat(c.id, false)}
              className={
                "shrink-0 px-5 py-2.5 rounded-full border-2 font-semibold cursor-pointer transition-all duration-300 text-sm whitespace-nowrap hover:border-brand2 hover:-translate-y-0.5 min-h-[44px] " +
                (activeCat === c.id
                  ? "bg-gradient-to-r from-brand to-brand2 text-white border-transparent shadow-[0_10px_24px_rgba(233,30,99,.35)] scale-105"
                  : "border-blush2 bg-white text-ink")
              }
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="max-w-md mx-auto mb-3 px-1">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔍 Search gifts... (e.g. rose, mug)"
            className="field text-center"
            aria-label="Search gifts"
          />
        </div>
        <p className="text-center text-sm text-muted mb-8 font-medium">
          Showing {showingFrom}–{showingTo} of {visibleProducts.length} handmade
          gift{visibleProducts.length === 1 ? "" : "s"}
          {activeCat !== "all" ? " in " + catById(activeCat).name : ""}
        </p>

        {/* bouquet price list poster — bouquets tab only */}
        {activeCat === "bouquet" && (
          <div className="max-w-md mx-auto mb-10 animate-pop">
            <div className="bg-white border border-brand/10 rounded-[1.8rem] shadow-[0_18px_45px_rgba(233,30,99,.12)] overflow-hidden">
              <div className="text-center pt-6 pb-2 px-6">
                <h3 className="font-serif text-2xl text-ink">
                  💐 Bouquet Price List
                </h3>
                <p className="text-muted text-sm mt-1">
                  Flowers that never wilt — love that lasts forever ❤️
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox("/images/bouquet-price-list.jpg")}
                aria-label="View bouquet price list full size"
                className="block w-full overflow-hidden cursor-zoom-in"
              >
                <img
                  src="/images/bouquet-price-list.jpg"
                  srcSet={srcSetFor("/images/bouquet-price-list.jpg")}
                  sizes="(max-width:640px) 92vw, 448px"
                  onError={imgFallback}
                  alt="FR Creative Design bouquet price list"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto block transition-transform duration-700 hover:scale-[1.02]"
                />
              </button>
              <p className="text-center text-xs text-muted py-4">
                🔍 Tap the price list to view it full size
              </p>
            </div>
          </div>
        )}

        {productsLoading ? (
          <p className="text-center text-muted font-semibold py-16 px-6">
            Loading handmade gifts… 🌸
          </p>
        ) : visibleProducts.length === 0 ? (
          <div className="text-center bg-[#fff9fb] border-2 border-dashed border-blush2 rounded-[2rem] py-16 px-6 max-w-2xl mx-auto">
            <div className="text-5xl mb-3">🔍</div>
            <b className="text-ink block mb-1">No gifts found</b>
            <p className="text-muted text-sm mb-5">
              Try a different search or category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveCat("all");
              }}
              className="bg-gradient-to-r from-brand to-brand2 text-white font-bold px-6 py-3 rounded-full shadow"
            >
              Show All Gifts
            </button>
          </div>
        ) : (
          <div
            ref={shopGridRef}
            key={`${activeCat}-${currentShopPage}`}
            className={`scroll-mt-24 grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 max-w-6xl mx-auto ${pageDir === "prev" ? "page-in-prev" : "page-in-next"}`}
          >
            {pagedProducts.map((p, i) => {
              const c = catById(p.category);
              return (
                <article
                  key={p.id}
                  className="shine group bg-white rounded-[1.6rem] overflow-hidden border border-brand/10 shadow-[0_12px_35px_rgba(233,30,99,.08)] hover:shadow-[0_24px_55px_rgba(233,30,99,.2)] hover:-translate-y-2 transition-all duration-300 animate-pop flex flex-col"
                  style={{ animationDelay: `${(i % 8) * 0.07}s` }}
                >
                  <button
                    type="button"
                    onClick={() => openDetail(p)}
                    aria-label={`View ${p.name} details`}
                    className="product-img block w-full aspect-[4/3] overflow-hidden relative cursor-pointer text-left"
                  >
                    <img
                      src={p.image || "/images/hero.jpg"}
                      srcSet={srcSetFor(p.image || "/images/hero.jpg")}
                      sizes="(max-width:640px) 92vw, (max-width:1024px) 46vw, 320px"
                      onError={imgFallback}
                      alt={p.name}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 bg-white/90 backdrop-blur text-brand text-[.68rem] font-extrabold px-3 py-1.5 rounded-full shadow tracking-wide">
                      {c.name}
                    </span>
                    {p.best && (
                      <span className="absolute top-3 right-3 bg-gradient-to-r from-gold to-gold2 text-[#4a3400] text-[.64rem] font-extrabold px-2.5 py-1.5 rounded-full shadow">
                        ⭐ Best Seller
                      </span>
                    )}
                    <span className="absolute bottom-3 right-3 bg-black/50 backdrop-blur text-white text-[.65rem] font-extrabold px-2.5 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      👁 View Details
                    </span>
                  </button>
                  <div className="p-4 sm:p-5 flex flex-col flex-1">
                    <div className="text-gold text-sm mb-1 tracking-wide">
                      ★★★★★{" "}
                      <span className="text-muted text-xs font-medium">
                        (4.9)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openDetail(p)}
                      aria-label={`View ${p.name} details`}
                      className="text-ink font-bold text-[.95rem] sm:text-[1.05rem] mb-1.5 text-left hover:text-brand transition-colors"
                    >
                      {p.name}
                    </button>
                    <p className="product-desc text-muted text-[.8rem] sm:text-sm leading-relaxed mb-3 sm:mb-4 line-clamp-2 sm:min-h-[42px]">
                      {p.desc}
                    </p>
                    <div className="mt-auto flex flex-col items-stretch gap-2.5 sm:flex-row sm:justify-between sm:items-center">
                      <span className="font-extrabold text-brand text-sm sm:text-[1.05rem] text-center sm:text-left">
                        {formatPrice(p.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => openOrder(p)}
                        className="bg-wa text-white w-full sm:w-auto min-h-[44px] px-4 sm:px-5 py-2.5 rounded-full font-bold text-[.85rem] sm:text-sm inline-flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow-[0_8px_20px_rgba(37,211,102,.35)]"
                      >
                        Order Now
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* shop pagination — 8 per page */}
        {totalShopPages > 1 && (
          <>
            <nav
              aria-label="Shop pages"
              className="mt-10 sm:mt-12 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-1"
            >
              <button
                type="button"
                onClick={() => goToShopPage(currentShopPage - 1)}
                disabled={currentShopPage === 1}
                aria-label="Previous page"
                className="min-h-[44px] px-4 sm:px-5 rounded-full border-2 border-blush2 bg-white text-ink font-bold text-sm inline-flex items-center gap-1.5 transition-all duration-300 hover:border-brand2 hover:-translate-y-0.5 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                ← <span className="hidden min-[400px]:inline">Prev</span>
              </button>
              {shopPageNumbers.map((n, i) =>
                n === "…" ? (
                  <span
                    key={`gap-${i}`}
                    className="px-1 text-muted font-bold select-none"
                    aria-hidden="true"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={n}
                    type="button"
                    onClick={() => goToShopPage(n)}
                    aria-current={n === currentShopPage ? "page" : undefined}
                    aria-label={`Page ${n}`}
                    className={
                      "min-w-[44px] h-11 sm:min-w-[48px] sm:h-12 px-2 rounded-full font-extrabold text-sm cursor-pointer transition-all duration-300 " +
                      (n === currentShopPage
                        ? "bg-gradient-to-r from-brand to-brand2 text-white shadow-[0_10px_24px_rgba(233,30,99,.35)] scale-105"
                        : "bg-white border-2 border-blush2 text-ink hover:border-brand2 hover:-translate-y-0.5")
                    }
                  >
                    {n}
                  </button>
                ),
              )}
              <button
                type="button"
                onClick={() => goToShopPage(currentShopPage + 1)}
                disabled={currentShopPage === totalShopPages}
                aria-label="Next page"
                className="min-h-[44px] px-4 sm:px-5 rounded-full border-2 border-blush2 bg-white text-ink font-bold text-sm inline-flex items-center gap-1.5 transition-all duration-300 hover:border-brand2 hover:-translate-y-0.5 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="hidden min-[400px]:inline">Next</span> →
              </button>
            </nav>
            <p className="text-center text-xs text-muted mt-3 font-medium">
              Page {currentShopPage} of {totalShopPages}
            </p>
          </>
        )}
      </section>

      {/* reverse marquee */}
      <div className="marquee-wrap overflow-hidden bg-blush py-3 border-b border-brand/10">
        <div className="marquee-track flex w-max animate-marquee-rev whitespace-nowrap font-serif italic text-brand/70 text-base">
          <span className="px-4">
            Made with ❤️ in Sri Lanka ✦ 100% Handmade ✦ Fully Customizable ✦
            Island-wide Delivery ✦ Order on WhatsApp ✦&nbsp;
          </span>
          <span className="px-4">
            Made with ❤️ in Sri Lanka ✦ 100% Handmade ✦ Fully Customizable ✦
            Island-wide Delivery ✦ Order on WhatsApp ✦&nbsp;
          </span>
        </div>
      </div>

      {/* how to order */}
      <section id="how" className="px-[5%] py-24">
        <div className="grad-border max-w-6xl mx-auto p-6 py-10 sm:p-12 shadow-[0_24px_60px_rgba(233,30,99,.12)] reveal">
          <h2 className="text-center font-serif text-3xl text-ink mb-4">
            How to Order 📲{" "}
            <span className="grad-text italic">(Super Easy!)</span>
          </h2>
          <p className="text-center text-muted mb-12 max-w-xl mx-auto">
            No apps, no sign-ups, no complicated checkout — just WhatsApp in
            under a minute.
          </p>
          <div className="relative">
            <div className="hidden lg:block absolute top-8 left-[12%] right-[12%] border-t-[3px] border-dashed border-brand2/40" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 text-center relative">
              {[
                [
                  "1",
                  "animate-float",
                  "",
                  "Choose a Product",
                  "Pick your favourite bouquet, frame or gift from the shop above.",
                ],
                [
                  "2",
                  "animate-float2",
                  "",
                  'Tap "Order Now"',
                  "Fill your name, delivery date & custom message in the form.",
                ],
                [
                  "3",
                  "animate-float",
                  ".5s",
                  "Send via WhatsApp",
                  "Your order opens directly in WhatsApp — just press Send!",
                ],
                [
                  "4",
                  "animate-float2",
                  ".9s",
                  "We Make & Deliver",
                  "We confirm, make it with love & deliver to your doorstep. 🎁",
                ],
              ].map(([num, anim, delay, title, text], i) => (
                <div
                  key={num}
                  className="reveal"
                  style={{ transitionDelay: `${i * 0.08}s` }}
                >
                  <div
                    className={`relative z-10 w-16 h-16 bg-gradient-to-br from-brand to-brand2 text-white rounded-full flex items-center justify-center text-2xl font-extrabold mx-auto mb-4 shadow-[0_12px_28px_rgba(233,30,99,.35)] ring-8 ring-white ${anim}`}
                    style={delay ? { animationDelay: delay } : undefined}
                  >
                    {num}
                  </div>
                  <b className="block text-ink mb-2">{title}</b>
                  <p className="text-muted text-sm leading-relaxed">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* why us */}
      <section id="why" className="px-[5%] pb-24">
        <div className="text-center mb-12 reveal">
          <h2 className="font-serif text-4xl text-ink mb-3">
            Why <em className="grad-text italic">FR Creative Design?</em> 🌸
          </h2>
          <div className="w-[70px] h-1 bg-gradient-to-r from-brand to-gold rounded-full mx-auto mt-4" />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {WHY_ITEMS.map(([ico, title, text], i) => (
            <div
              key={title}
              className="shine bg-white border border-brand/10 hover:border-brand/30 rounded-[1.7rem] p-6 sm:p-8 text-center shadow-[0_10px_32px_rgba(233,30,99,.08)] hover:-translate-y-1.5 hover:shadow-[0_20px_45px_rgba(233,30,99,.16)] transition-all reveal"
              style={{ transitionDelay: `${i * 0.08}s` }}
            >
              <div
                className="text-4xl mb-3 animate-wobble inline-block"
                style={{ animationDelay: `${i * 0.4}s` }}
              >
                {ico}
              </div>
              <b className="text-ink block">{title}</b>
              <p className="text-muted text-sm mt-2 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* reviews — customer feedback spotlight */}
      {reviews.length > 0 && spotReview && (
        <section
          id="reviews"
          className="relative px-[5%] py-16 sm:py-24 bg-gradient-to-b from-blush/60 via-white to-blush/40 overflow-hidden"
        >
          <span
            className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-brand/10 blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <span
            className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-gold/15 blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <div className="relative text-center mb-10 sm:mb-14">
            <span className="inline-block bg-white border border-brand/15 text-brand text-[.68rem] font-extrabold tracking-[.18em] uppercase px-4 py-2 rounded-full shadow-sm">
              ❤️ Customer Love
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl text-ink mt-5 mb-3">
              Happy <em className="grad-text italic">Customers</em>
            </h2>
            <p className="text-muted max-w-xl mx-auto">
              Real moments and kind words from the people we create for — tap a
              photo to see it full size.
            </p>
            <div className="w-[70px] h-1 bg-gradient-to-r from-brand to-gold rounded-full mx-auto mt-4" />
          </div>

          <div className="relative max-w-5xl mx-auto">
            <div className="bg-white border border-brand/10 rounded-[2rem] shadow-[0_30px_70px_rgba(233,30,99,.14)] overflow-hidden">
              <div
                key={spotReview.id || spotReview.name || activeReviewIdx}
                className="review-in grid md:grid-cols-2"
              >
                {spotReview.image ? (
                  <button
                    type="button"
                    onClick={() => setLightbox(spotReview.image)}
                    className="group relative block w-full h-[300px] sm:h-[380px] md:h-full md:min-h-[520px] bg-white overflow-hidden cursor-zoom-in"
                    aria-label={`View full feedback from ${spotReview.name}`}
                  >
                    <img
                      src={spotReview.image}
                      srcSet={srcSetFor(spotReview.image)}
                      sizes="(max-width:767px) 92vw, 512px"
                      onError={imgFallback}
                      alt={`Feedback from ${spotReview.name}`}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-contain transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-4 left-4 bg-white/90 backdrop-blur text-brand text-[.68rem] font-extrabold px-3 py-1.5 rounded-full shadow">
                      📸 Real Feedback
                    </span>
                    <span className="absolute bottom-4 right-4 bg-black/50 backdrop-blur text-white text-[.65rem] font-extrabold px-2.5 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      🔍 Tap to view
                    </span>
                  </button>
                ) : (
                  <div className="relative flex items-center justify-center h-[300px] sm:h-[380px] md:h-full md:min-h-[520px] bg-gradient-to-br from-blush via-[#ffeef4] to-[#fff3e0] overflow-hidden">
                    <span
                      className="absolute -top-10 -left-3 font-serif text-[180px] leading-none text-white/60 select-none"
                      aria-hidden="true"
                    >
                      “
                    </span>
                    <span
                      className="absolute -bottom-20 -right-4 font-serif text-[180px] leading-none text-brand/10 select-none"
                      aria-hidden="true"
                    >
                      ”
                    </span>
                    <span
                      className="relative w-28 h-28 rounded-full text-white flex items-center justify-center text-5xl font-extrabold shadow-[0_18px_40px_rgba(233,30,99,.35)] ring-8 ring-white/70"
                      style={{
                        background:
                          AVATAR_GRADS[activeReviewIdx % AVATAR_GRADS.length],
                      }}
                    >
                      {(spotReview.name || "?").charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <div className="relative p-6 sm:p-10 flex flex-col justify-center overflow-hidden bg-gradient-to-br from-white to-blush/40">
                  <span
                    className="absolute -top-10 right-3 font-serif text-[150px] leading-none text-brand/10 select-none pointer-events-none"
                    aria-hidden="true"
                  >
                    “
                  </span>
                  <div className="relative text-gold text-lg tracking-wider">
                    {"★".repeat(spotRating)}
                    <span className="text-blush2">
                      {"★".repeat(5 - spotRating)}
                    </span>
                  </div>
                  {spotReview.text ? (
                    <p className="relative font-serif italic text-[#5f4654] text-xl sm:text-2xl leading-relaxed mt-4">
                      “{spotReview.text}”
                    </p>
                  ) : (
                    <>
                      <h3 className="relative font-serif text-2xl sm:text-3xl text-ink mt-4">
                        A happy moment, shared with love 📸
                      </h3>
                      <p className="relative text-muted leading-relaxed mt-3">
                        Thank you for trusting FR Creative Design with your
                        special moments. Real photos from real customers — that
                        is what we create for. ❤️
                      </p>
                    </>
                  )}
                  <div className="relative mt-8 pt-6 border-t border-blush2/80 flex items-center gap-3.5">
                    <span
                      className="w-12 h-12 rounded-full text-white flex items-center justify-center font-extrabold text-lg shadow shrink-0"
                      style={{
                        background:
                          AVATAR_GRADS[activeReviewIdx % AVATAR_GRADS.length],
                      }}
                    >
                      {(spotReview.name || "?").charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0">
                      <b className="text-ink block truncate">
                        {spotReview.name}
                      </b>
                      <span className="text-muted text-sm block truncate">
                        {spotReview.product || "Happy Customer"}
                      </span>
                    </span>
                    <span className="ml-auto shrink-0 bg-blush text-brand text-[.68rem] font-extrabold px-3 py-1.5 rounded-full">
                      ✓ Real Customer
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {reviews.length > 1 && (
              <div className="mt-6 sm:mt-8">
                <div className="flex items-center justify-center gap-3 sm:gap-4">
                  <button
                    type="button"
                    onClick={() => goReview(-1)}
                    aria-label="Previous feedback"
                    className="shrink-0 w-11 h-11 rounded-full bg-white border-2 border-blush2 text-brand font-extrabold shadow-sm inline-flex items-center justify-center transition-all duration-300 hover:border-brand hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(233,30,99,.25)] cursor-pointer"
                  >
                    ←
                  </button>
                  <div className="flex gap-2.5 sm:gap-3 overflow-x-auto no-scrollbar px-1 py-1.5 max-w-[60vw] sm:max-w-none">
                    {reviews.map((r, i) => (
                      <button
                        key={r.id || r.name || i}
                        type="button"
                        onClick={() => setReviewSpot(i)}
                        aria-label={`Show feedback from ${r.name}`}
                        aria-current={i === activeReviewIdx ? true : undefined}
                        className={
                          "shrink-0 w-14 h-14 sm:w-[72px] sm:h-[72px] rounded-2xl overflow-hidden border-2 bg-white transition-all duration-300 cursor-pointer " +
                          (i === activeReviewIdx
                            ? "border-brand shadow-[0_10px_24px_rgba(233,30,99,.35)] scale-110"
                            : "border-blush2 opacity-60 hover:opacity-100 hover:border-brand2 hover:-translate-y-0.5")
                        }
                      >
                        {r.image ? (
                          <img
                            src={r.image}
                            srcSet={srcSetFor(r.image)}
                            sizes="72px"
                            onError={imgFallback}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-contain bg-white"
                          />
                        ) : (
                          <span
                            className="w-full h-full flex items-center justify-center text-white font-extrabold text-xl"
                            style={{
                              background: AVATAR_GRADS[i % AVATAR_GRADS.length],
                            }}
                          >
                            {(r.name || "?").charAt(0).toUpperCase()}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => goReview(1)}
                    aria-label="Next feedback"
                    className="shrink-0 w-11 h-11 rounded-full bg-white border-2 border-blush2 text-brand font-extrabold shadow-sm inline-flex items-center justify-center transition-all duration-300 hover:border-brand hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(233,30,99,.25)] cursor-pointer"
                  >
                    →
                  </button>
                </div>
                <p className="text-center text-xs text-muted mt-4 font-medium">
                  {activeReviewIdx + 1} of {reviews.length} · tap the photo to
                  view it full size
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* faq */}
      <section id="faq" className="px-[5%] py-24">
        <div className="text-center mb-12 reveal">
          <h2 className="font-serif text-4xl text-ink mb-3">
            Frequently Asked <em className="grad-text italic">Questions</em> ❓
          </h2>
          <div className="w-[70px] h-1 bg-gradient-to-r from-brand to-gold rounded-full mx-auto mt-4" />
        </div>
        <div className="max-w-2xl mx-auto">
          {FAQS.map(([q, a], i) => (
            <div
              key={q}
              className={
                "faq-item bg-white border border-brand/15 rounded-2xl mb-3.5 overflow-hidden shadow-sm reveal" +
                (openFaq === i ? " open" : "")
              }
              style={{ transitionDelay: `${i * 0.05}s` }}
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                className="w-full bg-transparent text-ink text-base font-bold text-left px-6 py-5 flex justify-between items-center hover:text-brand transition-colors min-h-[56px]"
              >
                {q}
                <span className="faq-plus text-brand text-2xl leading-none shrink-0 ml-3">
                  +
                </span>
              </button>
              <div className="faq-a">
                <p className="px-6 pb-6 text-muted leading-relaxed text-[.93rem]">
                  {a}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* thank you / contact */}
      <section id="contact" className="px-[5%] pb-24">
        <div className="grad-border max-w-6xl mx-auto grid lg:grid-cols-2 gap-9 items-center p-6 sm:p-10 shadow-[0_24px_60px_rgba(233,30,99,.12)] reveal">
          <div className="reveal-left relative">
            <img
              src="/images/brand-thankyou.jpg"
              srcSet={srcSetFor("/images/brand-thankyou.jpg")}
              sizes="(max-width:640px) 92vw, 640px"
              onError={imgFallback}
              alt="Thank you for your order — FR Creative Design"
              className="w-full rounded-[1.4rem] shadow-[0_20px_50px_rgba(51,32,46,.35)] border border-brand/10"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="reveal-right text-center lg:text-left">
            <div className="flex items-center gap-3 justify-center lg:justify-start mb-5">
              <img
                src="/images/brand-logo.jpg"
                alt="FR Creative Design logo"
                className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-[0_10px_25px_rgba(233,30,99,.3)] ring-4 ring-brand/10 shrink-0"
              />
              <div className="text-left">
                <b className="font-serif text-xl text-ink block leading-tight">
                  FR Creative Design
                </b>
                <span className="font-serif italic text-brand/80 text-sm">
                  Crafted with care, made to treasure.
                </span>
              </div>
            </div>

            <div className="inline-block bg-blush text-brand px-4 py-1.5 rounded-full font-bold text-xs tracking-wide mb-4">
              💌 A NOTE FROM US
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-ink mb-4">
              Thank you for <em className="grad-text italic">choosing us!</em>
            </h2>
            <p className="font-serif italic text-brand/80 text-lg mb-4">
              “Crafted with care, made to treasure.”
            </p>
            <p className="text-[#6d5561] leading-relaxed mb-7">
              Thank you for choosing{" "}
              <b className="text-ink">{INSTAGRAM_HANDLE}</b>! Each order means
              the world to me, and I am so happy you choose my small business.
              ❤️
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center lg:justify-start">
              <a
                className="bg-wa text-white font-bold px-6 py-3.5 rounded-full shadow-[0_10px_26px_rgba(37,211,102,.4)] hover:-translate-y-0.5 transition-transform text-sm inline-flex items-center justify-center min-h-[48px]"
                href={waLink("Hi! I want to order a gift ❤️")}
                target="_blank"
                rel="noopener"
              >
                💬 {WA_DISPLAY}
              </a>
              <a
                className="bg-gradient-to-r from-brand to-brand2 text-white font-bold px-6 py-3.5 rounded-full shadow-[0_10px_26px_rgba(233,30,99,.35)] hover:-translate-y-0.5 transition-transform text-sm inline-flex items-center justify-center min-h-[48px]"
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener"
              >
                📸 {INSTAGRAM_HANDLE}
              </a>
              <a
                className="bg-white text-ink border-2 border-brand/25 font-bold px-6 py-3.5 rounded-full hover:border-brand hover:text-brand hover:-translate-y-0.5 transition-all text-sm break-all inline-flex items-center justify-center min-h-[48px]"
                href={`mailto:${EMAIL}`}
              >
                ✉️ {EMAIL}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* cta */}
      <section className="px-[5%] pb-24">
        <div className="relative overflow-hidden max-w-6xl mx-auto text-center px-8 py-16 rounded-[2rem] bg-gradient-to-br from-brand via-brand2 to-[#ff7aa5] shadow-[0_28px_60px_rgba(233,30,99,.3)] reveal">
          <div className="absolute -top-10 -left-10 text-8xl opacity-20 animate-float">
            🌸
          </div>
          <div className="absolute -bottom-12 -right-8 text-8xl opacity-20 animate-float2">
            💐
          </div>
          <div className="relative">
            <div className="text-5xl mb-4 animate-wobble inline-block">🎁</div>
            <h2 className="font-serif text-4xl text-white mb-3">
              Ready to Surprise <em className="italic">Someone Special?</em>
            </h2>
            <p className="text-white/85 mb-8 max-w-lg mx-auto">
              Send us a message now — we reply fast and make your gift extra
              special!
            </p>
            <a
              className="inline-block bg-white text-wa font-extrabold px-9 py-4 rounded-full shadow-[0_14px_35px_rgba(0,0,0,.18)] hover:-translate-y-1 transition-all"
              href={waLink("Hi! I want to order a gift ❤️")}
              target="_blank"
              rel="noopener"
            >
              💬 Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* footer */}
      <footer className="bg-blush/70 text-muted px-[5%] pt-14 pb-10 border-t border-brand/10">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex flex-col items-center justify-center gap-3 mb-4">
            <img
              src="/images/brand-logo.jpg"
              alt="FR Creative Design logo"
              className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-[0_16px_35px_rgba(233,30,99,.25)] ring-4 ring-brand/10"
            />
            <b className="text-ink font-serif text-3xl">FR Creative Design</b>
          </div>
          <p>Handmade with ❤️ in Sri Lanka</p>
          <p className="font-serif italic text-brand/80 mt-1">
            Crafted with care, made to treasure.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 justify-center mt-5 text-sm font-semibold">
            <a href="#shop" className="hover:text-brand transition-colors">
              Shop
            </a>
            <a href="#how" className="hover:text-brand transition-colors">
              How to Order
            </a>
            <a href="#faq" className="hover:text-brand transition-colors">
              FAQ
            </a>
            <a href="#contact" className="hover:text-brand transition-colors">
              Contact
            </a>
            <a
              href="#/admin"
              className="text-brand/70 hover:text-brand transition-colors"
            >
              🔐 Manage Products
            </a>
          </div>
          <div className="mt-5 flex flex-col sm:flex-row gap-2 sm:gap-4 justify-center items-center text-sm font-semibold">
            <a
              href={waLink("Hi! I want to order a gift ❤️")}
              target="_blank"
              rel="noopener"
              className="text-ink hover:text-brand transition-colors"
            >
              📲 WhatsApp: {WA_DISPLAY}
            </a>
            <span className="hidden sm:inline text-brand/40">•</span>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener"
              className="text-ink hover:text-brand transition-colors"
            >
              📸 {INSTAGRAM_HANDLE}
            </a>
            <span className="hidden sm:inline text-brand/40">•</span>
            <a
              href={`mailto:${EMAIL}`}
              className="text-ink hover:text-brand transition-colors break-all"
            >
              ✉️ {EMAIL}
            </a>
          </div>
          <p className="mt-4 text-xs text-muted/70">
            © {new Date().getFullYear()} FR Creative Design. All rights
            reserved.
          </p>
        </div>
      </footer>

      {/* floating WA */}
      <a
        aria-label="Chat on WhatsApp"
        className="group fixed bottom-24 md:bottom-6 right-5 z-[150] bg-wa text-white h-[60px] w-[60px] hover:w-[168px] rounded-full flex items-center justify-start pl-[18px] gap-0 hover:gap-2 overflow-hidden shadow-[0_12px_30px_rgba(37,211,102,.45)] animate-pulse-ring transition-all duration-300"
        href={waLink("Hi! I have a question ❤️")}
        target="_blank"
        rel="noopener"
        title="Chat on WhatsApp"
      >
        <span className="text-[1.55rem] leading-none shrink-0">💬</span>
        <span className="whitespace-nowrap font-bold text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          Chat with us
        </span>
      </a>

      {/* sticky mobile bar */}
      <div className="fixed bottom-0 left-0 right-0 z-[140] bg-white/95 backdrop-blur border-t border-brand/15 px-[5%] py-3 pb-safe flex md:hidden justify-between items-center gap-3 shadow-[0_-8px_25px_rgba(233,30,99,.1)]">
        <div className="text-sm text-ink">
          🎁 <b className="text-brand">Handmade to order</b> · min. 3 days
        </div>
        <a
          className="bg-wa text-white px-6 py-2.5 rounded-full font-extrabold text-sm whitespace-nowrap shadow-[0_8px_20px_rgba(37,211,102,.4)]"
          href={waLink("Hi! I want to order a gift ❤️")}
          target="_blank"
          rel="noopener"
        >
          💬 Order Now
        </a>
      </div>

      {/* review photo zoom */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[300] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
        >
          <button
            type="button"
            aria-label="Close"
            onClick={() => setLightbox(null)}
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white text-ink text-lg flex items-center justify-center shadow hover:rotate-90 transition-transform"
          >
            ✕
          </button>
          <img
            src={lightbox}
            alt="Image preview"
            className="max-h-[92vh] w-auto max-w-full rounded-2xl shadow-2xl animate-pop object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* product detail view */}
      {detail && (
        <div
          ref={detailRef}
          className="fixed inset-0 z-[190] bg-[#fff7fa] overflow-y-auto animate-pop"
          role="dialog"
          aria-modal="true"
          aria-label={detail.name}
        >
          <div className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-brand/10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={closeDetail}
                aria-label="Back to shop"
                className="inline-flex items-center gap-2 font-bold text-brand text-sm bg-blush min-h-[44px] px-4 rounded-full border-2 border-blush2 hover:border-brand/40 transition-colors shrink-0"
              >
                ← <span className="hidden sm:inline">Back to Shop</span>
                <span className="sm:hidden">Back</span>
              </button>
              <span className="hidden md:block text-xs font-bold text-muted tracking-wide truncate">
                🏠 Shop <span className="text-blush2">/</span>{" "}
                {catById(detail.category).name}{" "}
                <span className="text-blush2">/</span>{" "}
                <span className="text-ink">{detail.name}</span>
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => shareProduct(detail)}
                  aria-label={`Share ${detail.name}`}
                  className="inline-flex items-center gap-1.5 font-bold text-brand text-sm bg-blush min-h-[44px] px-3.5 rounded-full border-2 border-blush2 hover:border-brand/40 transition-colors"
                >
                  🔗 <span className="hidden sm:inline">Share</span>
                </button>
                <button
                  type="button"
                  onClick={closeDetail}
                  aria-label="Close product view"
                  className="w-11 h-11 rounded-full bg-white border-2 border-blush2 text-ink text-base flex items-center justify-center shadow hover:rotate-90 transition-transform"
                >
                  ✕
                </button>
              </div>
            </div>
          </div>

          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 pb-12">
            <div className="grid md:grid-cols-2 gap-6 lg:gap-10 items-start">
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setLightbox(detail.image || "/images/hero.jpg")
                  }
                  aria-label={`View full photo of ${detail.name}`}
                  className="relative block w-full aspect-[4/3] overflow-hidden rounded-[1.8rem] border border-brand/10 shadow-[0_18px_45px_rgba(233,30,99,.14)] cursor-zoom-in group text-left"
                >
                  <img
                    src={detail.image || "/images/hero.jpg"}
                    srcSet={srcSetFor(detail.image || "/images/hero.jpg")}
                    sizes="(max-width:768px) 92vw, 560px"
                    onError={imgFallback}
                    alt={detail.name}
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {detail.best && (
                    <span className="absolute top-3 right-3 bg-gradient-to-r from-gold to-gold2 text-[#4a3400] text-[.68rem] font-extrabold px-3 py-1.5 rounded-full shadow">
                      ⭐ Best Seller
                    </span>
                  )}
                  <span className="absolute bottom-3 right-3 bg-black/50 backdrop-blur text-white text-xs font-bold px-3 py-1.5 rounded-full">
                    🔍 Tap to zoom
                  </span>
                </button>
                <p className="text-center text-xs text-muted mt-3 font-medium">
                  📸 Actual product photo — colours may slightly vary with
                  customization
                </p>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-blush text-brand text-xs font-extrabold px-3.5 py-1.5 rounded-full border border-blush2">
                    {catById(detail.category).ico}{" "}
                    {catById(detail.category).name}
                  </span>
                  {detail.best && (
                    <span className="text-xs font-extrabold px-3.5 py-1.5 rounded-full bg-gradient-to-r from-gold to-gold2 text-[#4a3400]">
                      ⭐ Best Seller
                    </span>
                  )}
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl text-ink leading-tight mt-3">
                  {detail.name}
                </h2>
                <div className="text-gold mt-2 tracking-wide">
                  ★★★★★{" "}
                  <span className="text-muted text-sm font-medium">
                    (4.9 customer rating)
                  </span>
                </div>
                <div className="flex items-end gap-2 mt-4">
                  <span className="text-3xl sm:text-4xl font-extrabold text-brand leading-none">
                    {formatPrice(detail.price)}
                  </span>
                  <span className="text-muted font-semibold">onwards</span>
                </div>
                <p className="text-xs text-muted mt-1.5 font-medium">
                  Starting price — final price depends on size &amp;
                  customization. We confirm on WhatsApp 💬
                </p>
                {detail.desc && <ProductDesc text={detail.desc} />}

                <ul className="mt-6 space-y-3.5 bg-white border border-brand/10 rounded-3xl p-5 shadow-[0_10px_30px_rgba(233,30,99,.07)]">
                  {[
                    [
                      "🚚",
                      "Island-wide delivery",
                      "Galle Rs. 400 · Out of Galle Rs. 500 — handmade to order, min. 3 days",
                    ],
                    [
                      "💌",
                      "Fully customizable",
                      "Your photos, colours, name & message — exactly how you like",
                    ],
                    [
                      "🛠️",
                      "Handmade with care",
                      "Made fresh after you order, just for you",
                    ],
                    [
                      "💬",
                      "Confirm on WhatsApp",
                      "No payment needed now — we confirm everything first",
                    ],
                  ].map(([ico, t, s]) => (
                    <li key={t} className="flex gap-3 items-start">
                      <span
                        className="w-10 h-10 shrink-0 rounded-2xl bg-blush border border-blush2 flex items-center justify-center text-lg"
                        aria-hidden="true"
                      >
                        {ico}
                      </span>
                      <span>
                        <b className="text-ink block text-sm">{t}</b>
                        <span className="text-muted text-xs leading-relaxed">
                          {s}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => orderFromDetail(detail)}
                    className="flex-1 bg-wa text-white min-h-[54px] px-6 rounded-full text-base font-extrabold inline-flex items-center justify-center hover:scale-[1.02] active:scale-95 transition-transform shadow-[0_12px_28px_rgba(37,211,102,.4)]"
                  >
                    💬 Order Now on WhatsApp
                  </button>
                  <a
                    href={waLink(
                      'Hi! I have a question about "' +
                        detail.name +
                        '" (' +
                        formatPrice(detail.price) +
                        " onwards) ❤️",
                    )}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center justify-center bg-white text-brand border-2 border-blush2 font-extrabold min-h-[54px] px-5 rounded-full hover:border-brand/40 transition-colors"
                  >
                    Ask a Question
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => shareProduct(detail)}
                  className="mt-3.5 text-sm font-bold text-brand hover:text-brand2 transition-colors"
                >
                  🔗 Share this gift with someone you love
                </button>
              </div>
            </div>

            {related.length > 0 && (
              <div className="mt-10 sm:mt-14">
                <h3 className="font-serif text-2xl sm:text-3xl text-ink">
                  You May Also Like ❤️
                </h3>
                <p className="text-muted text-sm mt-1 font-medium">
                  More handmade gifts from {catById(detail.category).name}
                </p>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mt-5">
                  {related.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => switchDetail(r)}
                      aria-label={`View ${r.name}`}
                      className="text-left bg-white rounded-3xl overflow-hidden border border-brand/10 shadow-[0_10px_28px_rgba(233,30,99,.08)] hover:shadow-[0_18px_40px_rgba(233,30,99,.16)] hover:-translate-y-1 transition-all group"
                    >
                      <span className="block aspect-[4/3] overflow-hidden relative">
                        <img
                          src={r.image || "/images/hero.jpg"}
                          srcSet={srcSetFor(r.image || "/images/hero.jpg")}
                          sizes="(max-width:640px) 46vw, 260px"
                          onError={imgFallback}
                          alt={r.name}
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        {r.best && (
                          <span className="absolute top-2.5 right-2.5 bg-gradient-to-r from-gold to-gold2 text-[#4a3400] text-[.6rem] font-extrabold px-2 py-1 rounded-full shadow">
                            ⭐ Best Seller
                          </span>
                        )}
                      </span>
                      <span className="block p-3.5 sm:p-4">
                        <b className="block text-ink text-sm truncate">
                          {r.name}
                        </b>
                        <span className="block text-gold text-xs mt-1 tracking-wide">
                          ★★★★★
                        </span>
                        <span className="block text-brand font-extrabold text-sm mt-1">
                          {formatPrice(r.price)}{" "}
                          <span className="text-muted text-[.68rem] font-semibold">
                            onwards
                          </span>
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* order modal */}
      {orderProduct && (
        <div
          className="fixed inset-0 bg-[#4a0a24]/60 backdrop-blur-sm z-[200] p-0 sm:p-4 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeOrder();
          }}
        >
          <div className="bg-white border border-brand/15 rounded-t-[1.8rem] sm:rounded-[1.8rem] max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl animate-pop [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="relative shrink-0">
              <img
                src={orderProduct.image || "/images/hero.jpg"}
                srcSet={srcSetFor(orderProduct.image || "/images/hero.jpg")}
                sizes="(max-width:640px) 92vw, 512px"
                onError={imgFallback}
                alt={orderProduct.name}
                className="w-full h-44 sm:h-52 object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 to-transparent pointer-events-none" />
              <button
                type="button"
                aria-label="Close"
                onClick={closeOrder}
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/95 text-ink text-lg flex items-center justify-center shadow hover:rotate-90 transition-transform"
              >
                ✕
              </button>
              <span className="absolute bottom-3 left-3 bg-white/95 text-brand font-extrabold text-sm px-4 py-1.5 rounded-full shadow">
                {formatPrice(orderProduct.price)} onwards
              </span>
              <span className="absolute bottom-3 right-3 bg-brand text-white font-extrabold text-sm px-4 py-1.5 rounded-full shadow">
                Total {formatPrice(orderProduct.price * qty + deliveryFee)}
              </span>
            </div>
            <div className="p-6 sm:p-7 pt-5">
              <h3 className="font-serif text-ink text-2xl">
                🛍️ {orderProduct.name}
              </h3>
              <p className="text-muted text-sm mt-1">
                Fill this &amp; your order will open in WhatsApp automatically
                👇
              </p>
              <span className="inline-flex items-center gap-1.5 mt-2.5 bg-blush text-brand text-xs font-extrabold px-3.5 py-1.5 rounded-full border border-blush2">
                ⏰ Handmade to order · Minimum 3 days
              </span>

              <label className="lbl" htmlFor="fName">
                👤 Your Name <span className="text-brand">*</span>
              </label>
              <input
                id="fName"
                className={
                  "field" + (showErr && !form.name.trim() ? " err" : "")
                }
                placeholder="e.g. Nimal Perera"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <label className="lbl" htmlFor="fPhone">
                📞 Phone Number <span className="text-brand">*</span>
              </label>
              <input
                id="fPhone"
                className={
                  "field" + (showErr && !form.phone.trim() ? " err" : "")
                }
                placeholder="07X XXX XXXX"
                inputMode="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              <label className="lbl" htmlFor="fProduct">
                🎁 Product
              </label>
              <input
                id="fProduct"
                className="field bg-blush/60"
                value={orderProduct.name}
                readOnly
              />
              <label className="lbl">🔢 Quantity</label>
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-1 bg-blush/70 border-2 border-blush2 rounded-full p-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-11 h-11 rounded-full bg-white text-brand text-xl font-extrabold flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-transform"
                  >
                    −
                  </button>
                  <input
                    className="w-12 bg-transparent text-center font-extrabold text-ink text-base outline-none border-0"
                    value={qty}
                    readOnly
                    aria-label="Quantity"
                  />
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => q + 1)}
                    className="w-11 h-11 rounded-full bg-white text-brand text-xl font-extrabold flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-transform"
                  >
                    +
                  </button>
                </div>
                <span className="text-sm text-muted font-semibold">
                  ≈{" "}
                  <b className="text-brand">
                    {formatPrice(orderProduct.price * qty)}
                  </b>{" "}
                  onwards
                </span>
              </div>
              <label className="lbl" htmlFor="fDate">
                📅 Delivery Date
              </label>
              <input
                id="fDate"
                type="date"
                min={minDeliveryISO}
                className={"field" + (dateErr ? " err" : "")}
                value={form.date}
                onChange={(e) => {
                  setForm({ ...form, date: e.target.value });
                  setDateErr(
                    !!e.target.value && e.target.value < minDeliveryISO,
                  );
                }}
              />
              <p
                className={`text-xs mt-1.5 font-medium ${dateErr ? "text-red-500" : "text-muted"}`}
              >
                ⏰ Handmade to order — earliest delivery date:{" "}
                <b>{minDeliveryLabel}</b> (minimum 3 days from today)
              </p>
              <label className="lbl" htmlFor="fAddr">
                📍 Delivery Address
              </label>
              <textarea
                id="fAddr"
                rows="2"
                placeholder="House no, street, city"
                className="field resize-none"
                value={form.addr}
                onChange={(e) => setForm({ ...form, addr: e.target.value })}
              />
              <label className="lbl" htmlFor="fMsg">
                💌 Custom Message / Photo note
              </label>
              <textarea
                id="fMsg"
                rows="2"
                placeholder="e.g. Red roses, card message: 'Happy Birthday!'"
                className="field resize-none"
                value={form.msg}
                onChange={(e) => setForm({ ...form, msg: e.target.value })}
              />

              {/* delivery area + fee */}
              <label className="lbl">🚚 Delivery Area</label>
              <div
                className="grid grid-cols-2 gap-2.5"
                role="radiogroup"
                aria-label="Delivery area"
              >
                {[
                  ["galle", "📍 In Galle", "Rs. 400"],
                  ["out", "🛵 Out of Galle", "Rs. 500"],
                ].map(([val, label, fee]) => (
                  <button
                    key={val}
                    type="button"
                    role="radio"
                    aria-checked={deliveryArea === val}
                    onClick={() => setDeliveryArea(val)}
                    className={
                      "min-h-[52px] rounded-2xl border-2 px-3 py-2.5 font-bold text-sm transition-all cursor-pointer " +
                      (deliveryArea === val
                        ? "bg-gradient-to-r from-brand to-brand2 text-white border-transparent shadow-[0_10px_24px_rgba(233,30,99,.35)]"
                        : "bg-white border-blush2 text-ink hover:border-brand2")
                    }
                  >
                    {label}
                    <span className="block text-xs font-extrabold mt-0.5 opacity-90">
                      {fee} delivery
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-3 bg-blush/60 border border-blush2 rounded-2xl px-4 py-3 text-sm space-y-1.5">
                <div className="flex justify-between gap-3">
                  <span className="text-muted font-medium">
                    🎁 Product ({qty} × {formatPrice(orderProduct.price)})
                  </span>
                  <b className="text-ink shrink-0">
                    {formatPrice(orderProduct.price * qty)}
                  </b>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted font-medium">
                    🚚 Delivery — {deliveryFeeLabel(deliveryArea)}
                  </span>
                  <b className="text-ink shrink-0">
                    Rs. {deliveryFee.toLocaleString()}
                  </b>
                </div>
                <div className="flex justify-between gap-3 border-t border-blush2 pt-2">
                  <span className="font-extrabold text-ink">
                    🧾 Estimated Total
                  </span>
                  <b className="text-brand shrink-0">
                    {formatPrice(orderGrandTotal)} onwards
                  </b>
                </div>
              </div>

              {/* how to pay — bank details + order confirmation posters */}
              <div className="mt-6">
                <h4 className="font-serif text-lg text-ink">💳 How to Pay</h4>
                <p className="text-muted text-sm leading-relaxed mt-1">
                  Order එක confirm කරන්න{" "}
                  <b className="text-brand">advance payment</b> එකක් කරලා,
                  transfer screenshot එක හෝ deposit slip එක WhatsApp එකෙන් එවන්න
                  🙏
                </p>
                <div className="grid grid-cols-2 gap-3 mt-3 items-start">
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox("/images/payment-bank-details.jpg")
                    }
                    aria-label="View bank details poster full size"
                    className="block w-full rounded-2xl overflow-hidden border border-brand/15 shadow-[0_10px_28px_rgba(233,30,99,.12)] cursor-zoom-in bg-white"
                  >
                    <img
                      src="/images/payment-bank-details.jpg"
                      srcSet={srcSetFor("/images/payment-bank-details.jpg")}
                      sizes="(max-width:640px) 44vw, 220px"
                      onError={imgFallback}
                      alt="How to pay — FR Creative Design bank details (BOC Bank, Galle Fort Branch). Please send the transfer screenshot or deposit slip."
                      loading="lazy"
                      decoding="async"
                      className="w-full h-auto block"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox("/images/order-confirmation.jpg")
                    }
                    aria-label="View order confirmation poster full size"
                    className="block w-full rounded-2xl overflow-hidden border border-brand/15 shadow-[0_10px_28px_rgba(233,30,99,.12)] cursor-zoom-in bg-white"
                  >
                    <img
                      src="/images/order-confirmation.jpg"
                      srcSet={srcSetFor("/images/order-confirmation.jpg")}
                      sizes="(max-width:640px) 44vw, 220px"
                      onError={imgFallback}
                      alt="Order confirmation is important — an advance payment confirms your order. Balance payable after delivery."
                      loading="lazy"
                      decoding="async"
                      className="w-full h-auto block"
                    />
                  </button>
                </div>
                <p className="text-center text-xs text-muted mt-2 font-medium">
                  🔍 Tap a poster to view it full size
                </p>
              </div>

              {showErr && (
                <p className="mt-4 text-sm font-semibold text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                  Please enter your name &amp; phone number 🙏
                </p>
              )}
              {dateErr && (
                <p className="mt-3 text-sm font-semibold text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                  📅 Delivery date must be at least 3 days ahead — earliest:{" "}
                  <b>{minDeliveryLabel}</b> 🙏
                </p>
              )}
              <button
                type="button"
                onClick={sendOrder}
                className="w-full mt-5 bg-wa text-white py-4 rounded-2xl text-base font-extrabold hover:scale-[1.02] active:scale-[.98] transition-transform shadow-[0_12px_28px_rgba(37,211,102,.4)]"
              >
                💬 Send Order via WhatsApp
              </button>
              <p className="text-center text-xs text-muted mt-3">
                💳 Advance payment කරලා screenshot එක WhatsApp එකෙන් එවන්න —
                order එක confirm වෙනවා 🙏
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
