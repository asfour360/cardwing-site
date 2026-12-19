/* Annual fee calculator (EN and FR): the web version of the Cardwing app's Annual fee page (1.6),
   for any card in the app's card list. Same sums: points and cash back on a monthly spending split
   the way most people spend (TypicalSpendMix), plus the credits you'd use at their yearly amount,
   less the annual fee. Points count at the value in Cardwing's data, else 1 cent each ("est."). */
(async()=>{
const root=document.getElementById('fc');if(!root)return;
const FR=document.documentElement.lang.toLowerCase().startsWith('fr');const L=FR?'fr-CA':'en-CA';
const S=FR?{pick:'Carte',choose:'Choisissez une carte',us:'Cartes américaines',ca:'Cartes canadiennes',spend:'Environ combien dépenseriez-vous avec cette carte par mois?',credits:'Crédits que vous utiliseriez',noCredits:'Cette carte n’a pas de crédit avec un montant annuel.',perYear:'{m} par an',earn:'Points et remises',used:'Crédits utilisés',fee:'Frais annuels',net:'Total par an',worth:'Vaut les frais',notWorth:'Ne vaut pas les frais',ahead:'Vous gagnez {m} de plus par an',costs:'La carte vous coûte {m} par an',add:'Ajoutez vos dépenses',sofar:'Pour l’instant {m} par an sans les points',feeUnknown:'Frais annuels pas encore vérifiés',est:'est.',estNote:'Certains points sont comptés à 1 ¢ chacun, faute de valeur dans Cardwing (est.).',fail:'Impossible de charger le calculateur. Réessayez plus tard.',noFee:'Aucuns'}
:{pick:'Card',choose:'Choose a card',us:'U.S. cards',ca:'Canadian cards',spend:'About how much would you put on this card a month?',credits:'Credits you’d use',noCredits:'This card has no credits with a yearly amount.',perYear:'{m} a year',earn:'Points and cash back',used:'Credits used',fee:'Annual fee',net:'Total a year',worth:'Worth the fee',notWorth:'Not worth the fee',ahead:'You come out {m} ahead a year',costs:'Keeping it costs you {m} a year',add:'Add your spending',sofar:'So far {m} a year without points',feeUnknown:'Annual fee not yet verified',est:'est.',estNote:'Some points are counted at 1 cent each, because Cardwing has no value for them yet (est.).',fail:'Couldn’t load the calculator. Try again later.',noFee:'None'};
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]??'');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let names,calc,pv={};
try{[names,calc]=await Promise.all(['/bonuses/cards.json?v=1','/bonuses/calc.json?v=1'].map(u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()})))}catch(e){root.innerHTML='<p class="bn-box bn-empty">'+esc(S.fail)+'</p>';return}
fetch('https://raw.githubusercontent.com/asfour360/cardwing-data/main/app/data.json').then(r=>r.ok?r.json():null).then(d=>{if(d&&d.pointValues){pv=d.pointValues;update()}}).catch(()=>{});
const today=new Date().toISOString().slice(0,10);
const money=(m,cur)=>new Intl.NumberFormat(L,{style:'currency',currency:cur,currencyDisplay:'narrowSymbol',maximumFractionDigits:0}).format(Math.round(m)/100);
const signed=(m,cur)=>(m<0?'−':'+')+money(Math.abs(m),cur);
const T=t=>FR&&calc.fr[t]?calc.fr[t]:t;
// Most people's spending, as in the app (TypicalSpendMix): 64% in groups, the rest to everything.
const G=[[15,['groceries','onlineGroceries','loblawsGroup','sobeysGroup','amazonWholeFoods','wholesaleClubs','costcoPurchases','costcoOnline']],[10,['dining','citiNightsDining','foodDelivery']],[8,['utilities','telecommunications','cableSatellite','recurringPayments','insuranceServices','attPurchases']],[8,['onlineShopping']],[5,['gas','evCharging','costcoGas']],[4,['flightsDirect','flightsPortal','americanAirlines','airCanada','westJet','britishAirways','cathayPacific','airFranceKLM','starAlliance','porter']],[3,['hotelsDirect','hotelsPortal','hyatt','marriottPurchases']],[3,['transit']],[2,['drugstores','shoppersDrugMart']],[2,['entertainment','cineplex','attractionsPortal']],[2,['homeImprovement','homeHardware','furniture']],[1,['streaming','digitalMedia']],[1,['carRentals','carRentalsPortal']]];
function split(total,rules){const best={};rules.forEach(r=>r[0].forEach(c=>{if((best[c]||0)<r[1])best[c]=r[1]}));const base=best.everything||0;const parts={};let used=0;
G.forEach(([pct,cats])=>{let pick=null;cats.forEach(c=>{if((best[c]||0)>base&&(pick===null||best[c]>best[pick]))pick=c});if(!pick)return;const share=Math.floor(total*pct/100/100)*100;if(share>0){parts[pick]=share;used+=share}});if(total-used>0)parts.everything=total-used;return parts}
function earn(id,monthly){const [,,rs]=calc.cards[id],mk=names.cards[id][2],cur=mk==='CA'?'CAD':'USD',home=mk==='CA'?['CA','CAN']:['US','USA'];
const rules=rs.filter(r=>(!r[8]||r[8]<=today)&&(!r[9]||today<r[9])&&(!r[7].length||r[7].some(x=>home.includes(x))));
let estimate=false;const cents=p=>{const v=(pv[cur]||{})[p];if(v>0)return v;return null};
const vpd=r=>r[2]==='c'?r[1]:r[1]*(cents(r[3])??1);
const base=rules.filter(r=>r[0].includes('everything')&&r[4]==null).sort((a,b)=>vpd(b)-vpd(a))[0];
let value=0;const left={};
const add=(r,spend)=>{if(spend<=0)return;if(r[2]==='c'){value+=spend*r[1]/100}else{const pts=Math.round(spend/100*r[1]);const c=cents(r[3]);if(c==null&&pts>0)estimate=true;value+=pts*(c??1)}};
const parts=split(monthly,rules);
Object.keys(parts).sort().forEach(cat=>{const yearly=parts[cat]*12;const cand=rules.filter(r=>r[0].includes(cat)||r[0].includes('everything'));if(!cand.length)return;const best=cand.reduce((a,b)=>vpd(b)>vpd(a)?b:a);
if(best[4]!=null&&best[4]>=0){const k=best[5];const l=left[k]??best[4]*best[6];const at=Math.min(yearly,l);left[k]=l-at;add(best,at);if(yearly>at&&base)add(base,yearly-at)}else add(best,yearly)});
return {value:Math.round(value),estimate}}
// UI
const ids=Object.keys(calc.cards).filter(i=>names.cards[i]);
const opt=mk=>ids.filter(i=>names.cards[i][2]===mk).sort((a,b)=>names.cards[a][0].localeCompare(names.cards[b][0],L)).map(i=>'<option value="'+esc(i)+'">'+esc(names.cards[i][0])+'</option>').join('');
root.innerHTML='<div class="bn-box fc-box"><label class="fc-l" for="fc-card">'+esc(S.pick)+'</label><select id="fc-card" class="fc-in"><option value="">'+esc(S.choose)+'</option><optgroup label="'+esc(S.ca)+'">'+opt('CA')+'</optgroup><optgroup label="'+esc(S.us)+'">'+opt('US')+'</optgroup></select><div id="fc-body" hidden><label class="fc-l" for="fc-spend">'+esc(S.spend)+'</label><div class="fc-money"><span id="fc-cur" aria-hidden="true">$</span><input id="fc-spend" class="fc-in" type="number" inputmode="numeric" min="0" step="100" value="0"></div><p class="fc-l">'+esc(S.credits)+'</p><div id="fc-credits" class="fc-chips"></div></div></div><div id="fc-out" aria-live="polite"></div>';
const sel=root.querySelector('#fc-card'),body=root.querySelector('#fc-body'),spend=root.querySelector('#fc-spend'),credits=root.querySelector('#fc-credits'),out=root.querySelector('#fc-out'),curEl=root.querySelector('#fc-cur');
let ticked=new Set();
function chipsFor(id){const bs=calc.cards[id][1].map((b,i)=>({i,t:b[0],y:b[1],one:b[2],end:b[3]})).filter(b=>!b.one&&!(b.end&&b.end<=today));
const top=[...bs].sort((a,b)=>b.y-a.y||a.i-b.i).slice(0,3);ticked=new Set(top.map(b=>b.i));
const cur=names.cards[id][2]==='CA'?'CAD':'USD';
credits.innerHTML=bs.length?bs.map(b=>'<button type="button" class="bn-chip fc-chip" data-i="'+b.i+'" aria-pressed="'+ticked.has(b.i)+'">'+esc(T(b.t))+' <span>'+esc(fill(S.perYear,{m:money(b.y,cur)}))+'</span></button>').join(''):'<p class="bn-terms">'+esc(S.noCredits)+'</p>'}
function update(){const id=sel.value;if(!id){body.hidden=true;out.innerHTML='';return}body.hidden=false;
const [fee,bs]=calc.cards[id],cur=names.cards[id][2]==='CA'?'CAD':'USD';curEl.textContent=money(0,cur).replace(/[\d\s.,]/g,'')||'$';
const monthly=Math.max(0,Math.min(1e7,Math.round((Number(spend.value)||0)*100)));
const e=earn(id,monthly);const used=[...ticked].reduce((n,i)=>n+bs[i][1],0);
if(fee==null){out.innerHTML='<div class="bn-box fc-res"><p class="fc-v">'+esc(S.feeUnknown)+'</p></div>';return}
const net=e.value+used-fee;
let head,sub;if(monthly===0){head=S.add;sub=fill(S.sofar,{m:signed(used-fee,cur)})}else if(net>=0){head=S.worth;sub=fill(S.ahead,{m:money(net,cur)})}else{head=S.notWorth;sub=fill(S.costs,{m:money(-net,cur)})}
const row=(k,v)=>'<li><span>'+esc(k)+'</span><b>'+esc(v)+'</b></li>';
out.innerHTML='<div class="bn-box fc-res"><p class="fc-v '+(monthly===0?'':net>=0?'good':'bad')+'">'+esc(head)+'</p><p class="fc-sub">'+esc(sub)+'</p><ul class="fc-lines">'+(monthly?row(S.earn,'+'+money(e.value,cur)+(e.estimate?' '+S.est:'')):'')+row(S.used,'+'+money(used,cur))+row(S.fee,fee?'−'+money(fee,cur):S.noFee)+row(S.net,signed(monthly?net:used-fee,cur)+(monthly&&e.estimate?' '+S.est:''))+'</ul>'+(monthly&&e.estimate?'<p class="bn-note">'+esc(S.estNote)+'</p>':'')+'</div>'}
sel.addEventListener('change',()=>{if(sel.value)chipsFor(sel.value);update()});
spend.addEventListener('input',update);
credits.addEventListener('click',ev=>{const b=ev.target.closest('.fc-chip');if(!b)return;const i=Number(b.dataset.i);ticked.has(i)?ticked.delete(i):ticked.add(i);b.setAttribute('aria-pressed',String(ticked.has(i)));update()});
})();
