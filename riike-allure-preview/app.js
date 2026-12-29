// Riike Allure store: selection cart (localStorage, works on every page),
// shop filter/search/sort, product gallery thumbnails, mobile menu, 3D card tilt.
// Cart lines are keyed by product + variant/type, and store the variant photo,
// so the selection drawer and the WhatsApp order show exactly what was picked.
const ROOT = window.RIIKE_ROOT || "";
const PRODUCTS = window.RIIKE_PRODUCTS || [];
const SITE = "https://riikeallure.com/";
const money = n => "₦" + n.toLocaleString("en-NG");
const escHtml = s => String(s).replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// variants in products.js are {name, img}; tolerate plain strings too
function variantList(p) {
  return (p.variants || []).map(v =>
    typeof v === "string" ? { name: v, img: p.img } : v);
}
function defaultVariant(p) {
  const vs = variantList(p);
  return vs.length ? vs[0] : { name: "", img: p.img };
}
function cartKey(id, variant) { return id + "::" + (variant || ""); }

// Load cart, migrating old entries ([productId, qty]) to the new shape
// ([key, {id, variant, img, qty}]) without crashing on bad data.
function loadCart() {
  let raw = [];
  try { raw = JSON.parse(localStorage.getItem("riike-cart") || "[]"); } catch { raw = []; }
  const map = new Map();
  if (!Array.isArray(raw)) return map;
  for (const entry of raw) {
    if (!Array.isArray(entry) || entry.length < 2) continue;
    const [k, v] = entry;
    if (typeof v === "number") {           // old format: [id, qty]
      const p = PRODUCTS.find(x => x.id === k);
      if (!p || !(v > 0)) continue;
      const d = defaultVariant(p);
      map.set(cartKey(p.id, d.name), { id: p.id, variant: d.name, img: d.img, qty: v });
    } else if (v && typeof v === "object" && v.id) {   // new format
      const p = PRODUCTS.find(x => x.id === v.id);
      if (!p || !(v.qty > 0)) continue;
      const match = variantList(p).find(x => x.name === v.variant);
      const variant = match ? match.name : (v.variant || "");
      const img = v.img || (match ? match.img : p.img);
      map.set(cartKey(p.id, variant), { id: p.id, variant, img, qty: v.qty });
    }
  }
  return map;
}
const cart = loadCart();

function saveCart() { localStorage.setItem("riike-cart", JSON.stringify([...cart])); }
function cartList() {
  return [...cart].map(([key, item]) => ({
    key, p: PRODUCTS.find(x => x.id === item.id),
    variant: item.variant || "", img: item.img, qty: item.qty
  })).filter(x => x.p);
}
function addToCart(id, variant, img) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return null;
  if (variant === undefined || variant === null) {
    const d = defaultVariant(p); variant = d.name; img = d.img;
  }
  if (!img) {
    const match = variantList(p).find(x => x.name === variant);
    img = match ? match.img : p.img;
  }
  const key = cartKey(id, variant);
  const existing = cart.get(key);
  if (existing) existing.qty += 1;
  else cart.set(key, { id, variant, img, qty: 1 });
  renderCart();
  return { p, variant, img };
}
function renderCart() {
  const items = cartList();
  document.getElementById("cartCount").textContent = items.reduce((s, x) => s + x.qty, 0);
  const box = document.getElementById("cartItems");
  box.innerHTML = items.length ? items.map(({ key, p, variant, img, qty }) => `
    <div class="cart-item">
      <img class="cart-thumb" src="https://riikeallure.com/${escHtml(img || p.img)}" alt="${escHtml(p.name)}${variant ? " - " + escHtml(variant) : ""}" loading="lazy">
      <div class="cart-item-body">
        <strong>${escHtml(p.name)}</strong>
        ${variant ? `<span class="cart-variant">Type: ${escHtml(variant)}</span>` : ""}
        <span>${p.price ? money(p.price) + " each" : "Price on request"}</span>
        <div class="qty">
          <button data-dec="${encodeURIComponent(key)}" type="button" aria-label="Reduce ${escHtml(p.name)}${variant ? " " + escHtml(variant) : ""}">−</button><span>${qty}</span>
          <button data-inc="${encodeURIComponent(key)}" type="button" aria-label="Increase ${escHtml(p.name)}${variant ? " " + escHtml(variant) : ""}">+</button>
        </div>
        <button class="remove" data-remove="${encodeURIComponent(key)}" type="button">Remove</button>
      </div>
      <strong class="cart-line-total">${p.price ? money(p.price * qty) : "—"}</strong>
    </div>`).join("")
    : `<p class="cart-empty">Your selection is empty.<br>Add a piece you love from the shop.</p>`;
  document.getElementById("cartTotal").textContent =
    money(items.reduce((s, x) => s + (x.p.price || 0) * x.qty, 0));
  saveCart();
}
let toastTimer;
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

