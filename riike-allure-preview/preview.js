
(function(){
 const wish=()=>{try{return JSON.parse(localStorage.getItem('riike-wishlist')||'[]')}catch{return[]}};
 const save=w=>localStorage.setItem('riike-wishlist',JSON.stringify(w));
 function paint(){const w=wish();document.querySelectorAll('[data-wish]').forEach(b=>{const on=w.includes(b.dataset.wish);b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);b.textContent=on?'♥':'♡'});
  const c=document.getElementById('wishCount');if(c)c.textContent=w.length;
  const box=document.getElementById('wishlistItems');if(box){const ps=(window.RIIKE_PRODUCTS||[]).filter(p=>w.includes(p.id));
   box.innerHTML=ps.length?ps.map(p=>`<article class="card"><a class="card-art" href="products/${p.id}.html"><img src="https://riikeallure.com/${p.img}" alt="${p.name}">${p.next?`<img class="card-img-next" src="https://riikeallure.com/${p.next}" alt="" aria-hidden="true" loading="lazy">`:''}</a><div class="card-body"><h3><a href="products/${p.id}.html">${p.name}</a></h3><div class="card-row"><span class="price">₦${p.price.toLocaleString()}</span><span><button class="add" data-add="${p.id}">Quick add</button> <button class="add" data-wish="${p.id}">Remove</button></span></div></div></article>`).join(''):'<div class="wishlist-empty"><span class="wish-heart" aria-hidden="true">♡</span><h2>Your wishlist is empty</h2><p>Tap the heart on any piece to save it here.</p><a class="btn btn-gold" href="shop.html">Continue shopping</a></div>';const sg=document.getElementById('wishlistSuggest');if(sg)sg.style.display=ps.length?'none':'';const ct=document.getElementById('wishlistContinue');if(ct)ct.style.display=ps.length?'':'none';}}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-wish]');if(!b)return;let w=wish();const id=b.dataset.wish;w=w.includes(id)?w.filter(x=>x!==id):[...w,id];save(w);paint();});
 // shop filter views: ?filter=under5000|5000to7000|above7000|bestseller|new
 const f=new URLSearchParams(location.search).get('filter'); if(f)window.__riikeView=f; if(f)window.__riikeView=f; if(f)window.__riikeView=f;
 if(f){document.querySelectorAll('.card[data-budget]').forEach(c=>{const show=c.dataset.budget===f||(c.dataset.tags||'').split(' ').includes(f);c.style.display=show?'':'none'});
  const h=document.querySelector('.page-hero h1');if(h)h.textContent={under5000:'Gifts under ₦5,000', '5000to7000':'Gifts ₦5,000 to ₦7,000',above7000:'Gifts above ₦7,000',bestseller:'Bestsellers',new:'New in'}[f]||h.textContent;}
 // recently viewed
 const m=location.pathname.match(/products\/([a-z-]+)\.html/);
 if(m){let r=[];try{r=JSON.parse(localStorage.getItem('riike-recent')||'[]')}catch{} r=[m[1],...r.filter(x=>x!==m[1])].slice(0,5);localStorage.setItem('riike-recent',JSON.stringify(r));}
 const rb=document.getElementById('recentItems');
 if(rb){let r=[];try{r=JSON.parse(localStorage.getItem('riike-recent')||'[]')}catch{} const cur=(location.pathname.match(/products\/([a-z-]+)\.html/)||[])[1];const ps=(window.RIIKE_PRODUCTS||[]).filter(p=>r.includes(p.id)&&p.id!==cur);
  if(!ps.length){const s=rb.closest('section');if(s)s.style.display='none';}
  rb.innerHTML=ps.length?ps.map(p=>`<article class="card"><a class="card-art" href="${location.pathname.includes('/products/')?'':'products/'}${p.id}.html"><img src="https://riikeallure.com/${p.img}" alt="${p.name}">${p.next?`<img class="card-img-next" src="https://riikeallure.com/${p.next}" alt="" aria-hidden="true" loading="lazy">`:''}</a><div class="card-body"><h3>${p.name}</h3><span class="price">₦${p.price.toLocaleString()}</span></div></article>`).join(''):'<p>Pieces you view will appear here.</p>';}

 // product sharing: native sheet on mobile, copy link, WhatsApp fallback for card icon
 async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch{const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch{} ta.remove();return ok}}
 document.addEventListener('click',async e=>{
  const cp=e.target.closest('[data-share-copy]');
  if(cp){const ok=await copyText(cp.dataset.shareCopy);const st=cp.closest('.share-row')?.querySelector('.share-status');if(st)st.textContent=ok?'Link copied.':'Copy this link: '+cp.dataset.shareCopy;return;}
  const nb=e.target.closest('[data-share-native]');if(!nb)return;
  const data={title:nb.dataset.shareTitle,text:nb.dataset.shareText,url:nb.dataset.shareUrl};
  if(navigator.share){try{await navigator.share(data)}catch{}}
  else if(nb.dataset.shareWa){window.open(nb.dataset.shareWa,'_blank','noopener')}
  else{const ok=await copyText(data.url);const st=nb.closest('.share-row')?.querySelector('.share-status');if(st)st.textContent=ok?'Link copied.':'Copy this link: '+data.url;}
 });

 // buy options: Instagram DM (copy order first) + share selection; no card checkout
 async function buyViaInstagram(msg,noteEl){
   const w=window.open('about:blank','_blank');
   const ok=await copyText(msg);
   if(noteEl)noteEl.textContent=ok?'Order copied. Opening Instagram DM to @riike_allure — paste it there to buy.':'Opening Instagram DM to @riike_allure. Copy this order: '+msg;
   if(w){w.opener=null;w.location='https://ig.me/m/riike_allure';}
   else window.open('https://ig.me/m/riike_allure','_blank','noopener');
 }
 const igBtn=document.getElementById('buyInstagram');
 if(igBtn)igBtn.addEventListener('click',()=>buyViaInstagram(window.orderMessage?orderMessage():'Hello Riike Allure! I would love to order.',document.getElementById('copyNote')));
 const shareSel=document.getElementById('shareSelection');
 if(shareSel)shareSel.addEventListener('click',async()=>{
   const msg=window.orderMessage?orderMessage():'';
   if(navigator.share){try{await navigator.share({title:'My Riike Allure selection',text:msg})}catch{}}
   else window.open('https://wa.me/?text='+encodeURIComponent(msg),'_blank','noopener');
 });
 document.querySelectorAll('[data-buy-instagram]').forEach(b=>b.addEventListener('click',()=>{
   const chip=document.querySelector('.variant-chip.active');
   const img=chip?.dataset.img||document.querySelector('.gallery-main img')?.getAttribute('src')||'';
   const photo=img.startsWith('http')?img:'https://riikeallure.com/'+img.replace(/^\.\//,'').replace(/^\.\.\//,'');
   const msg='Hello Riike Allure! I would love to order the '+b.dataset.buyInstagram+(chip?' - Type: '+chip.dataset.variant:'')+' ('+b.dataset.price+'). Photo: '+photo+' Please confirm availability, delivery and payment. Thank you!';
   buyViaInstagram(msg,b.closest('.buy-options')?.querySelector('.buy-note'));
 }));
 paint();
 // sticky buy follows chosen variant + photo
 const sb=document.querySelector('.sticky-buy a');
 if(sb){document.body.classList.add('has-sticky');const upd=()=>{const chip=document.querySelector('.variant-chip.active');const name=document.querySelector('h1')?.textContent.trim()||'';const img=chip?.dataset.img||document.querySelector('.gallery-main img')?.getAttribute('src')||'';const photo=img.startsWith('http')?img:'https://riikeallure.com/'+img.replace(/^\.\//,'');sb.href='https://wa.me/2348132075402?text='+encodeURIComponent('Hello Riike Allure! I would love to order the '+name+(chip?' - Type: '+chip.dataset.variant:'')+'. Photo: '+photo);};upd();document.addEventListener('click',e=>{if(e.target.closest('.variant-chip'))setTimeout(upd,50)});}
 // mega menu tap/keyboard toggle on mobile
 document.querySelectorAll('.mega > a,.help-menu > a').forEach(a=>{
  const cls=a.parentElement.classList.contains('help-menu')?'help-open':'mega-open';
  a.setAttribute('aria-haspopup','true');a.setAttribute('aria-expanded','false');
  a.addEventListener('click',e=>{if(innerWidth<=900){e.preventDefault();const was=document.body.classList.contains(cls);document.body.classList.remove('mega-open','help-open');if(!was)document.body.classList.add(cls);document.querySelectorAll('.mega > a,.help-menu > a').forEach(x=>x.setAttribute('aria-expanded',x===a&&!was));}});});
})();
