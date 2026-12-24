const PRODUCTS = [
  {id:"phoenix", name:"Phoenix Statement Earring", cat:"earrings", price:2500, blurb:"A bold statement earring that finishes any outfit."},
  {id:"sunny", name:"Sunny Statement Earring", cat:"earrings", price:2500, blurb:"Bright, joyful and made to be noticed."},
  {id:"bloom", name:"Bloom Earring", cat:"earrings", price:3500, blurb:"Soft floral elegance for everyday wear."},
  {id:"pandora", name:"Pandora Earrings", cat:"earrings", price:3500, blurb:"A classic pair with a polished, feminine finish."},
  {id:"bow", name:"Bow Steel Earring", cat:"earrings", price:3500, blurb:"Sweet bow detail in a durable steel finish."},
  {id:"mini-bloom", name:"Mini Bloom Steel Earring", cat:"earrings", price:3500, blurb:"The bloom you love, in a delicate mini size."},
  {id:"pine-heart", name:"Pine Heart Earring", cat:"earrings", price:3500, blurb:"A heart with character — romantic, not ordinary."},
  {id:"elixir", name:"Elixir Heart Ring", cat:"rings", price:3000, blurb:"A little heart for your hand, every day."},
  {id:"helix", name:"Helix Drop Ring", cat:"rings", price:3000, blurb:"Sculptural drop design with modern edge."},
  {id:"nova", name:"Nova Ring", cat:"rings", price:3000, blurb:"A star-bright ring that catches the light."},
  {id:"continuum", name:"The Continuum Ring", cat:"rings", price:3000, blurb:"An endless loop — simple, symbolic, elegant."},
  {id:"solis", name:"Solis Statement Ring", cat:"rings", price:3000, blurb:"Sun-inspired statement for confident hands."},
  {id:"bangles", name:"Gold & Silver Bangle Collection", cat:"bangles", price:null, blurb:"Ornate openwork bangles in gold and silver tones. Ask for current styles."},
  {id:"pendants", name:"Gold Heart Pendant Collection", cat:"pendants", price:null, blurb:"Textured, woven, ribbed and filigree hearts. Ask for current styles."},
];

const ART = {
  earrings:`<svg viewBox="0 0 120 120" fill="none" stroke="#b08a3c" stroke-width="4"><circle cx="38" cy="22" r="6"/><path d="M38 28v16"/><circle cx="38" cy="72" r="27"/><circle cx="82" cy="22" r="6"/><path d="M82 28v16"/><circle cx="82" cy="72" r="27"/></svg>`,
  rings:`<svg viewBox="0 0 120 120" fill="none" stroke="#b08a3c" stroke-width="5"><circle cx="60" cy="72" r="32"/><path d="M60 18l16 20H44z" fill="#e8c87a" stroke="none"/><path d="M44 38h32"/></svg>`,
  bangles:`<svg viewBox="0 0 120 120" fill="none" stroke="#b08a3c" stroke-width="5"><circle cx="48" cy="60" r="34"/><circle cx="72" cy="60" r="34" stroke="#c9a45c"/></svg>`,
  pendants:`<svg viewBox="0 0 120 120" fill="none" stroke="#b08a3c" stroke-width="4"><path d="M18 8 Q60 78 102 8" stroke-dasharray="1 6" stroke-linecap="round"/><path d="M60 62c-10-13-30-5-30 9 0 12 15 20 30 30 15-10 30-18 30-30 0-14-20-22-30-9z" stroke-width="5"/></svg>`,
};

const grid=document.getElementById("grid"), empty=document.getElementById("empty"),
  resultCount=document.getElementById("resultCount"), searchEl=document.getElementById("search"),
  sortEl=document.getElementById("sort");
let filter="all";
const cart=new Map(JSON.parse(localStorage.getItem("riike-cart")||"[]"));
const money=n=>"₦"+n.toLocaleString("en-NG");

