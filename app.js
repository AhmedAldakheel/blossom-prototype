/* Blossom Perfume - clickable prototype (WM8006 A4)
   Plain JavaScript, no server needed. The bag is kept in localStorage. */

const PRODUCTS = [
  {id:'roselle', name:'Roselle', line:'her', price:75, notes:['Rose','Lychee','White musk'], desc:'A soft rose with a fresh fruity start. Easy to wear every day and a safe choice for a gift.'},
  {id:'nayelle', name:'Nayelle', line:'her', price:65, notes:['Peony','Pear','Vanilla'], desc:'Light and sweet, made for daytime. The bestseller for graduations and birthdays.'},
  {id:'luvina',  name:'Luvina',  line:'her', price:55, notes:['Jasmine','Bergamot','Cotton musk'], desc:'Clean and fresh like washed cotton. Our lightest scent for her.'},
  {id:'layora',  name:'Layora',  line:'her', price:85, notes:['Oud','Rose','Amber'], desc:'A warm evening scent with oud and rose. Strong and long lasting for weddings and Eid.'},
  {id:'nayzar',  name:'Nayzar',  line:'him', price:80, notes:['Oud','Saffron','Leather'], desc:'A deep oriental scent with oud and saffron. Made for evenings and special nights.'},
  {id:'averon',  name:'Averon',  line:'him', price:70, notes:['Sea salt','Lemon','Cedar'], desc:'Fresh and blue, good for work and hot Bahrain days.'},
  {id:'ravion',  name:'Ravion',  line:'him', price:60, notes:['Lavender','Mint','Musk'], desc:'Light and clean. A simple daily scent that is not too strong.'},
  {id:'zayron',  name:'Zayron',  line:'him', price:95, notes:['Amber','Incense','Sandalwood'], desc:'Our richest scent for him, with incense and sandalwood. Feels like a majlis evening.'},
  {id:'candle',  name:'Candle base', line:'add', price:8, notes:[], desc:'A gold stand that turns your empty blossom into a candle holder.'},
  {id:'bakhoor', name:'Bakhoor holder', line:'add', price:10, notes:[], desc:'A ring stand that holds your blossom over the coal so it works as a bakhoor burner.'},
];
const REFILL_PRICE = 30, WRAP_PRICE = 2, DELIVERY = 2, FREE_OVER = 100;
const AREAS = ['Manama','Muharraq','Riffa','Isa Town','Hamad Town','Seef','Juffair','Saar','Budaiya','Sitra','Aali','Zallaq'];

const $ = (s, el=document) => el.querySelector(s);
const byId = id => PRODUCTS.find(p => p.id === id);
const bd = n => (Math.round(n*1000)/1000).toFixed(3).replace(/\.?0+$/,'') + ' BD';
const phClass = p => p.line === 'her' ? 'her' : p.line === 'him' ? 'him' : 'add';
const img = id => `img/${id}.png`;

/* ---------- state ---------- */
let cart = JSON.parse(localStorage.getItem('blossom_cart') || '[]');
let lastOrder = JSON.parse(localStorage.getItem('blossom_order') || 'null');
const save = () => { localStorage.setItem('blossom_cart', JSON.stringify(cart)); updateBadge(true); };
const count = () => cart.reduce((a,i) => a + i.qty, 0);
const unit = i => (i.kind === 'refill' ? REFILL_PRICE : byId(i.id).price) + (i.gift ? WRAP_PRICE : 0);
const subtotal = () => cart.reduce((a,i) => a + unit(i)*i.qty, 0);
const delivery = () => cart.length === 0 || subtotal() >= FREE_OVER ? 0 : DELIVERY;

function addToCart(item){
  const key = [item.id, item.kind, item.gift ? 'g' : '', item.msg || '', item.when || ''].join('|');
  const found = cart.find(i => i.key === key);
  if (found) found.qty += item.qty; else cart.push({...item, key});
  save();
}

