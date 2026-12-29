/* Restaurants page, built from /hotels/app.js. Strings come from window.HT on each page.
   Restaurants come live from Apple Maps and stay in memory only: never save them to a file or localStorage.
   Resy, OpenTable, inKind and Robinhood keep their own lists: we only link to them, we never copy them. */
(async () => {
const { T, token, start } = window.HT, FR = T.loc.startsWith('fr');
const $ = s => document.querySelector(s);
const status = $('#ap-status'), input = $('#ap-search'), list = $('#ap-list'), tabsEl = $('.ap-tabs'), panel = $('.ap-panel'), grab = $('.ap-grab');
const vBrowse = $('#ap-browse'), vDetails = $('#ap-details'), vCards = $('#ap-cardview'), cardBtn = $('.ap-cardbtn');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
const store = { get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }, set(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k) } catch (e) {} } };
const rm = matchMedia('(prefers-reduced-motion: reduce)'); let reduce = rm.matches; rm.addEventListener?.('change', e => reduce = e.matches);
const mobile = () => innerWidth <= 760;
const CHAIN = { bww: 'Buffalo Wild Wings', cheesecake: 'The Cheesecake Factory', dunkin: "Dunkin'", fiveguys: 'Five Guys', wonder: 'Wonder', other: '' };
const ORDER = ['bww', 'cheesecake', 'dunkin', 'fiveguys', 'wonder'];
const LISTS = { resy: { name: 'Resy', url: 'https://resy.com/resycredit' }, opentable: { name: 'OpenTable', url: 'https://www.opentable.com/sapphire-reserve-exclusive-tables' }, inkind: { name: 'inKind', url: 'https://inkind.com/' }, robinhood: { name: 'Robinhood', url: '' } };
const TOO_WIDE = .45;   // degrees of latitude in view, about 50 km
let map, data, cards = [], card = null, hotels = [], tab = 'all', group = null, sel = null, run = 0, state = 'loading', last = null, timer = 0;

/* ---------- Bottom sheet (phones), as on the Airports page ---------- */
let snap = 'half';
const snaps = () => { const H = innerHeight; return { peek: Math.min(178, Math.round(H * .3)), half: Math.round(H * .5), full: H - 72 } };
function setSheet(s, instant) {
  if (!mobile()) { panel.style.height = ''; panel.dataset.snap = ''; if (map) map.padding = pad(); return }
  snap = s; panel.dataset.snap = s; if (instant) panel.classList.add('is-dragging'); panel.style.height = snaps()[s] + 'px';
  if (instant) requestAnimationFrame(() => panel.classList.remove('is-dragging'));
  grab.setAttribute('aria-expanded', String(s === 'full')); if (map) map.padding = pad();
}
let drag = null, swallow = false;
panel.addEventListener('pointerdown', e => {
  if (!mobile() || e.button > 0 || !e.target.closest('.ap-grab,.ap-top,.ap-dtop') || e.target.closest('input,a,.ap-back,.ap-clear')) return;
  drag = { y: e.clientY, h: panel.getBoundingClientRect().height, ly: e.clientY, lt: performance.now(), v: 0, moved: false, id: e.pointerId };
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return; const dy = e.clientY - drag.y;
  if (!drag.moved) { if (Math.abs(dy) < 6) return; drag.moved = true; panel.classList.add('is-dragging') }
  const s = snaps(); let h = drag.h - dy; if (h > s.full) h = s.full + (h - s.full) * .25; if (h < s.peek) h = s.peek - (s.peek - h) * .45;
  panel.style.height = h + 'px'; const now = performance.now(); if (now > drag.lt) drag.v = .7 * drag.v + .3 * ((e.clientY - drag.ly) / (now - drag.lt)); drag.ly = e.clientY; drag.lt = now;
}, { passive: true });
const endDrag = e => {
  if (!drag || (e && e.pointerId !== drag.id)) return; const d = drag; drag = null; if (!d.moved) return;
  swallow = true; setTimeout(() => swallow = false, 350); panel.classList.remove('is-dragging');
  const s = snaps(), h = panel.getBoundingClientRect().height, proj = h - d.v * 220;
  if (!vDetails.hidden && (h < s.peek - 40 || (h < s.peek + 30 && d.v > .9))) { closeDetails(true); return }
  setSheet(['peek', 'half', 'full'].reduce((a, k) => Math.abs(s[k] - proj) < Math.abs(s[a] - proj) ? k : a, 'half'));
};
addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
panel.addEventListener('click', e => { if (swallow) { e.stopPropagation(); e.preventDefault() } }, true);
grab.addEventListener('click', () => setSheet(snap === 'half' ? 'full' : 'half'));
addEventListener('resize', () => setSheet(snap, true));