function visible(){
  const q=searchEl.value.trim().toLowerCase();
  let list=PRODUCTS.filter(p=>(filter==="all"||p.cat===filter)&&(!q||(p.name+" "+p.cat+" "+p.blurb).toLowerCase().includes(q)));
  if(sortEl.value==="low") list=[...list].sort((a,b)=>(a.price??1e9)-(b.price??1e9));
  if(sortEl.value==="high") list=[...list].sort((a,b)=>(b.price??-1)-(a.price??-1));
  if(sortEl.value==="name") list=[...list].sort((a,b)=>a.name.localeCompare(b.name));
  return list;
}
function render(){
  const list=visible();
  grid.innerHTML=list.map(p=>`
    <article class="card">
      <div class="card-art art-${p.cat}">${ART[p.cat]}</div>
      <div class="card-body">
        <span class="card-cat">${p.cat}</span>
        <h3>${p.name}</h3><p>${p.blurb}</p>
        <div class="card-row">
          <span class="price">${p.price?money(p.price):"Ask in DM"}</span>
          <button class="add" data-add="${p.id}" type="button">Add</button>
        </div>
      </div>
    </article>`).join("");
  empty.hidden=list.length>0;
  resultCount.textContent=list.length?`Showing ${list.length} piece${list.length>1?"s":""}`:"";
}
function saveCart(){localStorage.setItem("riike-cart",JSON.stringify([...cart]));}
function cartList(){return [...cart].map(([id,qty])=>({p:PRODUCTS.find(x=>x.id===id),qty})).filter(x=>x.p);}
function renderCart(){
  const items=cartList();
  document.getElementById("cartCount").textContent=items.reduce((s,x)=>s+x.qty,0);
  const box=document.getElementById("cartItems");
  box.innerHTML=items.length?items.map(({p,qty})=>`
    <div class="cart-item">
      <div><strong>${p.name}</strong><span>${p.price?money(p.price):"Price in DM"}</span>
        <div class="qty">
          <button data-dec="${p.id}" type="button" aria-label="Reduce ${p.name}">−</button><span>${qty}</span>
          <button data-inc="${p.id}" type="button" aria-label="Increase ${p.name}">+</button>
        </div>
        <button class="remove" data-remove="${p.id}" type="button">Remove</button>
      </div>
      <strong>${p.price?money(p.price*qty):"—"}</strong>
    </div>`).join("")
    :`<p class="cart-empty">Your selection is empty.<br>Add a piece you love from the shop.</p>`;
  document.getElementById("cartTotal").textContent=money(items.reduce((s,x)=>s+(x.p.price||0)*x.qty,0));
  saveCart();
}
let toastTimer;
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2200);}

document.addEventListener("click",e=>{
  const add=e.target.closest("[data-add]"), inc=e.target.closest("[data-inc]"),
    dec=e.target.closest("[data-dec]"), rem=e.target.closest("[data-remove]"),
    fl=e.target.closest("[data-filter-link]");
  if(add){cart.set(add.dataset.add,(cart.get(add.dataset.add)||0)+1);renderCart();
    toast(PRODUCTS.find(p=>p.id===add.dataset.add).name+" added to your selection");}
  if(inc){cart.set(inc.dataset.inc,cart.get(inc.dataset.inc)+1);renderCart();}
  if(dec){const id=dec.dataset.dec,q=cart.get(id)-1;q<=0?cart.delete(id):cart.set(id,q);renderCart();}
  if(rem){cart.delete(rem.dataset.remove);renderCart();}
  if(fl){setFilter(fl.dataset.filterLink);document.getElementById("shop").scrollIntoView({behavior:"smooth"});}
});
function setFilter(f){filter=f;document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b.dataset.filter===f));render();}
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>setFilter(b.dataset.filter)));
searchEl.addEventListener("input",render); sortEl.addEventListener("change",render);

const drawer=document.getElementById("drawer"), scrim=document.getElementById("scrim");
function openDrawer(o){drawer.classList.toggle("open",o);scrim.hidden=!o;drawer.setAttribute("aria-hidden",String(!o));}
document.getElementById("openCart").addEventListener("click",()=>openDrawer(true));
document.getElementById("closeCart").addEventListener("click",()=>openDrawer(false));
scrim.addEventListener("click",()=>openDrawer(false));
document.addEventListener("keydown",e=>{if(e.key==="Escape")openDrawer(false);});

function orderMessage(){
  const items=cartList();
  if(!items.length) return "Hello Riike Allure! I would love to order from your collection. Please share what is available. Thank you!";
  const lines=items.map(({p,qty})=>`• ${p.name} x${qty}${p.price?" — "+money(p.price*qty):" — please confirm price"}`);
  const total=items.reduce((s,x)=>s+(x.p.price||0)*x.qty,0);
  return `Hello Riike Allure! I would love to order:\n${lines.join("\n")}\nKnown total: ${money(total)}\nPlease confirm availability, delivery and payment. Thank you!`;
}
document.getElementById("copyOrder").addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText(orderMessage());
    document.getElementById("copyNote").textContent="Copied — paste it in your Instagram DM to @riike_allure.";
  }catch{document.getElementById("copyNote").textContent=orderMessage();}
});
document.getElementById("sendOrder").addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText(orderMessage());}catch{}
  toast("Order message copied — paste it in the DM");
});

render(); renderCart();