/* ---------- small helpers ---------- */
const ICON = {
  menu:'<path d="M4 7h16M4 12h16M4 17h10"/>',
  back:'<path d="M15 5l-7 7 7 7"/>',
  bag:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  home:'<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
  shop:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  refill:'<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/>',
};
const svg = n => `<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">${ICON[n]}</svg>`;

function topBar({back=false, title=null, line=false} = {}){
  const left = back
    ? `<button class="icon-btn" data-act="back" aria-label="Back">${svg('back')}</button>`
    : `<button class="icon-btn" aria-label="Menu" data-act="toast" data-msg="Menu is not part of this prototype">${svg('menu')}</button>`;
  const mid = title ? `<div class="page-title">${title}</div>` : `<a href="#/" class="logo" style="text-decoration:none"><b>BLOSSOM</b><small>PERFUME</small></a>`;
  return `<header class="top ${line?'line':''}">${left}${mid}<a href="#/cart" class="icon-btn" aria-label="Bag">${svg('bag')}<span class="badge" id="cartBadge"></span></a></header>`;
}

function card(p, wide=false){
  const sub = p.line === 'add' ? 'Add-on' : '50 ML';
  return `<a class="card" href="#/p/${p.id}">
    <div class="ph ${phClass(p)}"><img src="${img(p.id)}" alt="${p.name}"></div>
    <h3>${p.name}</h3><div class="sub">${sub}</div><div class="pr">${bd(p.price)}</div>
    <button class="plus" data-act="quickadd" data-id="${p.id}" aria-label="Add ${p.name} to bag">+</button>
  </a>`;
}