document.addEventListener("click", e => {
  const add = e.target.closest("[data-add]"), inc = e.target.closest("[data-inc]"),
    dec = e.target.closest("[data-dec]"), rem = e.target.closest("[data-remove]"),
    thumb = e.target.closest(".thumb");
  if (add) {
    // On a product page, capture the type the shopper picked. The main
    // product button sits in .product-actions; related-product cards do not,
    // so their Add buttons fall back to the first type, labelled in the cart.
    let variant, img;
    if (add.closest(".product-actions")) {
      const chip = document.querySelector(".variant-chip.active");
      if (chip) {
        variant = chip.dataset.variant;
        img = (chip.dataset.img || "").replace(/^(\.\.\/|\.\/)+/, "");
      }
    }
    const added = addToCart(add.dataset.add, variant, img);
    if (added) toast(added.p.name + (added.variant ? " (" + added.variant + ")" : "") +
      " added to your selection");
  }
  if (inc) {
    const item = cart.get(decodeURIComponent(inc.dataset.inc));
    if (item) { item.qty += 1; renderCart(); }
  }
  if (dec) {
    const key = decodeURIComponent(dec.dataset.dec), item = cart.get(key);
    if (item) { item.qty -= 1; if (item.qty <= 0) cart.delete(key); renderCart(); }
  }
  if (rem) { cart.delete(decodeURIComponent(rem.dataset.remove)); renderCart(); }
  if (thumb) {
    const main = document.getElementById("mainImg");
    if (main) main.src = thumb.dataset.src;
    document.querySelectorAll(".thumb").forEach(t => t.classList.toggle("active", t === thumb));
  }
});

// Drawer
const drawer = document.getElementById("drawer"), scrim = document.getElementById("scrim");
function openDrawer(o) {
  drawer.classList.toggle("open", o); scrim.hidden = !o;
  drawer.setAttribute("aria-hidden", String(!o));
}
document.getElementById("openCart").addEventListener("click", () => openDrawer(true));
document.getElementById("closeCart").addEventListener("click", () => openDrawer(false));
scrim.addEventListener("click", () => openDrawer(false));
document.addEventListener("keydown", e => { if (e.key === "Escape") openDrawer(false); });

function orderMessage() {
  const items = cartList();
  if (!items.length) return "Hello Riike Allure! I would love to order from your collection. Please share what is available. Thank you!";
  const lines = items.map(({ p, variant, img, qty }) =>
    `• ${p.name}${variant ? " - Type: " + variant : ""} x${qty}` +
    `${p.price ? " — " + money(p.price * qty) : " — please confirm price"}\n` +
    `  Photo: ${SITE}${img || p.img}`);
  const total = items.reduce((s, x) => s + (x.p.price || 0) * x.qty, 0);
  return `Hello Riike Allure! I would love to order:\n${lines.join("\n")}\nKnown total: ${money(total)}\nPlease confirm availability, delivery and payment. Thank you!`;
}
document.getElementById("copyOrder")?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(orderMessage());
    document.getElementById("copyNote").textContent =
      "Copied. Paste it on WhatsApp or in your Instagram DM to @riike_allure.";
  } catch { document.getElementById("copyNote").textContent = orderMessage(); }
});
document.getElementById("sendOrder").addEventListener("click", e => {
  e.currentTarget.href = "https://wa.me/2348132075402?text=" + encodeURIComponent(orderMessage());
});

// Mobile menu
const menuBtn = document.getElementById("menuBtn"), navLinks = document.getElementById("navLinks");
if (menuBtn && navLinks) {
  menuBtn.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
}

