
(function(){
 const wish=()=>{try{return JSON.parse(localStorage.getItem('riike-wishlist')||'[]')}catch{return[]}};
 const save=w=>localStorage.setItem('riike-wishlist',JSON.stringify(w));
 function paint(){const w=wish();document.querySelectorAll('[data-wish]').forEach(b=>{const on=w.includes(b.dataset.wish);b.classList.toggle('active',on);b.textContent=on?'♥':'♡'});
  const c=document.getElementById('wishCount');if(c)c.textContent=w.length;
  const box=document.getElementById('wishlistItems');if(box){const ps=(window.RIIKE_PRODUCTS||[]).filter(p=>w.includes(p.id));
   box.innerHTML=ps.length?ps.map(p=>`<article class="card"><a class="card-art" href="products/${p.id}.html"><img src="https://riikeallure.com/${p.img}" alt="${p.name}"></a><div class="card-body"><h3><a href="products/${p.id}.html">${p.name}</a></h3><div class="card-row"><span class="price">₦${p.price.toLocaleString()}</span><span><button class="add" data-add="${p.id}">Quick add</button> <button class="add" data-wish="${p.id}">Remove</button></span></div></div></article>`).join(''):'<p>Your wishlist is empty. Tap the heart on any piece to save it here.</p>';}}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-wish]');if(!b)return;let w=wish();const id=b.dataset.wish;w=w.includes(id)?w.filter(x=>x!==id):[...w,id];save(w);paint();});
 // shop filter views: ?filter=under5000|5000to7000|above7000|bestseller|new
 const f=new URLSearchParams(location.search).get('filter');
 if(f){document.querySelectorAll('.card[data-budget]').forEach(c=>{const show=c.dataset.budget===f||(c.dataset.tags||'').split(' ').includes(f);c.style.display=show?'':'none'});
  const h=document.querySelector('.page-hero h1');if(h)h.textContent={under5000:'Gifts under ₦5,000', '5000to7000':'Gifts ₦5,000 to ₦7,000',above7000:'Gifts above ₦7,000',bestseller:'Bestsellers',new:'New in'}[f]||h.textContent;}
 // recently viewed
 const m=location.pathname.match(/products\/([a-z-]+)\.html/);
 if(m){let r=[];try{r=JSON.parse(localStorage.getItem('riike-recent')||'[]')}catch{} r=[m[1],...r.filter(x=>x!==m[1])].slice(0,5);localStorage.setItem('riike-recent',JSON.stringify(r));}
 const rb=document.getElementById('recentItems');
 if(rb){let r=[];try{r=JSON.parse(localStorage.getItem('riike-recent')||'[]')}catch{} const ps=(window.RIIKE_PRODUCTS||[]).filter(p=>r.includes(p.id));
  rb.innerHTML=ps.length?ps.map(p=>`<article class="card"><a class="card-art" href="${location.pathname.includes('/products/')?'':'products/'}${p.id}.html"><img src="https://riikeallure.com/${p.img}" alt="${p.name}"></a><div class="card-body"><h3>${p.name}</h3><span class="price">₦${p.price.toLocaleString()}</span></div></article>`).join(''):'<p>Pieces you view will appear here.</p>';}
 paint();
})();