/* ---------- Which chain a restaurant belongs to ---------- */
const key = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const NAMES = { bww: ['buffalo wild wings'], cheesecake: ['cheesecake factory'], dunkin: ['dunkin', 'dunkin donuts'], fiveguys: ['five guys'], wonder: ['wonder'] };
const HOSTS = [['buffalowildwings.com', 'bww'], ['thecheesecakefactory.com', 'cheesecake'], ['dunkindonuts.com', 'dunkin'], ['fiveguys.com', 'fiveguys'], ['wonder.com', 'wonder']];
function chainOf(name, urls) {
  const k = key(name).replace(/^the /, '');
  for (const u of urls || []) { try { const h = new URL(u).hostname, m = HOSTS.find(x => h === x[0] || h.endsWith('.' + x[0])); if (m) return m[1] } catch (e) {} }
  // "Wonder" is a common word, so that name has to match whole.
  return ORDER.find(c => NAMES[c].some(n => k === n || c !== 'wonder' && k.startsWith(n + ' '))) || null;
}

/* ---------- What a card gives there ---------- */
const money = (c, n) => FR ? n + (c.market === 'CAN' ? ' $ CA' : ' $ US') : (c.market === 'CAN' ? 'C$' : 'US$') + n;
const cname = c => c.name.replace(/\s+(US|CAN)$/, '');
const PER = { m: T.month, q: T.quarter, h: T.half };
const perks = (c, h) => h.p ? (c.list && c.list.p === h.p ? [{ kind: 'list', ...c.list }] : []) : [...(c.on && c.on[h.chain] || []), ...(c.any ? [c.any] : [])];
const tile = (c, p) => [p.kind === 'dunkin' ? fill(T.credit, { c: "Dunkin'" }) : p.p === 'resy' ? fill(T.credit, { c: 'Resy' }) : T.dining, money(c, p.amt), PER[p.per] + (p.jan ? ', ' + fill(T.jan, { m: money(c, p.jan) }) : '') + (p.enroll ? ', ' + T.enroll : '')];
const tag = h => { const p = card && perks(card, h)[0]; return p ? fill(T.tagCredit, { m: money(card, p.amt) }) : h.p ? T.tagList : '' };
const line = (c, h) => perks(c, h).map(p => fill(T.tagCredit, { m: money(c, p.amt) }) + ' ' + PER[p.per]).join(' · ');
/* Programs with their own list of restaurants: shown first, for the picked card or for all cards. */
const programs = () => Object.keys(LISTS).filter(p => card ? card.list && card.list.p === p : cards.some(c => c.list && c.list.p === p)).map(p => ({ p, name: LISTS[p].name, chain: null }));