// Shop filter / search / sort (only where the shop grid exists)
const grid = document.getElementById("grid");
if (grid) {
  const cards = [...grid.querySelectorAll(".card")];
  const searchEl = document.getElementById("search"), sortEl = document.getElementById("sort");
  const empty = document.getElementById("empty"), resultCount = document.getElementById("resultCount");
  let filter = "all";
  function apply() {
    const q = (searchEl.value || "").trim().toLowerCase();
    let shown = cards.filter(c =>
      (filter === "all" || c.dataset.cat === filter) && (!window.__riikeView || c.dataset.budget===window.__riikeView || (c.dataset.tags||"").split(" ").includes(window.__riikeView)) && (!window.__riikeView || c.dataset.budget===window.__riikeView || (c.dataset.tags||"").split(" ").includes(window.__riikeView)) && (!window.__riikeView || c.dataset.budget===window.__riikeView || (c.dataset.tags||"").split(" ").includes(window.__riikeView)) &&
      (!q || c.textContent.toLowerCase().includes(q)));
    if (sortEl.value === "low") shown.sort((a, b) => (a.dataset.price || 1e9) - (b.dataset.price || 1e9));
    if (sortEl.value === "high") shown.sort((a, b) => (b.dataset.price || -1) - (a.dataset.price || -1));
    if (sortEl.value === "name") shown.sort((a, b) => a.dataset.name.localeCompare(b.dataset.name));
    cards.forEach(c => c.style.display = "none");
    shown.forEach(c => { c.style.display = ""; grid.appendChild(c); });
    empty.hidden = shown.length > 0;
    resultCount.textContent = shown.length
      ? `Showing ${shown.length} piece${shown.length > 1 ? "s" : ""}` : "";
  }
  document.querySelectorAll(".filter[data-filter]").forEach(b =>
    b.addEventListener("click", () => {
      filter = b.dataset.filter;
      document.querySelectorAll(".filter[data-filter]").forEach(x =>
        x.classList.toggle("active", x === b));
      apply();
    }));
  searchEl.addEventListener("input", apply);
  sortEl.addEventListener("change", apply);
  apply();
}

renderCart();

// 3D tilt on product cards (follows the pointer, with a light glare)
if (window.matchMedia("(pointer:fine)").matches) {
  document.addEventListener("pointermove", e => {
    const card = e.target.closest(".card");
    document.querySelectorAll(".card.tilting").forEach(c => {
      if (c !== card) { c.classList.remove("tilting"); c.style.transform = ""; }
    });
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.classList.add("tilting");
    card.style.transform = `rotateY(${(x - .5) * 16}deg) rotateX(${(.5 - y) * 12}deg) translateY(-6px)`;
    card.style.setProperty("--mx", (x * 100) + "%");
    card.style.setProperty("--my", (y * 100) + "%");
  });
  document.addEventListener("pointerleave", () => {
    document.querySelectorAll(".card.tilting").forEach(c => {
      c.classList.remove("tilting"); c.style.transform = "";
    });
  }, true);
}

// Mobile autoplay: muted inline videos, play on load + when visible,
// retry on first touch/click, tap-to-play overlay if the browser blocks it.
(function () {
  const videos = [...document.querySelectorAll("video[data-autoplay-video]")];
  if (!videos.length) return;
  function overlayFor(v) {
    const wrap = v.closest(".about-video-wrap");
    return wrap ? wrap.querySelector(".video-play-btn") : null;
  }
  function tryPlay(v) {
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    const btn = overlayFor(v);
    const p = v.play();
    if (p && p.catch) {
      p.then(() => { if (btn) btn.hidden = true; })
       .catch(() => { if (btn) btn.hidden = false; });
    }
  }
  videos.forEach(v => {
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    const btn = overlayFor(v);
    if (btn) btn.addEventListener("click", () => { btn.hidden = true; tryPlay(v); });
    v.addEventListener("playing", () => { if (btn) btn.hidden = true; });
    v.addEventListener("canplay", () => tryPlay(v), { once: true });
    tryPlay(v);
  });
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) tryPlay(e.target);
        else if (!e.target.paused) e.target.pause();
      });
    }, { threshold: 0.25 });
    videos.forEach(v => io.observe(v));
  }
  const retryAll = () => videos.forEach(tryPlay);
  ["pointerdown", "touchstart", "click"].forEach(evt =>
    document.addEventListener(evt, retryAll, { once: true, passive: true }));
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) retryAll();
  });
})();
