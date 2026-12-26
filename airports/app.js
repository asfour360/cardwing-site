/* Airports page (EN and FR share this file). Strings come from window.AP on each page. */
(async()=>{
const {T,C,I}=window.AP;
const $=s=>document.querySelector(s);
const status=$('#ap-status'),input=$('#ap-search'),list=$('#ap-list'),tabsEl=$('.ap-tabs'),panel=$('.ap-panel'),sub=$('.ap-sub'),grab=$('.ap-grab');
const vBrowse=$('#ap-browse'),vDetails=$('#ap-details'),vCards=$('#ap-cardview'),cardBtn=$('.ap-cardbtn');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]??'');
const keys=['NA','EU','AS','ME','AF','SA','OC'];const contOf=c=>{for(const k in C)if(C[k].includes(c))return k;return 'AS'};
const rm=matchMedia('(prefers-reduced-motion: reduce)');let reduce=rm.matches;rm.addEventListener?.('change',e=>reduce=e.matches);
const mobile=()=>innerWidth<=760;
let PR=new Map(),PRX=[],all=[],map,markers=new Map(),cur='ALL',wx=new Map(),cards=[],checkedOn='',card=null,shown=[];
const MAP_PROVIDERS=new Set();
status.textContent=T.loading;

/* ---------- Bottom sheet (phones) ---------- */
let snap='half';
const snaps=()=>{const H=innerHeight;return{peek:Math.min(178,Math.round(H*.3)),half:Math.round(H*.5),full:H-72}};
function setSheet(s,instant){if(!mobile()){panel.style.height='';panel.dataset.snap='';return}snap=s;panel.dataset.snap=s;if(instant)panel.classList.add('is-dragging');panel.style.height=snaps()[s]+'px';if(instant)requestAnimationFrame(()=>panel.classList.remove('is-dragging'));grab.setAttribute('aria-expanded',String(s==='full'))}
let drag=null,swallow=false;
panel.addEventListener('pointerdown',e=>{if(!mobile()||e.button>0)return;if(!e.target.closest('.ap-grab,.ap-top,.ap-dtop'))return;if(e.target.closest('input,a,.ap-back,.ap-clear'))return;const now=performance.now();drag={y:e.clientY,h:panel.getBoundingClientRect().height,ly:e.clientY,lt:now,v:0,moved:false,id:e.pointerId}});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dy=e.clientY-drag.y;if(!drag.moved){if(Math.abs(dy)<6)return;drag.moved=true;panel.classList.add('is-dragging')}
const s=snaps();let h=drag.h-dy;if(h>s.full)h=s.full+(h-s.full)*.25;if(h<s.peek)h=s.peek-(s.peek-h)*.45;panel.style.height=h+'px';const now=performance.now();if(now>drag.lt){drag.v=.7*drag.v+.3*((e.clientY-drag.ly)/(now-drag.lt))}drag.ly=e.clientY;drag.lt=now},{passive:true});
const endDrag=e=>{if(!drag||(e&&e.pointerId!==drag.id))return;const d=drag;drag=null;if(!d.moved)return;swallow=true;setTimeout(()=>swallow=false,350);panel.classList.remove('is-dragging');
const s=snaps(),h=panel.getBoundingClientRect().height,proj=h-d.v*220;
if(!vDetails.hidden&&(h<s.peek-40||(h<s.peek+30&&d.v>.9))){closeDetails(true);return}
const best=['peek','half','full'].reduce((a,k)=>Math.abs(s[k]-proj)<Math.abs(s[a]-proj)?k:a,'half');setSheet(best)};
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
panel.addEventListener('click',e=>{if(swallow){e.stopPropagation();e.preventDefault()}},true);
grab.addEventListener('click',()=>setSheet(snap==='full'?'half':snap==='half'?'full':'half'));
addEventListener('resize',()=>{setSheet(snap,true)});