/* ---------- Views ---------- */
const mk = c => '<span class="ap-mk">' + (c.market === 'CAN' ? 'CA' : 'US') + '</span>';
const swatch = c => c ? '<span class="ap-swatch" style="--c1:' + esc(c.color) + ';--c2:' + esc(c.color2) + '"></span>' : '<span class="ap-swatch all"></span>';
const back = '<button type="button" class="ap-back"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>' + esc(T.back) + '</button>';
const bed = '<span class="ap-code ht-bed"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.5 1-4 4-4 7v3h4"/></svg></span>';
function enter(v, dir) { if (reduce || !dir) return; v.classList.remove('enter-r', 'enter-l'); void v.offsetWidth; v.classList.add(dir === 'l' ? 'enter-l' : 'enter-r') }
function show(v, dir) { [vBrowse, vDetails, vCards].forEach(x => x.hidden = x !== v); panel.classList.toggle('in-sub', v !== vBrowse); enter(v, dir) }
const scope = () => tab === 'all' ? hotels : hotels.filter(h => h.chain === tab);
function paintCardBtn() {
  cardBtn.classList.toggle('has-card', !!card);
  cardBtn.innerHTML = '<button type="button" class="ap-cb-main">' + swatch(card) + '<span class="ap-cb-txt">' + esc(card ? cname(card) : T.cardBtn) + '</span></button>' + (card ? '<button type="button" class="ap-clear" aria-label="' + esc(T.cardClear) + '">×</button>' : '');
}
function paintTabs() {
  const ch = ORDER.filter(c => hotels.some(h => h.chain === c)); if (tab !== 'all' && (!ch.includes(tab) || card && card.any)) tab = 'all';
  const ks = ch.length > 1 && !(card && card.any) ? ['all', ...ch] : [];
  tabsEl.innerHTML = ks.map(c => '<button type="button" class="ap-tab" data-c="' + c + '" aria-pressed="' + (c === tab || ks.length === 1) + '">' + esc(c === 'all' ? T.all : CHAIN[c]) + '<span>' + (c === 'all' ? hotels.length : hotels.filter(h => h.chain === c).length) + '</span></button>').join('');
}
const say = t => { if (status.textContent !== t) status.textContent = t };
function render() {
  paintTabs();
  if (state !== 'ok') {
    list.innerHTML = state === 'fail' ? '<li class="ap-empty"><button type="button" class="ap-back ht-retry">' + esc(T.retry) + '</button></li>' : '';
    say(state === 'fail' ? T.fail : state === 'zoom' ? T.zoom : state === 'nowhere' ? T.nowhere : T.loading); draw(); return;
  }
  const progs = group || tab !== 'all' ? [] : programs();
  const items = (group ? scope().filter(h => group.includes(h)) : scope()).slice().sort((a, b) => a.name.localeCompare(b.name, T.loc));
  say(items.length ? fill(items.length === 1 ? (group ? T.here1 : T.count1) : group ? T.here : T.count, { n: items.length }) : card && !card.on && !card.any ? fill(T.onList, { p: LISTS[card.list.p].name }) : card ? T.noneCard : T.none);
  list.innerHTML = progs.map(h => '<li><button type="button" class="ap-row" data-p="' + h.p + '">' + bed + '<span class="ap-names"><span class="ap-city">' + esc(h.name) + '</span><span class="ap-name">' + esc(T.ownList) + '</span></span><span class="ap-count">' + esc(tag(h)) + '</span></button></li>').join('') + items.map(h => '<li><button type="button" class="ap-row" data-i="' + hotels.indexOf(h) + '">' + bed + '<span class="ap-names"><span class="ap-city">' + esc(h.name) + '</span><span class="ap-name">' + esc(h.street) + '</span></span><span class="ap-count">' + esc(tag(h)) + '</span></button></li>').join('');
  draw();
}
list.addEventListener('click', e => { if (e.target.closest('.ht-retry')) { typeof mapkit === 'undefined' || !map ? location.reload() : search(); return } const b = e.target.closest('.ap-row'); if (b) select(b.dataset.p ? programs().find(h => h.p === b.dataset.p) : hotels[+b.dataset.i]) });
tabsEl.addEventListener('click', e => { const b = e.target.closest('.ap-tab'); if (!b) return; tab = b.dataset.c; group = null; render(); list.scrollTop = 0; tabsEl.querySelector('[data-c="' + tab + '"]')?.focus() });

