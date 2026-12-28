import { useEffect, useMemo, useState } from "react";
import { CATEGORIES, SEED_PRODUCTS, formatPrice } from "./seed.js";
import { supabase } from "./supabase.js";

const BLANK = {
  name: "",
  category: "bouquet",
  price: "",
  desc: "",
  image: "/images/hero.jpg",
  best: false,
  active: true,
};

const BLANK_REVIEW = {
  name: "",
  product: "",
  rating: 5,
  text: "",
  image: "",
  active: true,
};

function makeId(prefix = "id") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// Fallback: compress image to Base64 data URL if Supabase Storage upload fails
function compressImageToDataUrl(file, maxWidth = 900, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("File read failed"));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function Admin() {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [pwForm, setPwForm] = useState({ next: "", confirm: "" });

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(BLANK);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [toast, setToast] = useState("");
  const [tab, setTab] = useState("products");
  const [categories, setCategories] = useState(CATEGORIES);
  const [reviews, setReviews] = useState([]);
  const [catForm, setCatForm] = useState({
    name: "",
    ico: "🎁",
    image: "",
    onwards: "",
  });
  const [icoDrafts, setIcoDrafts] = useState({});
  const [catImgDrafts, setCatImgDrafts] = useState({});
  const [catOnwardsDrafts, setCatOnwardsDrafts] = useState({});
  const [reviewForm, setReviewForm] = useState(BLANK_REVIEW);
  const [savingReview, setSavingReview] = useState(false);
  const [reviewUploading, setReviewUploading] = useState(false);

  const authed = !!session;
  const adminEmail = session?.user?.email || "";

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  // check & listen to Supabase auth session
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      setProducts((prev) => (prev.length ? prev : SEED_PRODUCTS));
      showToast("⚠️ Supabase load වුණේ නැහැ — sample data පෙන්නනවා");
    } finally {
      setLoading(false);
    }
  }

  async function loadCategories() {
    try {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      if (Array.isArray(data) && data.length) {
        setCategories(
          data.map((c) => ({
            ...c,
            onwardsPrice: c.onwards_price ?? null,
          })),
        );
      }
    } catch {}
  }

  async function loadReviews() {
    try {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      setReviews(Array.isArray(data) ? data : []);
    } catch {
      setReviews([]);
    }
  }

  const catByIdLocal = (id) =>
    categories.find((c) => c.id === id) ||
    CATEGORIES.find((c) => c.id === id) ||
    categories[0] ||
    CATEGORIES[0];

  useEffect(() => {
    if (!authed) return;
    load();
    loadCategories();
    loadReviews();
  }, [authed]);

  async function login(e) {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError("");
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      setPassword("");
    } catch (err) {
      setLoginError(err.message || "Sign in failed");
    } finally {
      setLoginBusy(false);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
  }

  async function changePassword(e) {
    e.preventDefault();
    if (pwForm.next.length < 6) {
      showToast("⚠️ New password එක අවම අකුරු 6ක්වත් ඕනේ");
      return;
    }
    if (pwForm.next !== pwForm.confirm) {
      showToast("⚠️ Password දෙක match වෙන්නේ නැහැ");
      return;
    }
    try {
      const { error } = await supabase.auth.updateUser({
        password: pwForm.next,
      });
      if (error) throw error;
      setPwForm({ next: "", confirm: "" });
      showToast("✅ Password changed!");
    } catch (err) {
      showToast("❌ " + (err.message || "Password change වුණේ නැහැ"));
    }
  }

  const filtered = useMemo(
    () =>
      products.filter((p) => {
        const okCat = catFilter === "all" || p.category === catFilter;
        const q = search.trim().toLowerCase();
        const okSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.desc || "").toLowerCase().includes(q);
        return okCat && okSearch;
      }),
    [products, search, catFilter],
  );

  const stats = useMemo(
    () => ({
      total: products.length,
      active: products.filter((p) => p.active !== false).length,
      best: products.filter((p) => p.best).length,
      cats: new Set(products.map((p) => p.category)).size,
    }),
    [products],
  );

  // upload resized photo directly to Supabase Storage "uploads" bucket (with Base64 fallback)
  function loadPhoto(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({ img, url });
      img.onerror = (e) => {
        URL.revokeObjectURL(url);
        reject(e);
      };
      img.src = url;
    });
  }

  async function compressToBlob(file, maxSide = 1600, quality = 0.85) {
    if (file.size <= 700 * 1024) return file;
    const { img, url } = await loadPhoto(file);
    try {
      const scale = Math.min(
        1,
        maxSide / Math.max(img.naturalWidth, img.naturalHeight),
      );
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);
      return await new Promise((resolve) =>
        canvas.toBlob((blob) => resolve(blob || file), "image/jpeg", quality),
      );
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function uploadToStorage(file, maxSide = 1600, quality = 0.85) {
    try {
      const blob = await compressToBlob(file, maxSide, quality);
      const ext = file.type === "image/png" ? "png" : "jpg";
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage
        .from("uploads")
        .upload(fileName, blob, {
          contentType: blob.type || "image/jpeg",
          upsert: false,
        });
      if (!error) {
        const { data } = supabase.storage
          .from("uploads")
          .getPublicUrl(fileName);
        if (data?.publicUrl) return data.publicUrl;
      }
    } catch {
      // Storage bucket නැත්නම් හෝ permission issue නම් පහළ Base64 fallback එක වැඩ කරනවා
    }

    return await compressImageToDataUrl(file, Math.min(maxSide, 900), 0.82);
  }

  async function onImageFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    setUploading(true);
    try {
      const url = await uploadToStorage(file, 1600, 0.85);
      setEditing((f) => ({ ...f, image: url }));
      showToast("📸 Photo upload වුණා!");
    } catch {
      setUploadError("Photo upload failed. Please try another image.");
      showToast("❌ Photo upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function save(e) {
    e.preventDefault();
    if (!editing.name.trim() || !(Number(editing.price) > 0)) {
      showToast("⚠️ Name එකයි price එකයි ඕනේ");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        id: editing.id || makeId("p"),
        name: editing.name.trim(),
        category: editing.category || "bouquet",
        price: Number(editing.price),
        desc: editing.desc || "",
        image: editing.image || "/images/hero.jpg",
        best: !!editing.best,
        active: editing.active !== false,
        sort_order: editing.id ? (editing.sort_order ?? 0) : products.length,
      };
      const { error } = await supabase
        .from("products")
        .upsert(payload, { onConflict: "id" });
      if (error) throw error;
      await load();
      setShowForm(false);
      setUploadError("");
      showToast("✅ Product saved!");
    } catch (err) {
      showToast("❌ " + (err.message || "Save වුණේ නැහැ"));
    } finally {
      setSaving(false);
    }
  }

  async function remove(p) {
    if (!window.confirm(`"${p.name}" delete කරන්නද?`)) return;
    try {
      const { error } = await supabase.from("products").delete().eq("id", p.id);
      if (error) throw error;
      setProducts((list) => list.filter((x) => x.id !== p.id));
      showToast("🗑️ Deleted");
    } catch {
      showToast("❌ Delete වුණේ නැහැ");
    }
  }

  async function quickToggle(p, key) {
    try {
      const nextVal = key === "active" ? p.active === false : !p[key];
      const { data, error } = await supabase
        .from("products")
        .update({ [key]: nextVal })
        .eq("id", p.id)
        .select()
        .single();
      if (error) throw error;
      setProducts((list) => list.map((x) => (x.id === p.id ? data : x)));
    } catch {
      showToast("❌ Update වුණේ නැහැ");
    }
  }

  async function saveReview(e) {
    e.preventDefault();
    if (!reviewForm.name.trim()) {
      showToast("⚠️ Customer name eka ඕනේ");
      return;
    }
    setSavingReview(true);
    try {
      const payload = {
        id: reviewForm.id || makeId("r"),
        name: reviewForm.name.trim(),
        product: reviewForm.product || "",
        rating: Number(reviewForm.rating) || 5,
        text: reviewForm.text || "",
        image: reviewForm.image || "",
        active: reviewForm.active !== false,
        sort_order: reviewForm.id
          ? (reviewForm.sort_order ?? 0)
          : reviews.length,
      };
      const { error } = await supabase
        .from("reviews")
        .upsert(payload, { onConflict: "id" });
      if (error) throw error;
      setReviewForm(BLANK_REVIEW);
      await loadReviews();
      showToast("✅ Review saved!");
    } catch (err) {
      showToast("❌ " + (err.message || "Review save වුණේ නැහැ"));
    } finally {
      setSavingReview(false);
    }
  }

  async function removeReview(r) {
    if (!window.confirm(`"${r.name}" ගේ review එක delete කරන්නද?`)) return;
    try {
      const { error } = await supabase.from("reviews").delete().eq("id", r.id);
      if (error) throw error;
      await loadReviews();
      showToast("🗑️ Review deleted");
    } catch {
      showToast("❌ Delete වුණේ නැහැ");
    }
  }

  async function toggleReview(r) {
    try {
      const { data, error } = await supabase
        .from("reviews")
        .update({ active: r.active === false })
        .eq("id", r.id)
        .select()
        .single();
      if (error) throw error;
      setReviews((list) => list.map((x) => (x.id === r.id ? data : x)));
    } catch {
      showToast("❌ Update වුණේ නැහැ");
    }
  }

  async function onReviewImageFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setReviewUploading(true);
    try {
      const url = await uploadToStorage(file, 2000, 0.88);
      setReviewForm((f) => ({ ...f, image: url }));
      showToast("📸 Screenshot upload වුණා!");
    } catch {
      showToast("❌ Upload failed");
    } finally {
      setReviewUploading(false);
      e.target.value = "";
    }
  }

  async function addCategory(e) {
    e.preventDefault();
    if (!catForm.name.trim()) {
      showToast("⚠️ Category name eka ඕනේ");
      return;
    }
    try {
      const onwards_price =
        String(catForm.onwards || "").trim() === ""
          ? null
          : parseInt(catForm.onwards, 10) || null;
      const slug =
        catForm.name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || makeId("cat");
      const { error } = await supabase.from("categories").insert({
        id: slug,
        name: catForm.name.trim(),
        ico: catForm.ico.trim() || "🎁",
        image: catForm.image || "",
        onwards_price,
        sort_order: categories.length,
      });
      if (error) throw error;
      await loadCategories();
      setCatForm({ name: "", ico: "🎁", image: "", onwards: "" });
      showToast("✅ Category add වුණා!");
    } catch (err) {
      showToast("❌ " + (err.message || "Category add වුණේ නැහැ"));
    }
  }

  async function removeCategory(c) {
    const usedCount = products.filter((p) => p.category === c.id).length;
    if (usedCount > 0) {
      showToast(
        `⚠️ මේ category එකේ products ${usedCount}ක් තියෙනවා — delete කරන්න බැහැ`,
      );
      return;
    }
    if (!window.confirm(`"${c.name}" category එක delete කරන්නද?`)) return;
    try {
      const { error } = await supabase
        .from("categories")
        .delete()
        .eq("id", c.id);
      if (error) throw error;
      await loadCategories();
      showToast("🗑️ Category deleted");
    } catch (err) {
      showToast("❌ " + (err.message || "Delete වුණේ නැහැ"));
    }
  }

  async function updateCategoryIco(c) {
    const ico = (icoDrafts[c.id] ?? c.ico ?? "🎁").trim().slice(0, 8) || "🎁";
    const image = catImgDrafts[c.id] ?? c.image ?? "";
    const owRaw = catOnwardsDrafts[c.id];
    const onwards_price =
      owRaw === undefined
        ? (c.onwardsPrice ?? null)
        : String(owRaw).trim() === ""
          ? null
          : parseInt(owRaw, 10) || null;
    try {
      const { error } = await supabase
        .from("categories")
        .update({ ico, image, onwards_price })
        .eq("id", c.id);
      if (error) throw error;
      await loadCategories();
      setIcoDrafts((d) => {
        const n = { ...d };
        delete n[c.id];
        return n;
      });
      setCatImgDrafts((d) => {
        const n = { ...d };
        delete n[c.id];
        return n;
      });
      setCatOnwardsDrafts((d) => {
        const n = { ...d };
        delete n[c.id];
        return n;
      });
      showToast(`✅ ${c.name} update වුණා!`);
    } catch (err) {
      showToast("❌ " + (err.message || "Category update වුණේ නැහැ"));
    }
  }

  async function onCatImageFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadToStorage(file, 1600, 0.85);
      setCatForm((f) => ({ ...f, image: url }));
      showToast("📸 Category photo upload වුණා!");
    } catch {
      showToast("❌ Photo upload failed");
    } finally {
      e.target.value = "";
    }
  }

  async function onCatRowImageFile(e, c) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadToStorage(file, 1600, 0.85);
      setCatImgDrafts((d) => ({ ...d, [c.id]: url }));
      showToast("📸 Photo එක තේරුණා — 💾 save කරන්න");
    } catch {
      showToast("❌ Photo upload failed");
    } finally {
      e.target.value = "";
    }
  }

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fff9fb] text-muted font-medium">
        Loading... 🌸
      </div>
    );
  }

  // sign in screen
  if (!authed) {
    return (
      <div className="min-h-screen bg-[linear-gradient(135deg,#fff0f3,#ffe0e9_45%,#fff8e7)] flex items-center justify-center px-4 py-10">
        <div className="bg-white rounded-[2rem] shadow-[0_25px_60px_rgba(233,30,99,.18)] border border-brand/10 max-w-sm w-full p-8 text-center animate-pop">
          <img
            src="/images/brand-logo.jpg"
            alt="FR Creative Design logo"
            className="w-24 h-24 rounded-full object-cover border-4 border-white ring-4 ring-brand/15 mx-auto mb-4 shadow-[0_16px_35px_rgba(233,30,99,.25)]"
          />
          <h1 className="font-serif text-2xl text-ink mb-1">
            Manage Products 🔐
          </h1>
          <p className="text-muted text-sm mb-5">
            FR Creative Design — owner panel
          </p>
          <form onSubmit={login}>
            <label className="lbl text-left" htmlFor="aEmail">
              Email
            </label>
            <input
              id="aEmail"
              type="email"
              className="field"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setLoginError("");
              }}
              autoComplete="username"
              autoFocus
            />
            <label className="lbl text-left" htmlFor="aPw">
              Password
            </label>
            <div className="flex gap-2">
              <input
                id="aPw"
                type={showPw ? "text" : "password"}
                className="field flex-1"
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setLoginError("");
                }}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                aria-label="Show or hide password"
                className="shrink-0 w-[52px] rounded-xl border-2 border-blush2 bg-white text-ink hover:border-brand transition-colors"
              >
                {showPw ? "🙈" : "👁️"}
              </button>
            </div>
            {loginError && (
              <p className="text-red-500 text-sm font-semibold mt-3 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                {loginError}
              </p>
            )}
            <button
              disabled={loginBusy}
              className="w-full mt-5 min-h-[52px] bg-gradient-to-r from-brand to-brand2 text-white font-extrabold py-3.5 rounded-2xl shadow-[0_12px_28px_rgba(233,30,99,.35)] hover:scale-[1.02] active:scale-[.98] transition-transform disabled:opacity-60"
            >
              {loginBusy ? "Signing in..." : "🔐 Sign In"}
            </button>
          </form>
          <p className="text-xs text-muted mt-4">
            Owner account එකෙන් sign in වෙන්න
          </p>
          <a
            href="#/"
            className="inline-block mt-4 text-sm font-semibold text-brand hover:underline"
          >
            ← Back to shop
          </a>
        </div>
      </div>
    );
  }

  // admin panel
  return (
    <div className="min-h-screen bg-[#fff9fb] pb-16">
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-brand/10 shadow-[0_8px_25px_rgba(233,30,99,.07)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-[5%] py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/images/brand-logo.jpg"
              alt="FR Creative Design logo"
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-brand/30 ring-4 ring-brand/10 shrink-0"
            />
            <div className="min-w-0 hidden min-[480px]:block">
              <b className="font-serif text-ink block leading-tight truncate">
                Product Manager
              </b>
              <span className="text-[.68rem] tracking-[3px] text-muted font-semibold">
                FR CREATIVE DESIGN
              </span>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <a
              href="#/"
              className="bg-blush text-brand font-bold text-[.85rem] sm:text-sm px-3.5 sm:px-4 py-2.5 min-h-[44px] inline-flex items-center rounded-full hover:bg-blush2 transition-colors whitespace-nowrap"
            >
              🛍️ Shop
            </a>
            <button
              onClick={logout}
              className="bg-white border-2 border-blush2 text-ink font-bold text-[.85rem] sm:text-sm px-3.5 sm:px-4 py-2.5 min-h-[44px] inline-flex items-center rounded-full hover:border-brand transition-colors whitespace-nowrap"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-[5%] py-6">
        {/* tabs */}
        <div className="flex gap-1.5 bg-white border border-brand/10 rounded-full p-1.5 mb-6 max-w-lg mx-auto shadow-[0_8px_25px_rgba(233,30,99,.07)]">
          {[
            ["products", "🎁 Products"],
            ["reviews", "⭐ Reviews"],
            ["categories", "📂 Categories"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={
                "flex-1 min-h-[46px] rounded-full font-extrabold text-[.8rem] sm:text-sm px-1.5 sm:px-2 transition-all whitespace-nowrap " +
                (tab === key
                  ? "bg-gradient-to-r from-brand to-brand2 text-white shadow-[0_10px_24px_rgba(233,30,99,.35)]"
                  : "text-muted hover:text-brand")
              }
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "products" && (
          <>
            {/* stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {[
                ["🎁 Total Products", stats.total],
                ["✅ Live on Shop", stats.active],
                ["⭐ Best Sellers", stats.best],
                ["📂 Categories Used", stats.cats],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="bg-white border border-brand/10 rounded-3xl p-4 text-center shadow-[0_8px_25px_rgba(233,30,99,.07)]"
                >
                  <b className="font-serif text-2xl text-brand block">{val}</b>
                  <span className="text-xs text-muted font-medium">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            {/* toolbar */}
            <div className="bg-white border border-brand/10 rounded-3xl p-4 shadow-[0_8px_25px_rgba(233,30,99,.07)] mb-6 flex flex-col sm:flex-row gap-3">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="🔍 Search products..."
                className="field flex-1"
              />
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="field sm:w-52"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.ico} {c.name}
                  </option>
                ))}
              </select>
              <button
                onClick={() => {
                  setEditing(BLANK);
                  setUploadError("");
                  setShowForm(true);
                }}
                className="bg-gradient-to-r from-brand to-brand2 text-white font-extrabold px-6 min-h-[48px] rounded-2xl shadow-[0_12px_28px_rgba(233,30,99,.35)] hover:scale-[1.03] active:scale-[.98] transition-transform whitespace-nowrap"
              >
                ＋ Add Product
              </button>
            </div>

            {toast && (
              <div className="mb-5 bg-ink text-white text-sm font-semibold px-5 py-3.5 rounded-2xl shadow-lg animate-pop">
                {toast}
              </div>
            )}

            {/* list */}
            {loading ? (
              <p className="text-center text-muted py-16 font-medium">
                Loading products... 🌸
              </p>
            ) : filtered.length === 0 ? (
              <div className="text-center bg-white border-2 border-dashed border-blush2 rounded-3xl py-16 px-6">
                <div className="text-5xl mb-3">🎁</div>
                <b className="text-ink block mb-1">No products found</b>
                <p className="text-muted text-sm">
                  Try a different search — or add a new product!
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {filtered.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white border border-brand/10 rounded-3xl p-4 shadow-[0_8px_25px_rgba(233,30,99,.06)] flex flex-col sm:flex-row gap-4 animate-pop"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full aspect-[4/3] sm:aspect-auto sm:w-32 sm:h-28 rounded-2xl object-cover sm:shrink-0 border border-brand/10"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <b className="text-ink">{p.name}</b>
                        <span className="bg-blush text-brand text-[.68rem] font-extrabold px-2.5 py-1 rounded-full">
                          {catByIdLocal(p.category).ico}{" "}
                          {catByIdLocal(p.category).name}
                        </span>
                        {p.best && (
                          <span className="bg-gradient-to-r from-gold to-gold2 text-[#4a3400] text-[.64rem] font-extrabold px-2.5 py-1 rounded-full">
                            ⭐ Best Seller
                          </span>
                        )}
                        {p.active === false && (
                          <span className="bg-red-50 text-red-500 border border-red-100 text-[.64rem] font-extrabold px-2.5 py-1 rounded-full">
                            Hidden
                          </span>
                        )}
                      </div>
                      <p className="text-muted text-sm leading-relaxed line-clamp-2 mb-1">
                        {p.desc}
                      </p>
                      <span className="font-extrabold text-brand">
                        {formatPrice(p.price)}
                      </span>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <button
                          onClick={() => {
                            setEditing({ ...p });
                            setUploadError("");
                            setShowForm(true);
                          }}
                          className="min-h-[42px] bg-gradient-to-r from-brand to-brand2 text-white text-sm font-bold px-5 rounded-full hover:scale-105 active:scale-95 transition-transform inline-flex items-center"
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => quickToggle(p, "best")}
                          className={
                            "min-h-[42px] text-sm font-bold px-4 rounded-full border-2 transition-colors " +
                            (p.best
                              ? "bg-gold2/40 border-gold text-[#7a5b00]"
                              : "bg-white border-blush2 text-muted hover:border-gold")
                          }
                        >
                          ⭐ Best
                        </button>
                        <button
                          onClick={() => quickToggle(p, "active")}
                          className={
                            "min-h-[42px] text-sm font-bold px-4 rounded-full border-2 transition-colors " +
                            (p.active !== false
                              ? "bg-green-50 border-green-200 text-green-600"
                              : "bg-white border-blush2 text-muted")
                          }
                        >
                          {p.active !== false ? "✅ Live" : "🚫 Hidden"}
                        </button>
                        <button
                          onClick={() => remove(p)}
                          className="min-h-[42px] text-sm font-bold px-4 rounded-full border-2 border-red-100 bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* account / change password */}
            <div className="bg-white border border-brand/10 rounded-3xl p-6 shadow-[0_8px_25px_rgba(233,30,99,.07)] mt-10 max-w-xl mx-auto text-left">
              <h3 className="font-serif text-lg text-ink mb-1">🔐 Account</h3>
              <p className="text-sm text-muted mb-4">
                Signed in as{" "}
                <b className="text-brand">{adminEmail || "owner"}</b>
              </p>
              <form
                onSubmit={changePassword}
                className="grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end"
              >
                <div>
                  <label className="lbl" htmlFor="newPw">
                    New Password
                  </label>
                  <input
                    id="newPw"
                    type="password"
                    className="field"
                    value={pwForm.next}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, next: e.target.value })
                    }
                    autoComplete="new-password"
                  />
                </div>
                <div>
                  <label className="lbl" htmlFor="confPw">
                    Confirm Password
                  </label>
                  <input
                    id="confPw"
                    type="password"
                    className="field"
                    value={pwForm.confirm}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, confirm: e.target.value })
                    }
                    autoComplete="new-password"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[48px] bg-gradient-to-r from-brand to-brand2 text-white font-bold px-5 rounded-2xl shadow-[0_10px_24px_rgba(233,30,99,.3)] hover:scale-[1.03] active:scale-[.98] transition-transform whitespace-nowrap"
                >
                  Change
                </button>
              </form>
            </div>
          </>
        )}

        {/* reviews tab */}
        {tab === "reviews" && (
          <>
            <div className="bg-white border border-brand/10 rounded-3xl p-6 shadow-[0_8px_25px_rgba(233,30,99,.07)] mb-6 max-w-3xl mx-auto">
              <h3 className="font-serif text-lg text-ink mb-1">
                {reviewForm.id ? "✏️ Edit Review" : "⭐ Add Customer Review"}
              </h3>
              <p className="text-sm text-muted mb-4 leading-relaxed">
                WhatsApp customer feedback <b>screenshot</b> එක upload කරන්න —
                screenshot එකක් නැත්නම් text එක විතරක් දාන්න.
              </p>
              <form onSubmit={saveReview}>
                <label className="lbl" htmlFor="rvName">
                  Customer Name *
                </label>
                <input
                  id="rvName"
                  className="field"
                  placeholder="e.g. Nimal Perera"
                  value={reviewForm.name}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, name: e.target.value })
                  }
                />
                <label className="lbl" htmlFor="rvProduct">
                  Product
                </label>
                <input
                  id="rvProduct"
                  className="field"
                  placeholder="e.g. Rose Bouquet"
                  value={reviewForm.product}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, product: e.target.value })
                  }
                />
                <label className="lbl">Rating</label>
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-label={`${n} stars`}
                      onClick={() =>
                        setReviewForm({ ...reviewForm, rating: n })
                      }
                      className={
                        "text-3xl leading-none transition-transform hover:scale-125 " +
                        (n <= reviewForm.rating ? "text-gold" : "text-blush2")
                      }
                    >
                      {n <= reviewForm.rating ? "★" : "☆"}
                    </button>
                  ))}
                </div>
                <label className="lbl" htmlFor="rvText">
                  Review Text
                </label>
                <textarea
                  id="rvText"
                  rows="3"
                  className="field resize-none"
                  placeholder="Customer ගේ message එක... (screenshot එකක් තියෙනවා නම් මේක optional)"
                  value={reviewForm.text}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, text: e.target.value })
                  }
                />
                <label className="lbl" htmlFor="rvFile">
                  WhatsApp Screenshot 📸
                </label>
                <input
                  id="rvFile"
                  type="file"
                  accept="image/*"
                  onChange={onReviewImageFile}
                  className="field cursor-pointer file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-brand file:px-4 file:py-1.5 file:text-sm file:font-bold file:text-white hover:file:bg-brand2"
                />
                {reviewUploading && (
                  <p className="text-sm text-brand font-semibold mt-2">
                    Uploading screenshot...
                  </p>
                )}
                <label className="lbl" htmlFor="rvUrl">
                  නැත්නම් Image URL
                </label>
                <input
                  id="rvUrl"
                  className="field"
                  placeholder="https://..."
                  value={reviewForm.image}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, image: e.target.value })
                  }
                />
                {reviewForm.image && (
                  <img
                    src={reviewForm.image}
                    alt="Review preview"
                    className="w-full aspect-[4/3] object-contain bg-blush/50 rounded-2xl mt-3 border border-brand/10"
                  />
                )}
                <div className="flex flex-wrap gap-3 mt-6">
                  {reviewForm.id && (
                    <button
                      type="button"
                      onClick={() => setReviewForm(BLANK_REVIEW)}
                      className="flex-1 min-w-[120px] min-h-[52px] rounded-2xl border-2 border-blush2 bg-white font-bold text-ink hover:border-brand transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={savingReview || reviewUploading}
                    className="flex-[2] min-w-[160px] min-h-[52px] rounded-2xl bg-gradient-to-r from-brand to-brand2 text-white font-extrabold shadow-[0_12px_28px_rgba(233,30,99,.35)] hover:scale-[1.02] active:scale-[.98] transition-transform disabled:opacity-60"
                  >
                    {savingReview ? "Saving..." : "💾 Save Review"}
                  </button>
                </div>
              </form>
            </div>

            {toast && (
              <div className="mb-5 bg-ink text-white text-sm font-semibold px-5 py-3.5 rounded-2xl shadow-lg animate-pop max-w-3xl mx-auto">
                {toast}
              </div>
            )}

            {reviews.length === 0 ? (
              <div className="text-center bg-white border-2 border-dashed border-blush2 rounded-3xl py-14 px-6 max-w-3xl mx-auto">
                <div className="text-5xl mb-3">⭐</div>
                <b className="text-ink block mb-1">No reviews yet</b>
                <p className="text-muted text-sm">
                  උඩ form එකෙන් පළවෙනි customer review එක දාන්න!
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4 max-w-3xl mx-auto">
                {reviews.map((r) => (
                  <div
                    key={r.id}
                    className="bg-white border border-brand/10 rounded-3xl p-4 shadow-[0_8px_25px_rgba(233,30,99,.06)] flex gap-4 animate-pop"
                  >
                    {r.image ? (
                      <img
                        src={r.image}
                        alt={`Feedback from ${r.name}`}
                        className="w-20 h-20 min-[400px]:w-24 min-[400px]:h-24 sm:w-28 sm:h-28 rounded-2xl object-cover object-top shrink-0 border border-brand/10"
                      />
                    ) : (
                      <div className="w-20 h-20 min-[400px]:w-24 min-[400px]:h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-brand to-brand2 text-white text-3xl font-extrabold flex items-center justify-center shrink-0">
                        {(r.name || "?").charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <b className="text-ink">{r.name}</b>
                        {r.product && (
                          <span className="text-muted text-xs font-medium">
                            {r.product}
                          </span>
                        )}
                        <span className="text-gold text-sm tracking-wide">
                          {"★".repeat(
                            Math.min(5, Math.max(0, Number(r.rating) || 5)),
                          )}
                        </span>
                        {r.active === false && (
                          <span className="bg-red-50 text-red-500 border border-red-100 text-[.64rem] font-extrabold px-2.5 py-1 rounded-full">
                            Hidden
                          </span>
                        )}
                      </div>
                      <p className="text-muted text-sm leading-relaxed line-clamp-3 mb-3">
                        {r.text || "📸 Screenshot review"}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setReviewForm({ ...r })}
                          className="min-h-[42px] bg-gradient-to-r from-brand to-brand2 text-white text-sm font-bold px-5 rounded-full hover:scale-105 active:scale-95 transition-transform inline-flex items-center"
                        >
                          ✏️ Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleReview(r)}
                          className={
                            "min-h-[42px] text-sm font-bold px-4 rounded-full border-2 transition-colors " +
                            (r.active === false
                              ? "bg-white border-blush2 text-muted"
                              : "bg-green-50 border-green-200 text-green-600")
                          }
                        >
                          {r.active === false ? "🚫 Hidden" : "✅ Live"}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeReview(r)}
                          className="min-h-[42px] text-sm font-bold px-4 rounded-full border-2 border-red-100 bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* categories tab */}
        {tab === "categories" && (
          <>
            <div className="bg-white border border-brand/10 rounded-3xl p-6 shadow-[0_8px_25px_rgba(233,30,99,.07)] mb-6 max-w-3xl mx-auto">
              <h3 className="font-serif text-lg text-ink mb-1">
                📂 Categories
              </h3>
              <p className="text-sm text-muted mb-4 leading-relaxed">
                අලුත් category එකක් හදන්න — shop එකේ chips, category tiles සහ
                product form එකේ automatically පෙන්නනවා. Products තියෙන category
                එකක් delete කරන්න බැහැ.
              </p>
              <form
                onSubmit={addCategory}
                className="flex flex-col sm:flex-row gap-3"
              >
                <input
                  aria-label="Category emoji"
                  className="field sm:w-24 text-center text-xl shrink-0"
                  placeholder="🎁"
                  maxLength="8"
                  value={catForm.ico}
                  onChange={(e) =>
                    setCatForm({ ...catForm, ico: e.target.value })
                  }
                />
                <input
                  aria-label="Category name"
                  className="field flex-1"
                  placeholder="e.g. Cake Gifts"
                  value={catForm.name}
                  onChange={(e) =>
                    setCatForm({ ...catForm, name: e.target.value })
                  }
                />
                <button
                  type="submit"
                  className="min-h-[52px] bg-gradient-to-r from-brand to-brand2 text-white font-extrabold px-6 rounded-2xl shadow-[0_12px_28px_rgba(233,30,99,.35)] hover:scale-[1.02] active:scale-[.98] transition-transform whitespace-nowrap shrink-0"
                >
                  ＋ Add Category
                </button>
              </form>
              <div className="mt-4">
                <span className="lbl" style={{ marginBottom: 8 }}>
                  Symbol එක තෝරන්න — එකක් tap කරන්න 👇
                </span>
                <div className="flex flex-wrap gap-2">
                  {[
                    "🎁",
                    "💐",
                    "🖼️",
                    "☕",
                    "📸",
                    "🍫",
                    "📖",
                    "💍",
                    "🧸",
                    "🍰",
                    "🌹",
                    "🎂",
                    "💎",
                    "🌸",
                  ].map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setCatForm({ ...catForm, ico: e })}
                      aria-label={`Symbol ${e}`}
                      aria-pressed={catForm.ico === e}
                      className={
                        "w-11 h-11 text-2xl rounded-xl border-2 transition-all " +
                        (catForm.ico === e
                          ? "border-brand bg-blush scale-105 shadow-[0_6px_16px_rgba(233,30,99,.25)]"
                          : "border-blush2 bg-white hover:border-brand/50")
                      }
                    >
                      {e}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted mt-2">
                  වෙනත් symbol එකක් ඕන නම් උඩ පළවෙනි කොටුවේ emoji එක paste
                  කරන්නත් පුළුවන්.
                </p>
              </div>
              <div className="mt-4 flex flex-col sm:flex-row gap-4 sm:items-end">
                <div className="shrink-0">
                  <span className="lbl">Category photo (optional)</span>
                  <div className="flex items-center gap-3">
                    {catForm.image ? (
                      <img
                        src={catForm.image}
                        alt="Category"
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-blush2 shadow"
                      />
                    ) : (
                      <span
                        className="w-16 h-16 rounded-2xl bg-blush border-2 border-dashed border-blush2 flex items-center justify-center text-2xl"
                        aria-hidden="true"
                      >
                        🖼️
                      </span>
                    )}
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="catPhoto"
                        className="min-h-[42px] inline-flex items-center justify-center px-4 rounded-full bg-blush text-brand text-sm font-bold border-2 border-blush2 cursor-pointer hover:border-brand/40 transition-colors"
                      >
                        📸 Photo එකක් තෝරන්න
                      </label>
                      <input
                        id="catPhoto"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={onCatImageFile}
                      />
                      {catForm.image && (
                        <button
                          type="button"
                          onClick={() => setCatForm({ ...catForm, image: "" })}
                          className="text-xs font-bold text-red-500"
                        >
                          ✕ Photo අයින් කරන්න
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <label className="lbl" htmlFor="catOnwards">
                    Onwards price (Rs.) — optional
                  </label>
                  <input
                    id="catOnwards"
                    type="number"
                    min="0"
                    inputMode="numeric"
                    className="field"
                    placeholder="e.g. 1500 — අපි 'Rs. 1,500+ onwards' කියලා පෙන්නනවා"
                    value={catForm.onwards}
                    onChange={(e) =>
                      setCatForm({ ...catForm, onwards: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>

            {toast && (
              <div className="mb-5 bg-ink text-white text-sm font-semibold px-5 py-3.5 rounded-2xl shadow-lg animate-pop max-w-3xl mx-auto">
                {toast}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="bg-white border border-brand/10 rounded-2xl p-4 shadow-[0_8px_25px_rgba(233,30,99,.06)] flex flex-col gap-3 animate-pop"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-3xl shrink-0 w-10 text-center">
                        {c.ico || "🎁"}
                      </span>
                      <div className="min-w-0">
                        <b className="text-ink block truncate">{c.name}</b>
                        <span className="text-muted text-xs">
                          {products.filter((p) => p.category === c.id).length}{" "}
                          products
                          {c.onwardsPrice != null
                            ? ` · ${formatPrice(c.onwardsPrice)} onwards`
                            : ""}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        aria-label={`${c.name} symbol`}
                        className="field !w-16 !py-2 px-1 text-center text-xl"
                        maxLength="8"
                        value={icoDrafts[c.id] ?? c.ico ?? "🎁"}
                        onChange={(e) =>
                          setIcoDrafts({ ...icoDrafts, [c.id]: e.target.value })
                        }
                      />
                      <button
                        type="button"
                        aria-label={`Save ${c.name} changes`}
                        title="Save කරන්න"
                        onClick={() => updateCategoryIco(c)}
                        className="min-h-[42px] min-w-[42px] text-base font-bold px-2 rounded-full bg-blush text-brand border-2 border-blush2 hover:border-brand/40 transition-colors"
                      >
                        💾
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${c.name} category`}
                        title="Delete"
                        onClick={() => removeCategory(c)}
                        className="min-h-[42px] min-w-[42px] px-2 rounded-full border-2 border-red-100 bg-red-50 text-red-500 hover:bg-red-100 transition-colors text-base"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 border-t border-blush2/70 pt-3">
                    <label
                      htmlFor={`cat-img-${c.id}`}
                      className="relative shrink-0 cursor-pointer"
                      title="Category photo එක වෙනස් කරන්න"
                    >
                      {(catImgDrafts[c.id] ?? c.image) ? (
                        <img
                          src={catImgDrafts[c.id] ?? c.image}
                          alt={`${c.name} photo`}
                          className="w-14 h-14 rounded-xl object-cover border-2 border-blush2 shadow"
                        />
                      ) : (
                        <span
                          className="w-14 h-14 rounded-xl bg-blush border-2 border-dashed border-blush2 flex items-center justify-center text-xl"
                          aria-hidden="true"
                        >
                          🖼️
                        </span>
                      )}
                      <span
                        className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-brand text-white text-[10px] flex items-center justify-center shadow"
                        aria-hidden="true"
                      >
                        ✎
                      </span>
                    </label>
                    <input
                      id={`cat-img-${c.id}`}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => onCatRowImageFile(e, c)}
                    />
                    <div className="flex-1 min-w-0">
                      <label
                        className="lbl"
                        htmlFor={`cat-ow-${c.id}`}
                        style={{ marginBottom: 4 }}
                      >
                        Onwards price (Rs.)
                      </label>
                      <input
                        id={`cat-ow-${c.id}`}
                        type="number"
                        min="0"
                        inputMode="numeric"
                        className="field !py-2"
                        placeholder="e.g. 1500 (හිස් = auto)"
                        value={catOnwardsDrafts[c.id] ?? c.onwardsPrice ?? ""}
                        onChange={(e) =>
                          setCatOnwardsDrafts({
                            ...catOnwardsDrafts,
                            [c.id]: e.target.value,
                          })
                        }
                      />
                    </div>
                    {(catImgDrafts[c.id] ?? c.image) && (
                      <button
                        type="button"
                        onClick={() =>
                          setCatImgDrafts({ ...catImgDrafts, [c.id]: "" })
                        }
                        className="text-xs font-bold text-red-500 shrink-0"
                      >
                        ✕ Photo
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-muted -mt-1">
                    Photo එක හෝ onwards price එක වෙනස් කලොත් 💾 save කරන්න.
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      {/* add / edit form (Sticky Header + Scrollable Body + Sticky Footer) */}
      {showForm && (
        <div
          className="fixed inset-0 z-[200] bg-[#4a0a24]/70 backdrop-blur-[2px] p-0 sm:p-4 flex items-end sm:items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget && !uploading && !saving)
              setShowForm(false);
          }}
        >
          <form
            onSubmit={save}
            className="bg-white w-full sm:max-w-xl max-h-[94dvh] sm:max-h-[90vh] rounded-t-[1.8rem] sm:rounded-[1.8rem] shadow-2xl border border-brand/15 flex flex-col overflow-hidden animate-pop"
          >
            {/* Sticky Header */}
            <div className="shrink-0 flex items-start justify-between gap-3 px-5 sm:px-7 pt-5 pb-3.5 bg-white border-b border-blush2/70">
              <div className="min-w-0">
                <h2 className="font-serif text-xl sm:text-2xl text-ink">
                  {editing.id ? "✏️ Edit Product" : "🎁 Add New Product"}
                </h2>
                <p className="text-muted text-xs sm:text-sm mt-0.5">
                  Save කරපු ගමන් shop එකේ පෙන්නනවා
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={uploading || saving}
                aria-label="Close"
                className="w-10 h-10 rounded-full bg-blush text-ink flex items-center justify-center hover:rotate-90 transition-transform shrink-0 disabled:opacity-40"
              >
                ✕
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto no-scrollbar px-5 sm:px-7 py-4 space-y-4">
              <div>
                <label className="lbl !mt-0" htmlFor="pName">
                  Product Name *
                </label>
                <input
                  id="pName"
                  className="field"
                  placeholder="e.g. Rose Bouquet"
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="lbl !mt-0" htmlFor="pCat">
                    Category
                  </label>
                  <select
                    id="pCat"
                    className="field bg-white"
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value })
                    }
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.ico} {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="lbl !mt-0" htmlFor="pPrice">
                    Price (Rs.) *
                  </label>
                  <input
                    id="pPrice"
                    type="number"
                    min="0"
                    inputMode="numeric"
                    className="field"
                    placeholder="1500"
                    value={editing.price}
                    onChange={(e) =>
                      setEditing({ ...editing, price: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="lbl !mt-0" htmlFor="pDesc">
                  Description
                </label>
                <textarea
                  id="pDesc"
                  rows="3"
                  className="field resize-none"
                  placeholder="Product ගැන පොඩි විස්තරයක්..."
                  value={editing.desc}
                  onChange={(e) =>
                    setEditing({ ...editing, desc: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="lbl !mt-0" htmlFor="pImg">
                  Photo URL
                </label>
                <input
                  id="pImg"
                  className="field text-sm"
                  placeholder="/images/my-photo.jpg or https://..."
                  value={editing.image}
                  onChange={(e) => {
                    setUploadError("");
                    setEditing({ ...editing, image: e.target.value });
                  }}
                />
              </div>

              {/* Clean Responsive File Uploader */}
              <div>
                <label className="lbl !mt-0">
                  නැත්නම් Phone එකෙන් Photo Upload කරන්න 📸
                </label>
                <div className="mt-1.5 border-2 border-dashed border-blush2 hover:border-brand/50 bg-[#fff9fb] rounded-2xl p-3.5 transition-colors">
                  <div className="flex flex-wrap items-center gap-3">
                    <label
                      htmlFor="pFile"
                      className="cursor-pointer inline-flex items-center gap-2 bg-gradient-to-r from-brand to-brand2 text-white text-sm font-bold px-4 py-2.5 rounded-full shadow-sm hover:opacity-95 active:scale-95 transition-all"
                    >
                      <span>{uploading ? "⏳" : "📤"}</span>
                      <span>{uploading ? "Uploading..." : "Choose Photo"}</span>
                      <input
                        id="pFile"
                        type="file"
                        accept="image/*"
                        onChange={onImageFile}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>
                    <span className="text-xs text-muted font-medium truncate flex-1 min-w-[140px]">
                      {uploading
                        ? "Compressing & uploading..."
                        : editing.image
                          ? "✅ Photo ready"
                          : "JPG, PNG, WEBP supported"}
                    </span>
                  </div>
                  {uploadError && (
                    <p className="mt-2.5 text-xs font-semibold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
                      ⚠️ {uploadError}
                    </p>
                  )}
                </div>
              </div>

              {/* Clean Preview with Remove Button */}
              {editing.image && (
                <div className="relative bg-[#fff9fb] border border-blush2 rounded-2xl p-2 overflow-hidden">
                  <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-white">
                    <img
                      src={editing.image}
                      alt="Preview"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditing({ ...editing, image: "" })}
                    className="absolute top-3.5 right-3.5 bg-white/95 hover:bg-red-50 text-red-500 text-xs font-bold px-2.5 py-1.5 rounded-full shadow border border-red-100 transition-colors"
                  >
                    🗑 Remove
                  </button>
                </div>
              )}

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="flex items-center gap-2.5 font-semibold text-sm text-ink cursor-pointer min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={!!editing.best}
                    onChange={(e) =>
                      setEditing({ ...editing, best: e.target.checked })
                    }
                    className="w-5 h-5 accent-[#e91e63]"
                  />{" "}
                  ⭐ Best Seller badge
                </label>
                <label className="flex items-center gap-2.5 font-semibold text-sm text-ink cursor-pointer min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={editing.active !== false}
                    onChange={(e) =>
                      setEditing({ ...editing, active: e.target.checked })
                    }
                    className="w-5 h-5 accent-[#25d366]"
                  />{" "}
                  Show on shop
                </label>
              </div>
            </div>

            {/* Sticky Footer */}
            <div className="shrink-0 flex gap-3 px-5 sm:px-7 py-4 border-t border-blush2/70 bg-white pb-[max(1rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={saving || uploading}
                className="flex-1 min-h-[50px] rounded-2xl border-2 border-blush2 bg-white font-bold text-ink hover:border-brand transition-colors disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="flex-[2] min-h-[50px] rounded-2xl bg-wa text-white font-extrabold shadow-[0_12px_28px_rgba(37,211,102,.35)] hover:scale-[1.02] active:scale-[.98] transition-transform disabled:opacity-60"
              >
                {saving ? "Saving..." : "💾 Save Product"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
