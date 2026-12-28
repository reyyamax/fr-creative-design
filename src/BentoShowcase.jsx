import { useEffect, useRef } from "react";
import { formatPrice } from "./seed.js";

/* Bento showcase — bouquet making video + best product tiles (3D tilt)
   PERF FIX: video එක screen එකේ පේන්න තියෙද්දි විතරක් play වෙනවා,
   off-screen / tab hidden වෙද්දි pause වෙනවා (browser crash fix). */
const TILES = [
  { cat: "mug", emoji: "☕", label: "Mug Print", img: "/images/mug.jpg" },
  {
    cat: "frames",
    emoji: "🖼️",
    label: "Photo Frame",
    img: "/images/photo-frame.jpg",
  },
  {
    cat: "photo",
    emoji: "📸",
    label: "Photo Bouquet",
    img: "/images/photo-bouquet.jpg",
  },
  {
    cat: "chocolate",
    emoji: "🍫",
    label: "Chocolate Bouquet",
    img: "/images/chocolate-bouquet.jpg",
  },
  {
    cat: "hamper",
    emoji: "🎁",
    label: "Gift Hamper",
    img: "/images/hamper.jpg",
  },
  {
    cat: "bouquet",
    emoji: "💐",
    label: "Rose Bouquet",
    img: "/images/rose-bouquet.jpg",
  },
  {
    cat: "magazine",
    emoji: "📖",
    label: "Magazine Book",
    img: "/images/magazine.jpg",
  },
  {
    cat: "accessory",
    emoji: "💎",
    label: "Accessory Bouquet",
    img: "/images/hero.jpg",
  },
  {
    cat: "photo-ring",
    emoji: "💍",
    label: "Photo Ring",
    img: "/images/ring.jpg",
  },
];

/* Responsive photos: built-in /images/ photo වලට mobile වලට ගැලපෙන -480.jpg variant එකත්
   එකට දානවා (browser එක screen size එකට ගැලපෙන එක තෝරනවා — quality දෙකේම රැකෙනවා).
   Upload කරපු photos (/uploads/) වලට srcset නැහැ — ඒවා already optimized. */
const SRCSET_480 = "-480.jpg";
const srcSetFor = (src = "") =>
  typeof src === "string" &&
  src.startsWith("/images/") &&
  !src.includes("brand-logo") &&
  /\.jpg$/i.test(src)
    ? `${src.replace(/\.jpg$/i, SRCSET_480)} 480w, ${src} 800w`
    : undefined;
/* variant file එක නැත්නම් original photo එකට auto-fallback වෙනවා (break වෙන්නේ නැහැ) */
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
  if (good) t.src = good + "?fbk=1"; // original photo එක force-load කරනවා
};

// tile photo is fixed (t.img) so editing products never changes this grid
function PhotoTile({
  t,
  p,
  onwards = null,
  onPick,
  wide = false,
  className = "",
}) {
  return (
    <button
      type="button"
      onClick={() => onPick((p && p.category) || t.cat, true)}
      className={`tilt shine group relative overflow-hidden rounded-[1.7rem] border border-brand/10 shadow-[0_14px_35px_rgba(233,30,99,.13)] cursor-pointer text-left ${className}`}
      aria-label={`Shop ${t.label}`}
    >
      <img
        src={t.img}
        srcSet={srcSetFor(t.img)}
        sizes={
          wide
            ? "(max-width:640px) 92vw, 720px"
            : "(max-width:640px) 46vw, 360px"
        }
        onError={imgFallback}
        alt={t.label}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div
        className={`absolute inset-0 flex flex-col justify-end p-4 sm:p-5 ${wide ? "bg-gradient-to-r from-[#4a0a24]/80 via-[#4a0a24]/25 to-transparent" : "bg-gradient-to-t from-[#4a0a24]/80 via-transparent to-transparent"}`}
      >
        <b className="text-white font-serif text-base sm:text-xl leading-tight">
          {t.emoji} {t.label}
        </b>
        {onwards != null && (
          <span className="text-blush2 text-xs sm:text-sm font-bold">
            {formatPrice(onwards)} onwards →
          </span>
        )}
      </div>
    </button>
  );
}