function details(focus) {
  const h = sel, others = cards.filter(c => c !== card && perks(c, h).length), top = c => { const p = perks(c, h); return -p[0].amt * { m: 12, q: 4, h: 2 }[p[0].per] };
  others.sort((a, b) => top(a) - top(b));
  const mine = card ? perks(card, h) : [];
  vDetails.innerHTML = '<div class="ap-dtop">' + back + '<h2 tabindex="-1">' + esc(h.name) + '</h2><p>' + esc(h.p ? T.rule[h.p] : h.address) + '</p></div><div class="ap-dbody">'
    + (mine.length ? '<p class="ap-forcard">' + swatch(card) + '<span>' + esc(cname(card)) + '</span></p><div class="ap-cards">' + mine.map(p => tile(card, p, h)).map(t => '<div class="ap-card"><b>' + esc(t[0]) + '</b><strong>' + esc(t[1]) + '</strong><small>' + esc(t[2]) + '</small></div>').join('') + '</div>' : '')
    + (others.length ? '<h3 class="ht-h3">' + esc(mine.length ? T.others : T.help) + '</h3>' + others.map(c => '<button type="button" class="ap-crow" data-id="' + esc(c.id) + '">' + swatch(c) + '<span class="ap-crow-t"><b>' + esc(cname(c)) + '</b><small>' + esc(line(c, h)) + '</small></span>' + mk(c) + '</button>').join('') : '')
    + (h.p ? LISTS[h.p].url ? '<a class="ht-open" target="_blank" rel="noopener" href="' + LISTS[h.p].url + '">' + esc(fill(T.openList, { p: h.name })) + '</a>' : '' : '<a class="ht-open" target="_blank" rel="noopener" href="https://maps.apple.com/?q=' + encodeURIComponent(h.name) + '&ll=' + h.lat + ',' + h.lon + '">' + esc(T.open) + '</a>') + '</div>';
  if (focus) vDetails.querySelector('h2').focus({ preventScroll: true });
}
function select(h) {
  const was = !vDetails.hidden; sel = h; clearTimeout(timer); if (mobile() && snap !== 'half') setSheet('half');
  details(false); show(vDetails, was ? null : 'r'); vDetails.querySelector('.ap-dbody').scrollTop = 0; vDetails.querySelector('h2').focus({ preventScroll: true });
  draw(); const v = view(); if (!h.p && v && !inside(h, v)) map.setCenterAnimated(new mapkit.Coordinate(h.lat, h.lon), !reduce);
}
function closeDetails(fromDrag) {
  const i = hotels.indexOf(sel), was = sel && sel.p; sel = null; show(vBrowse, 'l'); if (mobile()) setSheet(fromDrag ? 'peek' : 'half'); render(); moved();
  if (!fromDrag) (list.querySelector(was ? '[data-p="' + was + '"]' : '[data-i="' + i + '"]') || cardBtn.querySelector('button')).focus({ preventScroll: i < 0 });
}
vDetails.addEventListener('click', e => { if (e.target.closest('.ap-back')) { closeDetails(); return } const r = e.target.closest('.ap-crow'); if (r) { useCard(cards.find(c => c.id === r.dataset.id)); details(true); vDetails.querySelector('.ap-dbody').scrollTop = 0 } });
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || document.querySelector('.menu-open')) return; if (!vDetails.hidden) closeDetails(); else if (!vCards.hidden) { show(vBrowse, 'l'); cardBtn.querySelector('button').focus() } });

