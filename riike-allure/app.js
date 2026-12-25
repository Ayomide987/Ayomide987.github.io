// Riike Allure store: selection cart (localStorage, works on every page),
// shop filter/search/sort, product gallery thumbnails, mobile menu, 3D card tilt.
const ROOT = window.RIIKE_ROOT || "";
const PRODUCTS = window.RIIKE_PRODUCTS || [];
const money = n => "₦" + n.toLocaleString("en-NG");
const cart = new Map(JSON.parse(localStorage.getItem("riike-cart") || "[]"));

function saveCart() { localStorage.setItem("riike-cart", JSON.stringify([...cart])); }
function cartList() {
  return [...cart].map(([id, qty]) => ({ p: PRODUCTS.find(x => x.id === id), qty }))
    .filter(x => x.p);
}
function renderCart() {
  const items = cartList();
  document.getElementById("cartCount").textContent = items.reduce((s, x) => s + x.qty, 0);
  const box = document.getElementById("cartItems");
  box.innerHTML = items.length ? items.map(({ p, qty }) => `
    <div class="cart-item">
      <div><strong>${p.name}</strong><span>${p.price ? money(p.price) : "Price on request"}</span>
        <div class="qty">
          <button data-dec="${p.id}" type="button" aria-label="Reduce ${p.name}">−</button><span>${qty}</span>
          <button data-inc="${p.id}" type="button" aria-label="Increase ${p.name}">+</button>
        </div>
        <button class="remove" data-remove="${p.id}" type="button">Remove</button>
      </div>
      <strong>${p.price ? money(p.price * qty) : "—"}</strong>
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
    cart.set(add.dataset.add, (cart.get(add.dataset.add) || 0) + 1); renderCart();
    const p = PRODUCTS.find(x => x.id === add.dataset.add);
    if (p) toast(p.name + " added to your selection");
  }
  if (inc) { cart.set(inc.dataset.inc, cart.get(inc.dataset.inc) + 1); renderCart(); }
  if (dec) {
    const id = dec.dataset.dec, q = cart.get(id) - 1;
    q <= 0 ? cart.delete(id) : cart.set(id, q); renderCart();
  }
  if (rem) { cart.delete(rem.dataset.remove); renderCart(); }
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
  const lines = items.map(({ p, qty }) =>
    `• ${p.name} x${qty}${p.price ? " — " + money(p.price * qty) : " — please confirm price"}`);
  const total = items.reduce((s, x) => s + (x.p.price || 0) * x.qty, 0);
  return `Hello Riike Allure! I would love to order:\n${lines.join("\n")}\nKnown total: ${money(total)}\nPlease confirm availability, delivery and payment. Thank you!`;
}
document.getElementById("copyOrder").addEventListener("click", async () => {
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
      (filter === "all" || c.dataset.cat === filter) &&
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