/* ---------- Data and map ---------- */
try{const r=await Promise.all(Array.from({length:10},(_,i)=>fetch('/airports/part-'+(i+1)+'.json?v=2')));if(r.some(x=>!x.ok))throw 0;all=(await Promise.all(r.map(x=>x.json()))).flatMap(x=>x.airports);
mapkit.init({authorizationCallback:d=>d(window.AP.token),language:T.loc});
map=new mapkit.Map('ap-map',{colorScheme:dark()?mapkit.Map.ColorSchemes.Dark:mapkit.Map.ColorSchemes.Light,mapType:mapkit.Map.MapTypes.Standard,showsMapTypeControl:false,showsZoomControl:!mobile(),showsScale:mapkit.FeatureVisibility.Hidden,showsCompass:mapkit.FeatureVisibility.Hidden,isRotationEnabled:false,showsPointsOfInterest:false,region:world()})}catch(e){status.textContent=T.fail;return}
/* Apple's map can't zoom out far enough to fit the globe on a small screen, so it opens over the Atlantic there: the Americas and Europe side by side. */
function world(){return new mapkit.CoordinateRegion(mobile()?new mapkit.Coordinate(28,-22):new mapkit.Coordinate(22,10),new mapkit.CoordinateSpan(120,330))}
function dark(){const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches}
new MutationObserver(()=>{if(map)map.colorScheme=dark()?mapkit.Map.ColorSchemes.Dark:mapkit.Map.ColorSchemes.Light}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
try{const pr=await fetch('/airports/prayer-rooms.json').then(r=>r.ok?r.json():null);if(pr){Object.entries(pr.rooms).forEach(([c,r])=>PR.set(c,r));PRX=pr.extra.filter(a=>!all.some(x=>x.code===a.code)).map(a=>Object.assign(a,{k:'NA'}))}}catch(e){}
all.forEach(a=>{a.k=contOf(a.country);a.lounges.forEach(l=>MAP_PROVIDERS.add(l.provider))});all.sort((a,b)=>b.lounges.length-a.lounges.length||a.city.localeCompare(b.city));
const total=all.reduce((n,a)=>n+a.lounges.length,0);sub.textContent=fill(T.sub,{a:all.length.toLocaleString(T.loc),l:total.toLocaleString(T.loc)});
fetch('/airports/cards.json').then(r=>r.ok?r.json():null).then(d=>{if(!d)return;cards=d.cards;checkedOn=d.checkedOn;const saved=localStorage.getItem('cw-ap-card');const c=saved&&cards.find(x=>x.id===saved);if(c)useCard(c,false)}).catch(()=>{});

/* ---------- Helpers ---------- */
const lc=n=>n.toLocaleString(T.loc)+' '+(n===1?T.lounge:T.lounges);
const visible=a=>card?a.lounges.filter(l=>card.P.has(l.provider)&&!(l.chasePartner===false&&card.issuer==='Chase')):a.lounges;
const inScope=()=>card?all.filter(a=>visible(a).length):all;
const group=c=>c===0?'clear':c<=2?'partly':c===3?'cloudy':c<=48?'fog':c<=57?'drizzle':c<=67?'rain':c<=77?'snow':c<=82?'showers':c<=86?'snow':'storm';
const icon=g=>'<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+I[g]+'</svg>';
const cname=c=>c.name.replace(/\s+(US|CAN)$/,'');
const mk=c=>c.market==='CAN'?'CA':'US';
const swatch=c=>c?'<span class="ap-swatch" style="--c1:'+esc(c.color)+';--c2:'+esc(c.color2)+'"></span>':'<span class="ap-swatch all"></span>';
function enter(v,dir){if(reduce)return;v.classList.remove('enter-r','enter-l');void v.offsetWidth;v.classList.add(dir==='l'?'enter-l':'enter-r')}
function show(v,dir){[vBrowse,vDetails,vCards].forEach(x=>x.hidden=x!==v);panel.classList.toggle('in-sub',v!==vBrowse);enter(v,dir)}
function swapStatus(t){status.textContent=t;if(!reduce){status.classList.remove('swap');void status.offsetWidth;status.classList.add('swap')}}

async function loadWx(items){const need=items.filter(a=>!wx.has(a.code)&&a.coordinates);for(let i=0;i<need.length;i+=60){const ch=need.slice(i,i+60);ch.forEach(a=>wx.set(a.code,null));try{const u='https://api.open-meteo.com/v1/forecast?latitude='+ch.map(a=>a.coordinates[0]).join(',')+'&longitude='+ch.map(a=>a.coordinates[1]).join(',')+'&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto';const r=await fetch(u,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw 0;let d=await r.json();if(!Array.isArray(d))d=[d];d.forEach((x,j)=>{const c=x.current;if(c&&Number.isFinite(c.temperature_2m))wx.set(ch[j].code,{t:Math.round(c.temperature_2m),g:group(c.weather_code),w:Math.round(c.wind_speed_10m)})})}catch(e){ch.forEach(a=>wx.delete(a.code))}paintWx()}}
function paintWx(){list.querySelectorAll('.ap-row').forEach(b=>{const w=wx.get(b.dataset.code),el=b.querySelector('.ap-wx');if(w&&!el.dataset.done){el.dataset.done=1;el.innerHTML=icon(w.g)+w.t+'°';el.setAttribute('aria-label',w.t+'°C, '+T.wx[w.g])}});const d=document.getElementById('ap-dwx');if(d){const w=wx.get(d.dataset.code);if(w){d.innerHTML=icon(w.g)+w.t+'°C';document.getElementById('ap-dwx2').textContent=T.wx[w.g]+' · '+T.wind+' '+w.w+' km/h'}}}

function pad(bottomSheet){if(!mobile())return new mapkit.Padding(90,40,40,panel.offsetWidth+40);const s=snaps();const b=bottomSheet!=null?bottomSheet:s[snap];return new mapkit.Padding(Math.round(innerHeight*.16)+60,30,b+16,30)}
function pin(a,i){let el;const m=new mapkit.Annotation(new mapkit.Coordinate(a.coordinates[0],a.coordinates[1]),()=>{el=document.createElement('div');el.className='ap-pin';el.style.setProperty('--d',Math.min(i,40)*12+'ms');el.title=a.code+' · '+a.city;if(sel===a.code)el.classList.add('on');if(cur==='PR'&&!isUS(a))el.classList.add('ca');el.append(document.createElement('i'));if(faaOn(a))el.classList.add('dl');return el},{calloutEnabled:false,clusteringIdentifier:cur==='PR'&&!isUS(a)?'ca':'us',data:{a},size:{width:18,height:18},anchorOffset:new DOMPoint(0,9),displayPriority:mapkit.Annotation.DisplayPriority?.Required??1000});m.addEventListener('select',()=>{select(a);map.selectedAnnotation=null});m.pinEl=()=>el;return m}
let sel=null;
function fitTo(as,min){const la=as.map(a=>a.coordinates[0]),lo=as.map(a=>a.coordinates[1]),n=Math.max(...la),s=Math.min(...la),e=Math.max(...lo),w=Math.min(...lo);map.padding=pad();map.setRegionAnimated(new mapkit.CoordinateRegion(new mapkit.Coordinate((n+s)/2,(e+w)/2),new mapkit.CoordinateSpan(Math.max((n-s)*1.12,min),Math.max((e-w)*1.12,min))),!reduce)}
/* Pins that would overlap become one numbered pin; pressing it zooms in until they split. */
function clusterPin(c){const ms=c.memberAnnotations,as=ms.map(m=>m.data.a);const m=new mapkit.Annotation(c.coordinate,()=>{const el=document.createElement('div');el.className='ap-pin ap-cl'+(c.clusteringIdentifier==='ca'?' ca':'');el.textContent=as.length;el.title=as.length+' '+T.airports;el.append(document.createElement('i'));el._as=as;if(as.some(faaOn))el.classList.add('dl');return el},{calloutEnabled:false,size:{width:30,height:30},anchorOffset:new DOMPoint(0,15),displayPriority:mapkit.Annotation.DisplayPriority?.Required??1000});m.addEventListener('select',()=>{map.selectedAnnotation=null;setTimeout(()=>fitTo(as,.3))});return m}
map.annotationForCluster=clusterPin;

/* ---------- Prayer rooms ---------- */
const FR=String(T.loc||'').startsWith('fr');
const PT=FR?{tab:'Salles de prière',status:'{r} salles · {a} aéroports',head:'Salles de prière et de recueillement',air:'Après la sécurité',land:'Avant la sécurité',unk:'Côté sécurité non précisé',unc:"Non confirmé par l'aéroport",one:'salle',many:'salles'}:{tab:'Prayer rooms',status:'{r} rooms · {a} airports',head:'Prayer and quiet rooms',air:'After security',land:'Before security',unk:'Security side not stated',unc:'Not confirmed by the airport',one:'room',many:'rooms'};
const isUS=a=>a.country==='United States of America';
const roomsLabel=n=>n+' '+(n===1?PT.one:PT.many);
function prItems(){return [...all.filter(a=>PR.has(a.code)),...PRX].sort((a,b)=>PR.get(b.code).length-PR.get(a.code).length||a.city.localeCompare(b.city))}
function roomsHtml(a){const rs=PR.get(a.code);if(!rs)return '';return '<section class="ap-prov ap-rooms'+(isUS(a)?' us':' ca')+'"><h3>'+esc(PT.head)+' · '+rs.length+'</h3>'+rs.map(r=>'<details class="ap-lounge"><summary>'+esc(r.n)+(r.term?'<small>'+esc(r.term)+'</small>':'')+'</summary><div class="ap-lc"><ul class="ap-rlist">'+(r.loc?'<li>'+esc(r.loc)+'</li>':'')+'<li>'+esc(r.s==='airside'?PT.air:r.s==='landside'?PT.land:PT.unk)+'</li>'+(r.h?'<li>'+esc(T.hours)+': '+esc(r.h)+'</li>':'')+(r.f?r.f.split(/;\s*/).map(x=>'<li>'+esc(x)+'</li>').join(''):'')+(r.u?'<li class="ap-unc">'+esc(PT.unc)+'</li>':'')+'</ul></div></details>').join('')+'</section>'}

/* ---------- FAA delays (US airports, free FAA NAS status feed via the faa-status branch) ---------- */
const FT=FR?{none:'Aucun retard',upd:'FAA · à jour à {t}',na:'Statut FAA indisponible',gs:'Arrêt au sol',gsUntil:'Arrêt au sol jusqu’à {t}',dep:'Retards au départ',arr:'Retards à l’arrivée',dl:'Retards',avg:'Retards de {a} en moyenne, jusqu’à {m}',closed:'Fermé',closedUntil:'Fermé jusqu’au {t}',alert:'Alerte FAA',to:'à'}:{none:'No delays',upd:'FAA · updated {t}',na:'FAA status unavailable',gs:'Ground stop',gsUntil:'Ground stop until {t}',dep:'Departure delays',arr:'Arrival delays',dl:'Delays',avg:'Delays average {a}, up to {m}',closed:'Closed',closedUntil:'Closed until {t}',alert:'FAA alert',to:'to'};
let FAA=null,faaState='wait';
const dur=s=>String(s||'').replace(/\s*hours?/gi,FR?' h':' hr').replace(/\s*minutes?/gi,' min').replace(/\s+and\s+/gi,' ').trim();
const RW=FR?{vol:'trafic dense',rwy:'travaux de piste',wx:'météo',eq:'panne d’équipement'}:{vol:'heavy traffic',rwy:'runway work',wx:'weather',eq:'equipment problem'};
const lc1=s=>s.length>1&&s[1]===s[1].toLowerCase()?s[0].toLowerCase()+s.slice(1):s;
const why=s=>{const p=String(s||'').split(/\s*[:\/]\s*/).filter(Boolean);if(!p.length)return '';if(p.some(x=>/^VOL$|volume/i.test(x)))return RW.vol;const i=p.findIndex(x=>/^WX$/i.test(x));if(i>=0)return lc1(p[i+1]||RW.wx);if(p.some(x=>/^RWY$|runway/i.test(x)))return RW.rwy;if(p.some(x=>/^EQ$|equipment/i.test(x)))return RW.eq;const r=p.filter(x=>!/^(TM Initiatives|MIT|MINIT|OTHER|STOP)$/i.test(x));return lc1((r[r.length-1]||'').replace(/\bOPS\b/,'operations'))};
function faaLines(code){const rs=FAA&&FAA.airports[code];if(!rs)return [];const out=new Set();rs.forEach(r=>{const k=String(r.kind||'').toLowerCase(),w=why(r.reason);let t;
if(k.includes('ground stop'))t=r.end_time?fill(FT.gsUntil,{t:r.end_time}):FT.gs;
else if(k.includes('ground delay'))t=r.avg?fill(FT.avg,{a:dur(r.avg),m:dur(r.max||r.avg)}):FT.dl;
else if(k.includes('arrival')||k.includes('departure')){t=(/arr/i.test(r.dir)?FT.arr:/dep/i.test(r.dir)?FT.dep:FT.dl)+(r.min?' '+dur(r.min)+(r.max&&r.max!==r.min?' '+FT.to+' '+dur(r.max):''):'')}
else if(k.includes('closure')){if(!/\bAD AP CLSD(\s+\d{10}-\d{10}(EST)?)?\s*$/i.test(r.reason||''))return;out.add(r.reopen?fill(FT.closedUntil,{t:String(r.reopen).replace(/\.$/,'')}):FT.closed);return}
else t=r.kind||FT.alert;
out.add(t+(w?' · '+w:''))});return [...out]}
const faaOn=a=>isUS(a)&&faaState==='ok'&&faaLines(a.code).length>0;
function faaBody(code){if(faaState==='wait')return '<strong>…</strong>';if(faaState!=='ok')return '<small>'+esc(FT.na)+'</small>';const u='<small>'+esc(fill(FT.upd,{t:new Date(FAA.updated).toLocaleTimeString(T.loc,{hour:'numeric',minute:'2-digit'})}))+'</small>',ls=faaLines(code);return ls.length?'<ul class="ap-faal">'+ls.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>'+u:'<strong>'+esc(FT.none)+'</strong>'+u}
function paintFaa(){shown.forEach(a=>{const m=markers.get(a.code),el=m&&m.pinEl();if(el)el.classList.toggle('dl',faaOn(a))});document.querySelectorAll('.ap-cl').forEach(el=>el.classList.toggle('dl',el._as.some(faaOn)));const d=document.getElementById('ap-faa');if(d)d.innerHTML='<b>'+esc(T.faa)+'</b>'+faaBody(d.dataset.code)}
async function loadFaa(){try{const r=await fetch('https://raw.githubusercontent.com/asfour360/cardwing-site/faa-status/faa.json?t='+Math.floor(Date.now()/3e5),{signal:AbortSignal.timeout(12000)});if(!r.ok)throw 0;const d=await r.json();if(!(Date.now()-Date.parse(d.updated)<27e5))throw 0;FAA=d;faaState='ok'}catch(e){FAA=null;faaState='na'}paintFaa()}

/* ---------- Tabs and list ---------- */
['ALL',...keys].forEach((k,i)=>{const b=document.createElement('button');b.type='button';b.className='ap-tab';b.id='tab-'+k;b.setAttribute('role','tab');b.setAttribute('aria-controls','ap-list');b.setAttribute('aria-selected',String(k===cur));b.tabIndex=k===cur?0:-1;b.innerHTML=esc(k==='ALL'?(FR?'Monde':'World'):T.cont[i-1])+'<span></span>';b.addEventListener('click',()=>pick(k,true));tabsEl.append(b);if(k==='NA'){const p=document.createElement('button');p.type='button';p.className='ap-tab ap-tab-pr';p.id='tab-PR';p.setAttribute('role','tab');p.setAttribute('aria-controls','ap-list');p.setAttribute('aria-selected','false');p.tabIndex=-1;p.innerHTML=esc(PT.tab)+'<span></span>';p.addEventListener('click',()=>pick('PR',true));tabsEl.append(p)}});
function countTabs(){const sc=inScope();['ALL',...keys].forEach(k=>{const n=sc.filter(a=>k==='ALL'||a.k===k).length,b=document.getElementById('tab-'+k);b.querySelector('span').textContent=n;b.classList.toggle('empty',n===0)});const pb=document.getElementById('tab-PR');if(pb)pb.querySelector('span').textContent=prItems().length}
const tabKeys=['ALL','NA','PR',...keys.slice(1)];tabsEl.addEventListener('keydown',e=>{const i=tabKeys.indexOf(cur);let j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?tabKeys.length-1:-9;if(j===-9)return;e.preventDefault();j=(j+tabKeys.length)%tabKeys.length;pick(tabKeys[j],true);document.getElementById('tab-'+tabKeys[j]).focus()});

function fitShown(){if(cur==='ALL'&&!input.value.trim()&&new Set(shown.map(a=>a.k)).size>4){map.padding=pad();map.setRegionAnimated(world(),!reduce);return}fitTo(shown,6)}
function render(items,fit){shown=items;list.innerHTML='';map.removeAnnotations(map.annotations);markers.clear();sel=null;
if(!items.length){const li=document.createElement('li');li.className='ap-empty';li.textContent=card&&!card.P.size?fill(T.cardNone,{p:card.miss.join(', ')}):card&&!input.value.trim()?T.noneHere:T.none;list.append(li);return}
const frag=document.createDocumentFragment();items.forEach((a,i)=>{const n=visible(a).length;const li=document.createElement('li');if(i<16&&!reduce){li.className='in';li.style.setProperty('--i',i)}li.innerHTML='<button type="button" class="ap-row" aria-pressed="false" data-code="'+esc(a.code)+'"><span class="ap-code'+(cur==='PR'&&!isUS(a)?' ca':'')+'">'+esc(a.code)+'</span><span class="ap-names"><span class="ap-city">'+esc(a.city)+'</span><span class="ap-name">'+esc(a.name)+'</span></span><span class="ap-meta"><span class="ap-wx"></span><span class="ap-count">'+(cur==='PR'?esc(roomsLabel(PR.get(a.code).length)):lc(n))+'</span></span></button>';li.firstChild.addEventListener('click',()=>select(a));frag.append(li);markers.set(a.code,pin(a,i));});list.append(frag);map.addAnnotations([...markers.values()]);
if(fit)fitShown();
paintWx();wxSoon()}
let wxT=0;function wxSoon(){clearTimeout(wxT);wxT=setTimeout(()=>{const h=list.clientHeight||600,i=Math.max(0,Math.floor(list.scrollTop/62)-10);loadWx(shown.slice(i,i+Math.ceil(h/62)+30))},180)}
list.addEventListener('scroll',wxSoon,{passive:true});
function scopeLine(items){const l=items.reduce((n,a)=>n+visible(a).length,0);return card?fill(T.cardFor,{n:l.toLocaleString(T.loc),c:cname(card),a:items.length}):items.length+' '+T.airports+' · '+lc(l)}
function pick(k,fit){cur=k;input.value='';if(!vBrowse.hidden||!vDetails.hidden)backToList(false);document.querySelectorAll('.ap-tab').forEach(b=>{const on=b.id==='tab-'+k;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1});if(k==='PR'){const items=prItems(),r=items.reduce((n,a)=>n+PR.get(a.code).length,0);swapStatus(fill(PT.status,{r:r,a:items.length}));render(items,fit);list.scrollTop=0;return}const items=inScope().filter(a=>k==='ALL'||a.k===k);swapStatus(scopeLine(items));render(items,fit);list.scrollTop=0}
input.addEventListener('input',()=>{const q=input.value.trim().toLowerCase();if(!q){pick(cur,true);return}const f=inScope().filter(a=>(a.code+' '+a.name+' '+a.city+' '+a.country).toLowerCase().includes(q));swapStatus(fill(T.results,{n:f.length}));render(f,f.length>0&&f.length<40)});
input.addEventListener('focus',()=>{if(mobile()&&snap!=='full')setSheet('full')});

/* ---------- Airport details ---------- */
const nc=n=>{n=n.toLowerCase();return n.includes('american express')||n.includes('centurion')?'#55B7FF':n.includes('capital one')?'#FF6678':n.includes('priority pass')?'#F2C96B':n.includes('plaza premium')?'#C992F1':n.includes('chase')?'#76B6FF':n.includes('delta')?'#F37B8A':n.includes('united')?'#71B7F5':n.includes('air canada')?'#FF6875':'#A9C9E7'};
function select(a){sel=a.code;list.querySelectorAll('.ap-row').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.code===a.code)));document.querySelectorAll('.ap-pin.on').forEach(p=>p.classList.remove('on'));const m=markers.get(a.code);if(m&&m.pinEl())m.pinEl().classList.add('on');
const target=mobile()?(snap==='peek'?'half':snap==='full'?'half':snap):null;if(target)setSheet(target);
map.padding=pad();map.setRegionAnimated(new mapkit.CoordinateRegion(new mapkit.Coordinate(a.coordinates[0],a.coordinates[1]),new mapkit.CoordinateSpan(.22,.22)),!reduce);
const ls=visible(a),g=new Map();ls.forEach(l=>{const n=l.provider||'Other';if(!g.has(n))g.set(n,[]);g.get(n).push(l)});
vDetails.innerHTML='<div class="ap-dtop"><button type="button" class="ap-back"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'+esc(T.back)+'</button><h2 tabindex="-1">'+esc(a.city)+' · '+esc(a.code)+'</h2><p>'+esc(a.name)+' · '+esc(a.country)+' · '+lc(ls.length)+'</p></div><div class="ap-dbody">'
+(card?'<p class="ap-forcard">'+swatch(card)+'<span>'+esc(fill(T.cardShowing,{c:cname(card)}))+'</span></p>':'')
+'<div class="ap-cards"><div class="ap-card"><b>'+esc(T.wxNow)+'</b><strong id="ap-dwx" data-code="'+esc(a.code)+'">…</strong><small id="ap-dwx2">'+esc(T.wxSrc)+'</small></div>'+(a.country==='United States of America'?'<div class="ap-card ap-faa" id="ap-faa" data-code="'+esc(a.code)+'"><b>'+esc(T.faa)+'</b>'+faaBody(a.code)+'</div>':'<div class="ap-card"><b>'+esc(T.lounges)+'</b><strong>'+ls.length+'</strong><small>'+g.size+' · '+[...g.keys()].slice(0,2).map(esc).join(', ')+'</small></div>')+'</div>'+roomsHtml(a)
+[...g].map(([p,ls])=>'<section class="ap-prov" style="--nc:'+nc(p)+'"><h3>'+esc(p)+' · '+ls.length+'</h3>'+ls.map(l=>'<details class="ap-lounge"><summary>'+esc(l.name)+(l.terminal?'<small>'+esc(l.terminal)+'</small>':'')+'</summary><div class="ap-lc">'+(l.hours&&l.hours.length?'<p>'+esc(T.hours)+': '+l.hours.map(esc).join(' · ')+'</p>':'')+(l.location?'<p>'+esc(l.location)+'</p>':'')+(l.amenities&&l.amenities.length?'<div class="ap-amen">'+l.amenities.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>':'')+(l.restrictions&&l.restrictions.length?'<details><summary>'+esc(T.rules)+'</summary>'+l.restrictions.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>':'')+(/^https:\/\//i.test(l.officialURL||'')?'<p><a href="'+esc(l.officialURL)+'" target="_blank" rel="noopener noreferrer">'+esc(T.official)+' ↗</a></p>':'')+'</div></details>').join('')+'</section>').join('')+'</div>';
const fromDetails=!vDetails.hidden;show(vDetails,'r');if(fromDetails)vDetails.classList.remove('enter-r');vDetails.querySelector('.ap-dbody').scrollTop=0;vDetails.querySelector('h2').focus({preventScroll:true});
if(!wx.get(a.code))loadWx([a]).then(()=>{if(!wx.get(a.code)){const d=document.getElementById('ap-dwx');if(d)d.textContent=T.wxNa}});else paintWx()}
function backToList(anim){if(vBrowse.hidden){show(vBrowse,anim===false?null:'l')}document.querySelectorAll('.ap-pin.on').forEach(p=>p.classList.remove('on'));sel=null}
function closeDetails(fromDrag){const code=vDetails.querySelector('#ap-dwx')?.dataset.code;backToList();if(mobile())setSheet(fromDrag?'peek':'half');if(shown.length&&!input.value.trim())fitShown();const b=list.querySelector('.ap-row[data-code="'+code+'"]');if(b&&!fromDrag)b.focus({preventScroll:false})}
vDetails.addEventListener('click',e=>{if(e.target.closest('.ap-back'))closeDetails()});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!vDetails.hidden)closeDetails();else if(!vCards.hidden){show(vBrowse,'l');cardBtn.querySelector('button').focus()}});