/* ---------- Card picker ---------- */
function useCard(c) { card = c || null; store.set('cw-rs-card', card && card.id); tab = 'all'; group = null; paintCardBtn(); if (!finding) search() }
function openCards() {
  if (!cards.length) return;
  vCards.innerHTML = '<div class="ap-dtop">' + back + '<h2 tabindex="-1">' + esc(T.cardTitle) + '</h2></div><div class="ap-dbody">' + cards.map(c => '<button type="button" class="ap-crow" data-id="' + esc(c.id) + '" aria-pressed="' + (c === card) + '">' + swatch(c) + '<span class="ap-crow-t"><b>' + esc(cname(c)) + '</b><small>' + esc(c.issuer) + '</small></span>' + mk(c) + '</button>').join('') + '</div>';
  show(vCards, 'r'); if (mobile() && snap !== 'full') setSheet('full'); vCards.querySelector('h2').focus({ preventScroll: true });
}
vCards.addEventListener('click', e => { const r = e.target.closest('.ap-crow'); if (!r && !e.target.closest('.ap-back')) return; show(vBrowse, 'l'); if (mobile()) setSheet('half'); if (r) useCard(cards.find(x => x.id === r.dataset.id)); cardBtn.querySelector('button').focus() });
cardBtn.addEventListener('click', e => { if (e.target.closest('.ap-clear')) { useCard(null); cardBtn.querySelector('.ap-cb-main').focus() } else if (e.target.closest('.ap-cb-main')) openCards() });

/* ---------- Map ---------- */
function dark() { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches }
function pad() { return mobile() ? new mapkit.Padding(80, 20, snaps()[snap === 'peek' ? 'peek' : 'half'] + 8, 20) : new mapkit.Padding(90, 40, 40, panel.offsetWidth + 40) }
/* The part of the map that isn't under the header or the panel. */
function view() {
  const W = innerWidth, H = innerHeight, box = mobile() ? [0, 74, W, H - snaps()[snap === 'peek' ? 'peek' : 'half']] : [panel.getBoundingClientRect().right, 80, W, H];
  const at = (x, y) => map.convertPointOnPageToCoordinate(new DOMPoint(x + scrollX, y + scrollY)), a = at(box[0], box[1]), b = at(box[2], box[3]);
  return a && b && isFinite(a.latitude) && isFinite(b.latitude) ? { n: a.latitude, s: b.latitude, w: a.longitude, e: b.longitude } : null;
}
const inside = (h, v) => h.lat <= v.n && h.lat >= v.s && (v.w <= v.e ? h.lon >= v.w && h.lon <= v.e : h.lon >= v.w || h.lon <= v.e);
const wide = v => v.e - v.w + (v.e < v.w ? 360 : 0);
function mark(lat, lon, size, cls, text, label, go) {
  const m = new mapkit.Annotation(new mapkit.Coordinate(lat, lon), () => { const el = document.createElement('div'); el.className = cls; el.title = label; if (text) el.textContent = text; return el }, { calloutEnabled: false, size: { width: size, height: size }, anchorOffset: new DOMPoint(0, size / 2), displayPriority: mapkit.Annotation.DisplayPriority?.Required ?? 1000 });
  m.accessibilityLabel = label; m.addEventListener('select', () => { map.selectedAnnotation = null; go() }); return m;
}
function draw() {
  if (!map) return; const gs = [], pins = [];
  if (state === 'ok') scope().forEach(h => {
    if (sel && !sel.p && h.id === sel.id) return; const p = map.convertCoordinateToPointOnPage(new mapkit.Coordinate(h.lat, h.lon));
    const g = gs.find(q => Math.hypot(q.x - p.x, q.y - p.y) < 27); g ? g.m.push(h) : gs.push({ x: p.x, y: p.y, m: [h] });
  });
  gs.forEach(g => { const h = g.m[0], n = g.m.length; pins.push(n === 1 ? mark(h.lat, h.lon, 18, 'ap-pin ht-pin', '', h.name, () => select(h)) : mark(h.lat, h.lon, 34, 'ht-group', String(n), fill(T.here, { n }), () => { group = g.m; sel = null; show(vBrowse, vBrowse.hidden ? 'l' : null); if (mobile() && snap === 'peek') setSheet('half'); render(); list.scrollTop = 0; list.querySelector('.ap-row')?.focus({ preventScroll: true }) })) });
  if (sel && !sel.p) pins.push(mark(sel.lat, sel.lon, 18, 'ap-pin ht-pin on', '', sel.name, () => {}));
  map.removeAnnotations(map.annotations); map.addAnnotations(pins);
}