let toastTimer;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}
function updateBadge(bump=false){
  document.querySelectorAll('#cartBadge,#navBadge').forEach(b => {
    const n = count(); b.textContent = n; b.style.display = n ? 'flex' : 'none';
    if (bump && n){ b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
  });
}

/* ---------- screens ---------- */
const S = {};

S.home = () => {
  const her = PRODUCTS.filter(p => p.line === 'her'), him = PRODUCTS.filter(p => p.line === 'him');
  return `${topBar()}
  <section class="hero">
    <div class="txt"><div class="k">BLOSSOM GLOW</div><h1>A perfume<br>that <i>stays</i></h1>
    <p>Refill your bottle and keep the glass blossom at home</p></div>
    <img class="b1" src="img/roselle.png" alt=""><img class="b2" src="img/averon.png" alt="">
    <div class="floor"></div>
    <a class="btn light" href="#/shop">Shop now</a>
  </section>

  <a class="refill-banner" href="#/refill?s=roselle">
    <img src="img/refill.png" alt="">
    <div class="t"><small>Your Roselle is running low</small><b>Book a refill · ${REFILL_PRICE} BD</b></div>
    <div class="go">→</div>
  </a>

  <div class="sec"><div class="sec-h"><h2>For her</h2><a href="#/shop?f=her">See all</a></div>
  <div class="scroll">${her.map(p => card(p)).join('')}</div></div>

  <div class="sec"><div class="sec-h"><h2>For him</h2><a href="#/shop?f=him">See all</a></div>
  <div class="scroll">${him.map(p => card(p)).join('')}</div></div>

  <div class="sec"><div class="sec-h"><h2>After the perfume</h2></div>
  <div class="uses"><div class="t"><h3>One blossom<br><i>many lives</i></h3>
    <p>Sweet plate · jewellery tray · bakhoor holder · candle base</p>
    <a class="btn" style="height:38px;font-size:13px;margin-top:12px;padding:0 16px" href="#/shop?f=add">See add-ons</a></div>
    <img src="img/package.png" alt="Blossom package"></div></div>
  <div class="foot">Delivery to every area in Bahrain · Free over ${FREE_OVER} BD</div>`;
};

S.shop = (q) => {
  const f = q.get('f') || 'all';
  const list = PRODUCTS.filter(p => f === 'all' || p.line === f);
  const chip = (k, t) => `<a class="chip ${f===k?'on':''}" style="display:flex;align-items:center;text-decoration:none" href="#/shop${k==='all'?'':'?f='+k}">${t}</a>`;
  return `${topBar({title:'Shop'})}
  <div class="chips" style="margin-top:6px">${chip('all','All')}${chip('her','For her')}${chip('him','For him')}${chip('add','Add-ons')}
  <a class="chip" style="display:flex;align-items:center;text-decoration:none" href="#/refill">Refill</a></div>
  <p class="pad" style="font-size:13px;color:var(--muted);margin:12px 0">${list.length} items</p>
  <div class="grid">${list.map(p => card(p)).join('')}</div>`;
};

S.product = (q, id) => {
  const p = byId(id); if (!p) return S.home();
  const isAdd = p.line === 'add';
  state.pd = {id, kind: 'new', gift: false, msg: '', qty: 1};
  return `${topBar({back:true, title:''})}
  <div class="pd-ph ph ${phClass(p)}">
    <span class="tag">${isAdd ? 'ADD-ON' : p.line === 'her' ? 'FOR HER' : 'FOR HIM'}</span>
    <img src="${img(p.id)}" alt="${p.name}"></div>
  <div class="pd">
    <div class="line1"><div><h1>${p.name}</h1><div style="color:var(--muted);font-size:13px;margin-top:6px">${isAdd ? 'Fits every blossom package' : 'Blossom Glow · Eau de parfum · 50 ML'}</div></div>
    <div class="price" id="pdPrice">${bd(p.price)}</div></div>
    <p class="desc">${p.desc}</p>
    ${p.notes.length ? `<div class="notes">${p.notes.map((n,i) => `<div class="note"><b>${['TOP','HEART','BASE'][i]}</b>${n}</div>`).join('')}</div>` : ''}
    ${isAdd ? '' : `
    <div class="label">Choose</div>
    <button class="opt on" data-act="kind" data-kind="new"><span class="dot"></span><span class="t"><b>New bottle + blossom package</b><small>Comes in the glass blossom you keep</small></span><span class="p">${bd(p.price)}</span></button>
    <button class="opt" data-act="kind" data-kind="refill"><span class="dot"></span><span class="t"><b>Refill only</b><small>Already have the bottle? We fill it again</small></span><span class="p">${bd(REFILL_PRICE)}</span></button>
    <div class="label">Gift</div>
    <div class="toggle"><div><b style="font-size:14px">Gift wrap and card</b><div style="font-size:12px;color:var(--muted)">+${WRAP_PRICE} BD · we hide the price</div></div><button class="sw" data-act="gift" aria-label="Gift wrap"></button></div>
    <div id="msgBox" style="display:none;margin-top:4px"><textarea id="giftMsg" maxlength="120" placeholder="Write a short message for the card"></textarea></div>`}
    <div class="spacer"></div>
  </div>
  <div class="sticky-buy"><div class="qty"><button data-act="pdqty" data-d="-1">−</button><span id="pdQty">1</span><button data-act="pdqty" data-d="1">+</button></div>
    <button class="btn rose" data-act="pdadd">Add to bag · <span id="pdTotal">${bd(p.price)}</span></button></div>`;
};

S.refill = (q) => {
  const pre = q.get('s') || 'roselle';
  state.rf = {id: pre, day: 0};
  const scents = PRODUCTS.filter(p => p.line !== 'add');
  const days = [1,2,3].map(n => { const d = new Date(); d.setDate(d.getDate()+n); return d; });
  state.rfDays = days.map(d => d.toLocaleDateString('en-GB',{weekday:'short', day:'numeric', month:'short'}));
  return `${topBar({back:true, title:'Refill'})}
  <section class="rf-hero"><div class="t"><h1>Refill<br><i>never rebuy</i></h1><p>Keep your bottle and your blossom. We fill it with the same scent or a new one.</p></div>
  <img src="img/refill.png" alt=""></section>
  <div class="how"><div><b>1</b>Pick your scent</div><div><b>2</b>Our driver collects it</div><div><b>3</b>Back full in 2 days</div></div>
  <div class="pad">
    <div class="label">Which scent?</div>
    <div class="scent-pick">${scents.map(p => `<button class="sp ${p.id===pre?'on':''}" data-act="rfscent" data-id="${p.id}"><img src="${img(p.id)}" alt="">${p.name}</button>`).join('')}</div>
    <div class="label">How it works</div>
    <div class="opt on" style="cursor:default"><span class="t"><b>Our delivery driver collects your empty bottle</b><small>From your home on the day you choose, and brings it back refilled</small></span><span class="p">Free</span></div>
    <div class="label">Collection day</div>
    <div class="chips" style="padding:0">${state.rfDays.map((d,i) => `<button class="chip ${i===0?'on':''}" data-act="rfday" data-i="${i}">${d}</button>`).join('')}</div>
    <div class="spacer"></div>
  </div>
  <div class="sticky-buy"><button class="btn rose" data-act="rfadd">Add refill to bag · ${bd(REFILL_PRICE)}</button></div>`;
};

S.cart = () => {
  if (!cart.length) return `${topBar({back:true, title:'Your bag'})}
    <div class="empty"><img src="img/package.png" alt=""><h2>Your bag is empty</h2><p>Find a scent you love or book a refill</p>
    <a class="btn" href="#/shop">Start shopping</a></div>`;
  const left = FREE_OVER - subtotal();
  return `${topBar({back:true, title:'Your bag'})}
  <div style="height:6px"></div>
  ${cart.map((i, n) => { const p = byId(i.id); return `<div class="item">
    <div class="ph ${phClass(p)}"><img src="${img(i.kind==='refill' ? 'refill' : p.id)}" alt=""></div>
    <div class="t"><h3>${p.name}${i.kind==='refill' ? ' refill' : ''}</h3>
    <small>${i.kind==='refill' ? (i.when || 'Refill') : p.line==='add' ? 'Add-on' : '50 ML · blossom package'}${i.gift ? ' · gift wrapped' : ''}</small>
    ${i.msg ? `<small style="font-style:italic">“${esc(i.msg)}”</small>` : ''}
    <div class="row"><div class="qty"><button data-act="cq" data-n="${n}" data-d="-1">−</button><span>${i.qty}</span><button data-act="cq" data-n="${n}" data-d="1">+</button></div>
    <b>${bd(unit(i)*i.qty)}</b></div>
    <button class="rm" data-act="rm" data-n="${n}">Remove</button></div></div>`; }).join('')}
  <div class="sum"><div><span>Subtotal</span><span>${bd(subtotal())}</span></div>
  <div><span>Delivery</span><span>${delivery() ? bd(delivery()) : 'Free'}</span></div>
  <div class="tot"><span>Total</span><span>${bd(subtotal()+delivery())}</span></div></div>
  <p class="hint">${left > 0 ? `Add ${bd(left)} more for free delivery` : 'You get free delivery 🎉'}</p>
  <div class="pad" style="margin-top:16px"><a class="btn rose block" href="#/checkout">Checkout</a>
  <a class="btn ghost block" style="margin-top:10px" href="#/shop">Keep shopping</a></div>`;
};

S.checkout = () => {
  if (!cart.length) { location.hash = '#/cart'; return ''; }
  const d = JSON.parse(localStorage.getItem('blossom_addr') || '{}');
  state.pay = 'benefit';
  return `${topBar({back:true, title:'Checkout'})}
  <div class="steps"><span class="on"></span><span class="on"></span><span></span></div>
  <div class="form">
    <div class="demo">Prototype only. No real payment is taken and no order is sent.</div>
    <div class="label" style="margin-top:0">Deliver to</div>
    <div class="f" id="f-name"><label>Full name</label><input id="name" value="${esc(d.name||'')}" placeholder="e.g. Noura Ali" autocomplete="name"><div class="err">Please write your name</div></div>
    <div class="f" id="f-phone"><label>Mobile number</label><input id="phone" value="${esc(d.phone||'')}" placeholder="3xxx xxxx" inputmode="tel"><div class="err">Write an 8 digit Bahrain number</div></div>
    <div class="two"><div class="f" id="f-area"><label>Area</label><select id="area"><option value="">Choose</option>${AREAS.map(a => `<option ${d.area===a?'selected':''}>${a}</option>`).join('')}</select><div class="err">Choose your area</div></div>
    <div class="f" id="f-block"><label>Block / Road / House</label><input id="block" value="${esc(d.block||'')}" placeholder="Block 338, Rd 3803, H 12"><div class="err">Write your address</div></div></div>
    <div class="label">Payment</div>
    <div class="pay">
      <button class="opt on" data-act="pay" data-p="benefit"><b>BenefitPay</b><small style="font-size:11px;color:var(--muted)">Pay in the app</small></button>
      <button class="opt" data-act="pay" data-p="card"><b>Card</b><small style="font-size:11px;color:var(--muted)">Visa / Mastercard</small></button>
    </div>
    <div class="sum" style="margin:16px 0 0"><div><span>${count()} items</span><span>${bd(subtotal())}</span></div>
    <div><span>Delivery</span><span>${delivery() ? bd(delivery()) : 'Free'}</span></div>
    <div class="tot"><span>Total</span><span>${bd(subtotal()+delivery())}</span></div></div>
    <button class="btn rose block" style="margin-top:16px" data-act="place">Place order</button>
  </div>`;
};

S.done = () => {
  const o = lastOrder;
  if (!o) { location.hash = '#/'; return ''; }
  const refill = o.items.some(i => i.kind === 'refill');
  return `${topBar({title:'Order placed'})}
  <div class="done"><div class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
  <h1>Thank you<br><i>${esc(o.name.split(' ')[0])}</i></h1>
  <p>Your order is confirmed. You can follow it here in the app until it reaches your door.</p>
  <div class="ordno">Order ${o.no}</div></div>
  <div class="track">
    <div class="tr on"><span class="d"></span><div><b>Order confirmed</b><small>${o.time}</small></div></div>
    <div class="tr"><span class="d"></span><div><b>${refill ? 'Packed and refill bottle collected' : 'Packed in your blossom'}</b><small>Today</small></div></div>
    <div class="tr"><span class="d"></span><div><b>Out for delivery</b><small>${esc(o.area)}</small></div></div>
    <div class="tr"><span class="d"></span><div><b>Delivered</b><small>Within 2 days</small></div></div>
  </div>
  <div class="sum"><div><span>Paid with</span><span>${o.pay}</span></div><div class="tot"><span>Total</span><span>${bd(o.total)}</span></div></div>
  <div class="refill-banner" style="margin-top:14px;background:var(--blush);color:var(--plum)"><img src="img/refill.png" alt=""><div class="t"><small>We will remind you</small><b>when it is time to refill</b></div></div>
  <div class="pad" style="margin-top:16px"><a class="btn block" href="#/">Back to home</a></div>`;
};

/* ---------- router ---------- */
const state = {};
function esc(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

function render(){
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = raw.split('?');
  const q = new URLSearchParams(qs || '');
  const parts = path.split('/').filter(Boolean);
  let html, tab = 'home';
  if (!parts.length) html = S.home();
  else if (parts[0] === 'shop') { html = S.shop(q); tab = 'shop'; }
  else if (parts[0] === 'p') { html = S.product(q, parts[1]); tab = 'shop'; }
  else if (parts[0] === 'refill') { html = S.refill(q); tab = 'refill'; }
  else if (parts[0] === 'cart') { html = S.cart(); tab = 'cart'; }
  else if (parts[0] === 'checkout') { html = S.checkout(); tab = 'cart'; }
  else if (parts[0] === 'done') { html = S.done(); tab = ''; }
  else html = S.home();
  $('#toast').classList.remove('show');
  $('#view').innerHTML = html;
  document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  updateBadge();
  window.scrollTo(0, 0);
}

/* ---------- actions ---------- */
function pdUpdate(){
  const p = byId(state.pd.id);
  const u = (state.pd.kind === 'refill' ? REFILL_PRICE : p.price) + (state.pd.gift ? WRAP_PRICE : 0);
  $('#pdQty').textContent = state.pd.qty;
  $('#pdPrice').textContent = bd(state.pd.kind === 'refill' ? REFILL_PRICE : p.price);
  $('#pdTotal').textContent = bd(u * state.pd.qty);
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act;
  if (a === 'back') { history.length > 1 ? history.back() : (location.hash = '#/'); }
  else if (a === 'toast') toast(el.dataset.msg);
  else if (a === 'quickadd') {
    e.preventDefault(); e.stopPropagation();
    const p = byId(el.dataset.id); addToCart({id:p.id, kind:'new', gift:false, msg:'', qty:1}); toast(`${p.name} added to your bag`);
  }
  else if (a === 'kind') {
    state.pd.kind = el.dataset.kind;
    document.querySelectorAll('[data-act="kind"]').forEach(b => b.classList.toggle('on', b === el)); pdUpdate();
  }
  else if (a === 'gift') {
    state.pd.gift = !state.pd.gift; el.classList.toggle('on', state.pd.gift);
    $('#msgBox').style.display = state.pd.gift ? 'block' : 'none'; pdUpdate();
  }
  else if (a === 'pdqty') { state.pd.qty = Math.max(1, Math.min(9, state.pd.qty + +el.dataset.d)); pdUpdate(); }
  else if (a === 'pdadd') {
    const msg = state.pd.gift && $('#giftMsg') ? $('#giftMsg').value.trim() : '';
    addToCart({id:state.pd.id, kind:state.pd.kind, gift:state.pd.gift, msg, qty:state.pd.qty});
    toast(`${byId(state.pd.id).name}${state.pd.kind==='refill'?' refill':''} added to your bag`);
  }
  else if (a === 'rfscent') { state.rf.id = el.dataset.id; document.querySelectorAll('.sp').forEach(b => b.classList.toggle('on', b === el)); }
  else if (a === 'rfday') { state.rf.day = +el.dataset.i; document.querySelectorAll('[data-act="rfday"]').forEach(b => b.classList.toggle('on', b === el)); }
  else if (a === 'rfadd') {
    const when = 'Collection ' + state.rfDays[state.rf.day];
    addToCart({id:state.rf.id, kind:'refill', gift:false, msg:'', qty:1, when});
    toast(`${byId(state.rf.id).name} refill added`);
    setTimeout(() => location.hash = '#/cart', 700);
  }
  else if (a === 'cq') { const i = cart[+el.dataset.n]; i.qty += +el.dataset.d; if (i.qty < 1) cart.splice(+el.dataset.n, 1); save(); render(); }
  else if (a === 'rm') { cart.splice(+el.dataset.n, 1); save(); render(); toast('Removed from your bag'); }
  else if (a === 'pay') { state.pay = el.dataset.p; document.querySelectorAll('[data-act="pay"]').forEach(b => b.classList.toggle('on', b === el)); }
  else if (a === 'place') placeOrder();
});

function placeOrder(){
  const v = id => $('#'+id).value.trim();
  const checks = {
    name: v('name').length >= 2,
    phone: /^[3613]\d{7}$/.test(v('phone').replace(/\s|\+973/g, '')),
    area: !!v('area'),
    block: v('block').length >= 3,
  };
  let ok = true;
  for (const k in checks) { $('#f-'+k).classList.toggle('bad', !checks[k]); if (!checks[k]) ok = false; }
  if (!ok) { toast('Please check the red fields'); return; }
  localStorage.setItem('blossom_addr', JSON.stringify({name:v('name'), phone:v('phone'), area:v('area'), block:v('block')}));
  const now = new Date();
  lastOrder = {
    no: 'BL-' + String(now.getTime()).slice(-5), name: v('name'), area: v('area'),
    pay: {benefit:'BenefitPay', card:'Card'}[state.pay],
    total: subtotal() + delivery(), items: cart.slice(),
    time: now.toLocaleString('en-GB', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}),
  };
  localStorage.setItem('blossom_order', JSON.stringify(lastOrder));
  const btn = $('[data-act="place"]'); btn.disabled = true; btn.textContent = 'Placing order...';
  setTimeout(() => { cart = []; save(); location.hash = '#/done'; }, 900);
}

window.addEventListener('hashchange', render);
window.addEventListener('DOMContentLoaded', render);
