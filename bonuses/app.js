/* Sign-up bonuses page (EN and FR). Offers and referral links load live from the cardwing-data repo,
   the same files the Cardwing app reads; card names come from /bonuses/cards.json (the app's card list).
   Order and rules follow the app's Offers list (1.6): one offer per card, up to 3 featured (referral)
   offers first, then by first-year value; U.S. then Canadian offers. */
(async()=>{
const FR=document.documentElement.lang.toLowerCase().startsWith('fr');
const L=FR?'fr-CA':'en-CA';
const S=FR?{all:'Toutes',us:'États-Unis',ca:'Canada',secUS:'Offres américaines',secCA:'Offres canadiennes',pts:'points',miles:'milles',cash:'{m} en remise',spend:'Dépensez {m} en {n}',month:'{n} mois',months:'{n} mois',noSpend:'Aucune dépense minimale',noFee:'Sans frais annuels',fee:'Frais de {m}',y1:'1re année gratuite',feat:'En vedette',ends:'Faites une demande avant le {d}',apply:'Faire une demande',updated:'Offres vérifiées sur les sites des banques · mises à jour le {d}',disc:'Certains liens sont des liens de parrainage. Cardwing peut recevoir une prime de parrainage si vous faites une demande par notre lien.',none:'Aucune offre pour le moment. Cardwing vérifie souvent les offres des banques.',fail:'Impossible de charger les offres. Réessayez plus tard.',filters:'Filtres des offres'}
:{all:'All',us:'US',ca:'Canada',secUS:'U.S. offers',secCA:'Canadian offers',pts:'points',miles:'miles',cash:'{m} cash back',spend:'Spend {m} in {n}',month:'{n} month',months:'{n} months',noSpend:'No minimum spend',noFee:'No annual fee',fee:'{m} fee',y1:'Year 1 free',feat:'Featured',ends:'Apply before {d}',apply:'Apply',updated:'Offers checked on the banks’ own pages · updated {d}',disc:'Some links are referral links. Cardwing may earn a referral bonus if you apply through our link.',none:'No offers right now. Cardwing checks the banks’ offers often.',fail:'Couldn’t load the offers. Try again later.',filters:'Offer filters'};
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]??'');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const list=$('#bn-list'),chips=$('#bn-chips'),upd=$('#bn-updated');
const RAW='https://raw.githubusercontent.com/asfour360/cardwing-data/main/';
let file,data,cat;
try{[file,data,cat]=await Promise.all([RAW+'offers/signup-offers.json',RAW+'app/data.json','/bonuses/cards.json?v=1'].map(u=>fetch(u,{signal:AbortSignal.timeout(15000)}).then(r=>{if(!r.ok)throw 0;return r.json()})))}catch(e){list.innerHTML='<p class="bn-box bn-empty">'+esc(S.fail)+'</p>';return}
const money=(minor,cur)=>new Intl.NumberFormat(L,{style:'currency',currency:cur,currencyDisplay:'narrowSymbol',maximumFractionDigits:minor%100?2:0}).format(minor/100);
const day=s=>{const d=new Date(s+'T12:00:00Z');return isNaN(d)?null:d};
const fmtDay=d=>d.toLocaleDateString(L,{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'});
const today=new Date().toISOString().slice(0,10);
const maxAge=Math.min(365,Math.max(7,Number(file.maxAgeDays)||45));
const refs=(data&&data.referralLinks)||{},pv=(data&&data.pointValues)||{};
const progName=id=>String(cat.programs[id]||'').replace(/\s+(US|CAN)$/,'');
const best=new Map();
if(file.format==='cardwing-signup-offers'&&file.version===1&&file.enabled!==false)(file.offers||[]).forEach(o=>{
  const c=cat.cards[o.cardID];if(!c)return;const [name,issuer,mk,fee,c1,c2]=c;if(mk!==o.country)return;
  const ck=day(o.checkedOn);if(!ck||o.checkedOn>today||(Date.now()-ck)/864e5>maxAge)return;
  if(o.startsOn&&today<o.startsOn)return;if(o.endsBefore&&today>=o.endsBefore)return;
  const cur=mk==='CA'?'CAD':'USD',b=o.bonus||{};
  const cents=b.unit==='cash'?null:((pv[cur]||{})[b.programID]||1);
  const value=b.unit==='cash'?(b.amountMinor??b.amount??0):Math.round((b.amount||0)*cents);
  const y1fee=o.firstYearFeeWaived?0:(fee||0);
  let link=null;if(o.useReferral!==false&&typeof refs[o.cardID]==='string'&&/^https:\/\//i.test(refs[o.cardID]))link=refs[o.cardID];
  const e={o,id:o.cardID,name,issuer,mk,fee,c1,c2,cur,value,fy:value-y1fee,link};
  const was=best.get(o.cardID);if(!was||e.fy>was.fy)best.set(o.cardID,e)});
const all=[...best.values()];
const sortSec=items=>{const by=[...items].sort((a,b)=>b.fy-a.fy||a.name.localeCompare(b.name,L)||(a.o.id<b.o.id?-1:1));const lead=by.filter(e=>e.link).slice(0,3),ids=new Set(lead.map(e=>e.id));lead.forEach(e=>e.feat=true);by.forEach(e=>{if(!ids.has(e.id))e.feat=false});return [...lead,...by.filter(e=>!ids.has(e.id))]};
const d=day(file.updated);if(d&&upd)upd.textContent=fill(S.updated,{d:fmtDay(d)});
let filter={mk:null,issuer:null};
const markets=['US','CA'].filter(m=>all.some(e=>e.mk===m));
const issuers=[...new Set(all.map(e=>e.issuer).filter(Boolean))].sort((a,b)=>a.localeCompare(b,L));
function bonusText(e){const b=e.o.bonus;if(b.unit==='cash')return fill(S.cash,{m:money(b.amountMinor??b.amount??0,e.cur)});const p=progName(b.programID);return (b.amount||0).toLocaleString(L)+' '+(b.unit==='miles'?S.miles:S.pts)+(p?' · '+p:'')}
function terms(e){const s=e.o.spend||{};const sp=s.minor>0?fill(S.spend,{m:money(s.minor,e.cur),n:fill(s.months===1?S.month:S.months,{n:s.months})}):S.noSpend;if(e.fee==null)return sp;return sp+' · '+(e.fee===0?S.noFee:fill(S.fee,{m:money(e.fee,e.cur)}))}
function row(e){const tags=[];if(e.feat)tags.push(S.feat);if(e.o.firstYearFeeWaived&&e.fee>0)tags.push(S.y1);const end=e.o.endsBefore&&day(e.o.endsBefore);if(end)tags.push(fill(S.ends,{d:fmtDay(end)}));
const inner='<span class="bn-plate" style="--c1:'+esc(e.c1)+';--c2:'+esc(e.c2)+'" aria-hidden="true"></span><span class="bn-txt"><span class="bn-name">'+esc(e.name)+'</span><span class="bn-bonus">'+esc(bonusText(e))+'</span><span class="bn-terms">'+esc(terms(e))+'</span>'+(tags.length?'<span class="bn-tags">'+tags.map(t=>'<span class="bn-tag">'+esc(t)+'</span>').join('')+'</span>':'')+'</span>';
return '<li>'+(e.link?'<a class="bn-row" href="'+esc(e.link)+'" target="_blank" rel="noopener sponsored" aria-label="'+esc(S.apply+': '+e.name+', '+bonusText(e))+'">'+inner+'<svg class="bn-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></a>':'<div class="bn-row">'+inner+'</div>')+'</li>'}
function render(){const items=all.filter(e=>(!filter.mk||e.mk===filter.mk)&&(!filter.issuer||e.issuer===filter.issuer));
if(!items.length){list.innerHTML='<p class="bn-box bn-empty">'+esc(S.none)+'</p>';return}
const secs=['US','CA'].map(m=>[m,sortSec(items.filter(e=>e.mk===m))]).filter(([,r])=>r.length);
list.innerHTML=secs.map(([m,r])=>(secs.length>1||!filter.mk?'<h2 class="bn-sec">'+esc(m==='US'?S.secUS:S.secCA)+'</h2>':'')+'<ul class="bn-box">'+r.map(row).join('')+'</ul>').join('')+(items.some(e=>e.link)?'<p class="bn-note">'+esc(file.disclosure?(FR?file.disclosure.fr:file.disclosure.en):S.disc)+'</p>':'')}
function paintChips(){const c=[['all',S.all,!filter.mk&&!filter.issuer]];if(markets.length>1){c.push(['mk:US','🇺🇸 '+S.us,filter.mk==='US'],['mk:CA','🇨🇦 '+S.ca,filter.mk==='CA'])}if(issuers.length>1)issuers.forEach(i=>c.push(['is:'+i,i,filter.issuer===i]));
chips.setAttribute('aria-label',S.filters);chips.innerHTML=c.map(([k,t,on])=>'<button type="button" class="bn-chip" data-k="'+esc(k)+'" aria-pressed="'+on+'">'+esc(t)+'</button>').join('')}
chips.addEventListener('click',ev=>{const b=ev.target.closest('.bn-chip');if(!b)return;const k=b.dataset.k;if(k==='all')filter={mk:null,issuer:null};else if(k.startsWith('mk:')){const m=k.slice(3);filter.mk=filter.mk===m?null:m}else{const i=k.slice(3);filter.issuer=filter.issuer===i?null:i}paintChips();render()});
if(all.length)paintChips();render();
})();
