const PRODUCTS = [
  {id:"woven-hearts", name:"Woven Hearts Earrings", cat:"earrings", price:3500, img:"assets/woven-hearts.jpg", blurb:"🎀 Woven gold hearts, perfect for everyday elegance."},
  {id:"pine-heart", name:"Pine Heart Stainless Steel Earring", cat:"earrings", price:3500, img:"assets/pine-heart-1.jpg", blurb:"Perfect for everyday wear and elegance."},
  {id:"everyday-heart", name:"Everyday Elegance Heart Earrings", cat:"earrings", price:3500, img:"assets/everyday-heart.jpg", blurb:"From the Everyday Elegance collection."},
  {id:"everyday-shell", name:"Shell Heart Earrings", cat:"earrings", price:3500, img:"assets/everyday-shell.jpg", blurb:"Ribbed gold shell hearts that catch the light."},
  {id:"cairo-bloom", name:"Cairo Bloom Set", cat:"sets", price:6000, img:"assets/cairo-bloom-1.jpg", blurb:"Gold bloom necklace and matching earrings."},
  {id:"tropical", name:"Tropical Set", cat:"sets", price:5800, img:"assets/tropical-1.jpg", blurb:"A tropical gold set for sunny, confident days."},
  {id:"ocean", name:"Ocean / Starfish Set", cat:"sets", price:6000, img:"assets/ocean-set.jpg", blurb:"Ocean-inspired gold set with starfish detail."},
  {id:"leaf-set", name:"Leaf Pendant Set", cat:"sets", price:null, img:"assets/leaf-set.jpg", blurb:"Gold leaf pendant necklace with matching earrings. Ask for price."},
  {id:"heart-link", name:"Heart Link Necklace", cat:"necklaces", price:null, img:"assets/heart-link.jpg", blurb:"Gold heart-link necklace. Ask for price."},
  {id:"love-pendants", name:"LOVE Heart Pendants", cat:"necklaces", price:null, img:"assets/love-pendants.jpg", blurb:"Textured, woven, ribbed and filigree gold hearts. Ask for price."},
  {id:"bangles", name:"Gold Bangles", cat:"bangles", price:null, img:"assets/bangles-stand.jpg", blurb:"Ornate gold and silver bangles — gorgeoussss. Ask for price."},
  {id:"bangles-customer", name:"Bangles — Customer Cam", cat:"bangles", price:null, img:"assets/bangles-customer.jpg", blurb:"As worn by a Riike Allure customer. Could be yours too."},
];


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
      <div class="card-art"><img src="${p.img}" alt="${p.name} — Riike Allure" loading="lazy"></div>
      <div class="card-body">
        <span class="card-cat">${p.cat}</span>
        <h3>${p.name}</h3><p>${p.blurb}</p>
        <div class="card-row">
          <span class="price">${p.price?money(p.price):"Price on request"}</span>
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
      <div><strong>${p.name}</strong><span>${p.price?money(p.price):"Price on request"}</span>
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
    document.getElementById("copyNote").textContent="Copied — paste it on WhatsApp or in your Instagram DM to @riike_allure.";
  }catch{document.getElementById("copyNote").textContent=orderMessage();}
});
document.getElementById("sendOrder").addEventListener("click",e=>{
  e.currentTarget.href="https://wa.me/2348132075402?text="+encodeURIComponent(orderMessage());
});

render(); renderCart();

// 3D tilt on product cards (follows the pointer, with a light glare)
const finePointer=window.matchMedia("(pointer:fine)").matches;
if(finePointer){
  document.addEventListener("pointermove",e=>{
    const card=e.target.closest(".card");
    document.querySelectorAll(".card.tilting").forEach(c=>{
      if(c!==card){c.classList.remove("tilting");c.style.transform="";}
    });
    if(!card) return;
    const r=card.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
    card.classList.add("tilting");
    card.style.transform=`rotateY(${(x-.5)*16}deg) rotateX(${(.5-y)*12}deg) translateY(-6px)`;
    card.style.setProperty("--mx",(x*100)+"%");
    card.style.setProperty("--my",(y*100)+"%");
  });
  document.addEventListener("pointerleave",()=>{
    document.querySelectorAll(".card.tilting").forEach(c=>{c.classList.remove("tilting");c.style.transform="";});
  },true);
}