/* ---------- Search ---------- */
const ask = (text, o) => new Promise((ok, no) => {
  const t = setTimeout(() => no(new Error('timeout')), 12000);
  try { new mapkit.Search({ language: T.loc, ...o }).search(text, (err, d) => { clearTimeout(t); err ? no(err) : ok(d) }) } catch (e) { clearTimeout(t); no(e) }
});
const ASK = { bww: 'Buffalo Wild Wings', cheesecake: 'The Cheesecake Factory', dunkin: "Dunkin'", fiveguys: 'Five Guys', wonder: 'Wonder food hall' };
const nearby = region => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('timeout')), 12000); try { new mapkit.PointsOfInterestSearch({ language: T.loc, region, pointOfInterestFilter: foodOnly() }).search((err, d) => { clearTimeout(t); err ? no(err) : ok(d) }) } catch (e) { clearTimeout(t); no(e) } });
const foodOnly = () => { const K = mapkit.PointOfInterestCategory; return mapkit.PointOfInterestFilter.including([K.Restaurant, K.Cafe, K.Bakery].filter(Boolean)) };
const far = (a, b) => Math.hypot((a.lat - b.lat) * 111000, (a.lon - b.lon) * 111000 * Math.cos(a.lat * Math.PI / 180));
function place(p) {
  if (!p || !p.coordinate) return null; const address = p.formattedAddress || '';
  if (p.countryCode ? p.countryCode !== 'US' : !/United States|États-Unis/.test(address)) { if (!card || !card.any) return null }   // the credits at these chains are for US restaurants
  const chain = chainOf(p.name, p.urls) || (card && card.any ? 'other' : null); if (!chain) return null; const lat = p.coordinate.latitude, lon = p.coordinate.longitude;
  return { id: p.id || p.name + lat + lon, name: p.name, address, street: p.fullThoroughfare || address.split(',')[0], chain, sure: true, lat, lon };
}
let finding = false;   // a typed or saved city is being looked up: the map's own search must not cancel it
async function search() {
  clearTimeout(timer); finding = false; const v = view(), me = ++run; if (!v) return; last = v; group = null;
  const want = card ? card.any ? [...ORDER, 'other'] : ORDER.filter(c => card.on && card.on[c]) : ORDER;
  if (!want.length) { hotels = []; state = 'ok'; if (!vBrowse.hidden) render(); else draw(); return }
  if (v.n - v.s > TOO_WIDE) { hotels = []; state = 'zoom'; if (vBrowse.hidden === false) render(); else draw(); return }
  hotels = hotels.filter(h => want.includes(h.chain) && inside(h, v)); if (state !== 'ok' || !hotels.length) { state = 'loading'; hotels = [] } render(); if (state === 'ok') say(T.loading);
  const region = new mapkit.CoordinateRegion(new mapkit.Coordinate((v.n + v.s) / 2, (v.w + v.e) / 2), new mapkit.CoordinateSpan(v.n - v.s, wide(v)));
  const got = await Promise.allSettled(card && card.any ? [nearby(region)] : want.map(c => ask(ASK[c], { region })));
  if (me !== run) return;
  if (got.every(g => g.status === 'rejected')) { hotels = []; state = 'fail'; render(); return }
  const found = []; got.forEach(g => { if (g.status === 'fulfilled') (g.value.places || []).forEach(p => { const h = place(p); if (h && want.includes(h.chain) && inside(h, v) && !found.some(x => x.id === h.id || x.name === h.name && far(x, h) < 80 && x.street === h.street)) found.push(h) }) });
  if (sel && !sel.p) { const same = found.find(h => h.id === sel.id); if (same) sel = same }
  hotels = found; state = 'ok'; render();
}
/* After the map stops: search again once it moved more than a third of its width, or zoomed. */
function moved() {
  clearTimeout(timer); if (finding) return; timer = setTimeout(() => {
    if (sel) return; const v = view(); if (!v) return; const w = last && wide(last), z = last && wide(v) / w;
    if (!last || Math.abs((v.w + v.e) - (last.w + last.e)) / 2 > w / 3 || Math.abs((v.n + v.s) - (last.n + last.s)) / 2 > (last.n - last.s) / 3 || z > 1.25 || z < .75) search();
  }, 600);
}
let spanNow = 0;
function settled() { const s = map.region.span.longitudeDelta; if (Math.abs(s - spanNow) > spanNow * .02) { spanNow = s; group = null; if (vBrowse.hidden) draw(); else if (state === 'ok') render() } moved() }
const go = (lat, lon, span) => { map.padding = pad(); map.setRegionAnimated(new mapkit.CoordinateRegion(new mapkit.Coordinate(lat, lon), new mapkit.CoordinateSpan(span, span)), false) };
async function find(text, first) {
  clearTimeout(timer); finding = true; const me = ++run; state = 'loading'; hotels = []; group = null; render(); let p, d;
  try { d = await ask(text, first ? {} : { region: map.region }); p = d.places && d.places[0] } catch (e) { if (me !== run) return; finding = false; if (first) { input.value = start.name; search(); return } state = 'fail'; render(); return }
  if (me !== run) return; finding = false; if (!p) { if (first) { input.value = start.name; search(); return } state = 'nowhere'; render(); return }
  store.set('cw-rs-city', text); const h = place(p);
  go(p.coordinate.latitude, p.coordinate.longitude, h ? .03 : mobile() ? .035 : .05); await search(); if (h && !(card && !perks(card, h).length)) select(hotels.find(x => x.id === h.id) || h);
}
input.addEventListener('keydown', e => { if (e.key !== 'Enter' || !map) return; e.preventDefault(); const q = input.value.trim(); if (!q) return; input.blur(); if (mobile()) setSheet('half'); find(q) });

