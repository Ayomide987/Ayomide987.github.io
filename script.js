const projects=[
 {title:"SOC Log Triage Dashboard",status:"lab",cats:["security","backend","frontend"],desc:"Analyst dashboard over 2,363 synthetic auth/web log events: 9 MITRE ATT&CK-mapped detection rules, severity queue, evidence timelines, triage workflow and MTTR metrics.",meta:"Node.js built-ins · 12 alerts from sample data · 24/24 tests incl. false-positive check · GitHub repo pending",links:[]},
 {title:"Secure REST API Starter",status:"lab",cats:["backend","security"],desc:"Zero-dependency Node.js API: scrypt password hashing, 15-minute access tokens, rotating refresh tokens with reuse detection, RBAC, rate limiting, audit log and ownership-scoped CRUD.",meta:"Node.js built-ins · OpenAPI 3.0 · 14/14 automated tests passing · GitHub repo pending",links:[]},
 {title:"Zavaris Security Technologies",status:"in build",cats:["security","backend","frontend"],desc:"Security platform for estates, schools and businesses: camera and drone onboarding, guard-post workflows, alerts and incidents. Software-only, bring-your-own-device model.",meta:"Python · web platform · private repo · live staging, hardware tests ongoing",links:[["Live staging","https://zavaris.onrender.com"]]},
 {title:"Afrprint",status:"in build",cats:["backend","frontend","branding","marketing"],desc:"Merchant print-on-demand platform for Nigeria: hosted stores, partner printing with QC, delivery integration and a subscriber marketplace.",meta:"TypeScript · live website · payments/logistics launch gates remain",links:[["Website","https://afrprint.com"]]},
 {title:"King Prime Unity",status:"shipped",cats:["marketing","branding","frontend"],desc:"Digital agency I founded: websites, paid media, SEO, email, branding and growth systems for clients served remotely from Lagos/Ibadan.",meta:"Agency · kingprimeunity.com · Europe-focused outreach",links:[["Website","https://kingprimeunity.com"]]},
 {title:"NaijaRoof",status:"in build",cats:["mobile","backend","frontend"],desc:"Property platform connecting landlords and realtors to seekers across rent, houses and land, with monthly-rent thinking and a high product standard.",meta:"JavaScript · Android build · private repo · staging",links:[]},
 {title:"MediHome",status:"in build",cats:["mobile","backend","frontend"],desc:"Home-healthcare platform connecting practitioners to patients at home, designed around strong identity checks and trust.",meta:"JavaScript · Android build · private repo · staging · rename under review",links:[]},
 {title:"Ayanfe",status:"in build",cats:["mobile","backend","frontend","branding"],desc:"Global couples app: private shared space, prompts, dates and relationship rituals. MVP live for testing; store launch gates remain.",meta:"JavaScript · public repo · live test build",links:[["GitHub","https://github.com/Ayomide987/ayanfe-app"],["Test build","https://ayanfe-app.onrender.com"]]},
 {title:"Wild Base / WBCN",status:"in build",cats:["conservation","mobile","backend"],desc:"Conservation network and app for Nigerian wildlife: community, field reporting and education, backed by my wildlife research background.",meta:"Android app · conservation network · pre-launch gates remain",links:[]},
 {title:"WildGuard (early build)",status:"lab",cats:["security","conservation","frontend"],desc:"Early public build exploring AI-assisted wildlife and site protection. Kept public as a lab artifact; the product direction now lives in Zavaris and Wild Base.",meta:"HTML · public repo · lab artifact",links:[["GitHub","https://github.com/Ayomide987/WildGuard.ai"]]},
 {title:"Nigerian wildlife manuscripts",status:"in build",cats:["conservation"],desc:"A body of journal manuscripts on Nigerian wildlife, written with senior co-authors and submitted through free subscription-route journals. Submitted is never presented as accepted.",meta:"Research writing · University of Ibadan affiliation",links:[]},
 {title:"Outreach automation experiments",status:"lab",cats:["marketing","backend"],desc:"Public experiments in outreach and growth automation — the tooling side of running campaigns at volume without losing personalisation.",meta:"JavaScript · public repo · lab",links:[["GitHub","https://github.com/Ayomide987/outreach"]]}
];
const wrap=document.getElementById('projects');
function render(f='all'){
 wrap.innerHTML=projects.filter(p=>f==='all'||p.cats.includes(f)).map(p=>`
  <article>
    <span class="tag ${p.status.replace(' ','-')}">${p.status}</span>
    <h3>${p.title}</h3><p>${p.desc}</p><p class="meta">${p.meta}</p>
    ${p.links.length?`<div class="links">${p.links.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`).join('')}</div>`:''}
  </article>`).join('');
}
render();
document.querySelectorAll('.filters button').forEach(b=>b.addEventListener('click',()=>{
 document.querySelectorAll('.filters button').forEach(x=>x.classList.remove('active'));
 b.classList.add('active');render(b.dataset.filter);
}));
document.getElementById('year').textContent=new Date().getFullYear();