export default function BentoShowcase({
  products = [],
  categories = null,
  onPick = () => {},
}) {
  const videoRef = useRef(null);

  /* Video: පේන්න තියෙද්දි play, නැති වෙද්දි pause — නැත්නම් phone browser එක හිර වෙනවා */
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const play = () => {
      v.play().catch(() => {});
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !document.hidden) play();
        else v.pause();
      },
      { threshold: 0.12 },
    );
    io.observe(v);

    const onVis = () => {
      if (document.hidden) v.pause();
      else {
        const r = v.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) play();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const tileFor = (t) =>
    products.find((p) => p.category === t.cat) ||
    (t.cat === "photo-ring"
      ? products.find((p) => (p.category || "").includes("ring"))
      : null) ||
    null;
  // Photo Ring tile එක පෙන්නන්නේ admin එකෙන් ඒ category එක හදලා තියෙනවා නම් විතරයි
  const showRing =
    !categories ||
    categories.some(
      (c) =>
        (c.id || "").includes("ring") ||
        (c.name || "").toLowerCase().includes("ring"),
    ) ||
    products.some((p) => (p.category || "").includes("ring"));
  const catFor = (t) =>
    (categories || []).find((c) => c.id === t.cat) ||
    (t.cat === "photo-ring"
      ? (categories || []).find(
          (c) =>
            (c.id || "").includes("ring") ||
            (c.name || "").toLowerCase().includes("ring"),
        )
      : null) ||
    null;
  const tile = (i, props = {}) => {
    const t = TILES[i];
    const p = tileFor(t);
    const cat = catFor(t);
    const onwards =
      cat && cat.onwardsPrice != null
        ? Number(cat.onwardsPrice)
        : p
          ? Number(p.price)
          : null;
    return (
      <PhotoTile
        key={t.cat}
        t={t}
        p={p}
        onwards={onwards}
        onPick={onPick}
        {...props}
      />
    );
  };

  return (
    <section
      id="showcase"
      className="px-[5%] py-24 bg-gradient-to-b from-white to-blush/50"
    >
      <div className="text-center mb-12 reveal">
        <div className="inline-block bg-blush text-brand px-4 py-1.5 rounded-full font-bold text-xs tracking-wide mb-4">
          🎬 MADE WITH LOVE
        </div>
        <h2 className="font-serif text-4xl text-ink mb-3">
          Watch the <em className="grad-text italic">Magic</em> Happen ✨
        </h2>
        <p className="text-muted">
          Every gift is handmade with love — watch how your bouquet is made
        </p>
        <div className="w-[70px] h-1 bg-gradient-to-r from-brand to-gold rounded-full mx-auto mt-4" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 max-w-6xl mx-auto">
        {/* main video — bouquet-making.mp4 (only video). Screen eke nathi wita pause. */}
        <div className="tilt shine group relative overflow-hidden rounded-[1.7rem] border border-brand/10 shadow-[0_16px_40px_rgba(233,30,99,.15)] col-span-2 row-span-2 h-[320px] sm:h-[420px] lg:h-full lg:min-h-[440px]">
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload="metadata"
            poster="/images/hero.jpg"
            className="absolute inset-0 w-full h-full object-cover"
            aria-label="Bouquet making video"
          >
            <source src="/videos/bouquet-making.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-t from-[#4a0a24]/85 via-[#4a0a24]/15 to-transparent pointer-events-none" />
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 bg-white/95 text-brand text-[.65rem] font-extrabold tracking-wide px-3 py-1.5 rounded-full shadow">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />{" "}
            HANDMADE PROCESS
          </span>
          <span className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/95 text-brand flex items-center justify-center shadow text-sm pointer-events-none">
            ▶
          </span>
          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 pointer-events-none">
            <b className="font-serif text-white text-lg sm:text-2xl block leading-tight">
              Watch Your Bouquet Being Made 🌹
            </b>
            <span className="text-blush2 text-xs sm:text-sm font-semibold">
              Made fresh, just for you — step by step 💐
            </span>
          </div>
        </div>

        {tile(5, {
          wide: true,
          className: "col-span-2 h-[180px] sm:h-[200px] lg:h-[210px]",
        })}
        {tile(0, { className: "h-[180px] sm:h-[200px] lg:h-[210px]" })}
        {tile(1, { className: "h-[180px] sm:h-[200px] lg:h-[210px]" })}
        {tile(4, {
          wide: true,
          className: "col-span-2 h-[190px] sm:h-[220px] lg:h-[230px]",
        })}
        {tile(2, { className: "h-[170px] sm:h-[200px] lg:h-[230px]" })}
        {tile(3, { className: "h-[170px] sm:h-[200px] lg:h-[230px]" })}
        {tile(6, { className: "h-[170px] sm:h-[200px] lg:h-[230px]" })}
        {tile(7, { className: "h-[170px] sm:h-[200px] lg:h-[230px]" })}
        {showRing &&
          tile(8, { className: "h-[170px] sm:h-[200px] lg:h-[230px]" })}

        {/* see all gifts tile */}
        <a
          href="#shop"
          className={`group relative overflow-hidden rounded-[1.7rem] bg-gradient-to-br from-brand via-brand2 to-[#ff7aa5] shadow-[0_16px_40px_rgba(233,30,99,.3)] ${showRing ? "" : "col-span-2"} h-[170px] sm:h-[200px] lg:h-[230px] flex flex-col items-center justify-center text-center p-4`}
        >
          <span className="text-3xl mb-2 inline-block">🎁</span>
          <b className="text-white font-serif text-lg sm:text-xl leading-tight">
            See All Gifts
          </b>
          <span className="text-white/85 text-xs sm:text-sm font-semibold mt-1 group-hover:translate-x-1 transition-transform">
            Shop now →
          </span>
        </a>
      </div>
    </section>
  );
}