/* ---------- Card picker ---------- */
function paintCardBtn(){cardBtn.classList.toggle('has-card',!!card);cardBtn.innerHTML='<button type="button" class="ap-cb-main" aria-haspopup="true">'+swatch(card)+'<span class="ap-cb-txt"><small>'+esc(T.cardBtn)+'</small>'+esc(card?cname(card):T.cardAll)+'</span>'+(card?'':'<svg class="ap-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>')+'</button>'+(card?'<button type="button" class="ap-clear" aria-label="'+esc(T.cardClear)+'">×</button>':'')}
function useCard(c,go){if(c){const ps=[...new Set(c.access.map(g=>g.p))];c.P=new Set(ps.filter(p=>MAP_PROVIDERS.has(p)));c.miss=ps.filter(p=>!MAP_PROVIDERS.has(p))}card=c||null;try{c?localStorage.setItem('cw-ap-card',c.id):localStorage.removeItem('cw-ap-card')}catch(e){}paintCardBtn();countTabs();
let k=cur;const sc=inScope();if(card&&k!=='ALL'&&sc.length&&!sc.some(a=>a.k===k))k=keys.find(x=>sc.some(a=>a.k===x));pick(k,true)}
function cardRows(q){q=(q||'').trim().toLowerCase();const f=cards.filter(c=>!q||(c.name+' '+c.issuer).toLowerCase().includes(q));if(!f.length)return '<p class="ap-empty">'+esc(T.cardNoMatch)+'</p>';const by=new Map();f.forEach(c=>{if(!by.has(c.issuer))by.set(c.issuer,[]);by.get(c.issuer).push(c)});
return '<button type="button" class="ap-crow" data-id="" aria-pressed="'+(!card)+'">'+swatch(null)+'<span class="ap-crow-t"><b>'+esc(T.cardAll)+'</b><small>'+esc(fill(T.sub,{a:all.length.toLocaleString(T.loc),l:all.reduce((n,a)=>n+a.lounges.length,0).toLocaleString(T.loc)}))+'</small></span></button>'
+[...by].map(([iss,cs])=>'<p class="ap-group">'+esc(iss)+'</p>'+cs.map(c=>{const ps=[...new Set(c.access.map(g=>g.p))];return '<button type="button" class="ap-crow" data-id="'+esc(c.id)+'" aria-pressed="'+(card&&card.id===c.id)+'">'+swatch(c)+'<span class="ap-crow-t"><b>'+esc(cname(c))+'</b><small>'+esc(ps.join(' · '))+'</small></span><span class="ap-mk">'+mk(c)+'</span></button>'}).join('')).join('')}
function openCards(){if(!cards.length)return;const d=checkedOn?new Date(checkedOn+'T12:00:00Z').toLocaleDateString(T.loc,{year:'numeric',month:'long',day:'numeric'}):'';
vCards.innerHTML='<div class="ap-dtop"><button type="button" class="ap-back"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'+esc(T.back)+'</button><h2 tabindex="-1">'+esc(T.cardTitle)+'</h2><p>'+esc(T.cardIntro)+'</p></div><div class="ap-dbody"><label class="ap-sr" for="ap-csearch">'+esc(T.cardSearch)+'</label><input id="ap-csearch" class="ap-field" type="search" placeholder="'+esc(T.cardSearch)+'" autocomplete="off" enterkeyhint="search"><div id="ap-clist" style="margin-top:8px">'+cardRows('')+'</div><p class="ap-cnote">'+esc(fill(T.cardNote,{d}))+'</p></div>';
show(vCards,'r');if(mobile()&&snap!=='full')setSheet('full');vCards.querySelector('h2').focus({preventScroll:true});
const cs=vCards.querySelector('#ap-csearch');cs.addEventListener('input',()=>{vCards.querySelector('#ap-clist').innerHTML=cardRows(cs.value)})}
vCards.addEventListener('click',e=>{if(e.target.closest('.ap-back')){show(vBrowse,'l');cardBtn.querySelector('button').focus();return}const r=e.target.closest('.ap-crow');if(!r)return;const c=r.dataset.id?cards.find(x=>x.id===r.dataset.id):null;show(vBrowse,'l');if(mobile())setSheet('half');useCard(c)});
cardBtn.addEventListener('click',e=>{if(e.target.closest('.ap-clear')){useCard(null);cardBtn.querySelector('.ap-cb-main').focus();return}openCards()});
paintCardBtn();countTabs();setSheet('half',true);pick(cur,true);loadFaa();setInterval(loadFaa,3e5);
})();