/* ---------- Start ---------- */
paintCardBtn(); setSheet('half', true); render();
try {
  data = await fetch('/restaurants/cards.json?v=1').then(r => { if (!r.ok) throw 0; return r.json() });
  const day = new Date().toISOString().slice(0, 10); cards = data.cards.filter(c => !c.from || c.from <= day); card = cards.find(c => c.id === store.get('cw-rs-card')) || null; paintCardBtn();
  mapkit.addEventListener('error', () => { if (!hotels.length) { run++; finding = false; state = 'fail'; if (!vBrowse.hidden) render() } });
  mapkit.init({ authorizationCallback: d => d(token), language: T.loc });
  map = new mapkit.Map('ap-map', { colorScheme: dark() ? mapkit.Map.ColorSchemes.Dark : mapkit.Map.ColorSchemes.Light, mapType: mapkit.Map.MapTypes.Standard, showsMapTypeControl: false, showsZoomControl: !mobile(), showsScale: mapkit.FeatureVisibility.Hidden, showsCompass: mapkit.FeatureVisibility.Hidden, isRotationEnabled: false, showsPointsOfInterest: false, padding: pad(), region: new mapkit.CoordinateRegion(new mapkit.Coordinate(start.lat, start.lon), new mapkit.CoordinateSpan(mobile() ? .035 : .05, mobile() ? .035 : .05)) });
} catch (e) { state = 'fail'; map = null; render(); return }
new MutationObserver(() => { map.colorScheme = dark() ? mapkit.Map.ColorSchemes.Dark : mapkit.Map.ColorSchemes.Light }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
map.addEventListener('region-change-end', settled); spanNow = map.region.span.longitudeDelta;
const city = store.get('cw-rs-city'); input.value = city || start.name;
let begun = false; const begin = () => { if (begun) return; begun = true; city && city !== start.name ? find(city, true) : search() };
mapkit.addEventListener('configuration-change', begin); setTimeout(begin, 1500);
})();
