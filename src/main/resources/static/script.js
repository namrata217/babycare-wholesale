const $=s=>document.querySelector(s),inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let cart=load('bc_cart',{}),wish=load('bc_wish',[]),cat='All',coupon=load('bc_coupon',''),last=null;
let S={wa:'',coupon:'',cpct:0,free:5000,ship:150},P=[];
const find=id=>P.find(x=>x.id==id);
const ico=p=>p.img?`<img class="ph" src="${p.img}" alt="">`:p.e;
const out=p=>typeof p.s=='number'&&p.s<p.q;
const disc=q=>q>=48?.9:q>=24?.93:q>=12?.96:1;
const unit=(p,q)=>p.p*disc(q);

function toast(m){$('#toastMsg').textContent=m;bootstrap.Toast.getOrCreateInstance($('#toast'),{delay:1800}).show()}
function bump(el){el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}

/* ---------- shop ---------- */
function chips(){const cs=['All',...new Set(P.map(x=>x.c))];
 $('#catChips').innerHTML=cs.map(c=>`<button class="chip ${c==cat?'on':''}" data-c="${c}">${c}</button>`).join('')}
function list(){
 const q=$('#search').value.trim().toLowerCase(),mx=+$('#maxp').value,s=$('#sort').value;
 let r=P.filter(x=>(cat=='All'||x.c==cat)&&x.p<=mx&&x.n.toLowerCase().includes(q));
 if(s=='lo')r.sort((a,b)=>a.p-b.p);if(s=='hi')r.sort((a,b)=>b.p-a.p);if(s=='az')r.sort((a,b)=>a.n.localeCompare(b.n));
 $('#empty').classList.toggle('d-none',r.length>0);
 $('#grid').innerHTML=r.map((x,i)=>`<div class="col-6 col-md-4 col-lg-3"><div class="pcard" style="animation-delay:${i*40}ms">
  <div class="pimg" style="background:${x.bg}" data-qv="${x.id}">${x.t?`<span class="ptag">${x.t}</span>`:''}${x.img?`<img class="ph" src="${x.img}" alt="${x.n}">`:`<span>${x.e}</span>`}
  <button class="wish ${wish.includes(x.id)?'on':''}" data-w="${x.id}" aria-label="Wishlist"><i class="bi bi-heart${wish.includes(x.id)?'-fill':''}"></i></button></div>
  <div class="pbody"><div class="moq">${x.c}</div><div class="pname">${x.n}</div>
  <div class="price my-1"><b>${inr(x.p)}</b><s>${inr(x.m)}</s></div><div class="moq mb-2">Min. order ${x.q} pcs</div>
  ${out(x)?'<button class="btn btn-secondary btn-sm mt-auto" disabled>Out of stock</button>':`<button class="btn btn-sun btn-sm mt-auto" data-add="${x.id}">Add ${x.q} to cart</button>`}</div></div></div>`).join('')}

/* ---------- cart ---------- */
function totals(){let sub=0,mrp=0,n=0;
 for(const id in cart){const p=find(id),q=cart[id];sub+=unit(p,q)*q;mrp+=p.m*q;n+=q}
 const cd=coupon&&coupon==S.coupon.toUpperCase()?sub*S.cpct/100:0,ship=sub-cd>=S.free||!n?0:S.ship;
 return{sub,mrp,n,cd,ship,total:sub-cd+ship}}
function renderCart(){
 save('bc_cart',cart);const ids=Object.keys(cart),t=totals();
 $('#cartCount').textContent=ids.length;bump($('#cartCount'));
 $('#cartItems').innerHTML=ids.length?ids.map(id=>{const p=find(id),q=cart[id];return`<div class="ci">
  <div class="t" style="background:${p.bg}">${ico(p)}</div><div class="flex-grow-1"><div class="fw-bold">${p.n}</div>
  <div class="moq">${inr(unit(p,q))} each${disc(q)<1?' (bulk rate)':''}</div>
  <div class="qty mt-1"><button data-dec="${id}">−</button><span>${q}</span><button data-inc="${id}">+</button></div></div>
  <div class="text-end"><b>${inr(unit(p,q)*q)}</b><br><button class="btn btn-sm text-danger p-0" data-rm="${id}"><i class="bi bi-trash"></i></button></div></div>`}).join('')
  :'<p class="text-center text-muted mt-5">Your cart is empty. Add products in the shop.</p>';
 $('#cartFoot').innerHTML=ids.length?`<div class="input-group my-3"><input id="cpn" class="form-control" placeholder="Coupon code" value="${coupon}"><button class="btn btn-outline-navy" id="applyCpn">Apply</button></div>
  <div class="d-flex justify-content-between"><span>Subtotal</span><span>${inr(t.sub)}</span></div>
  ${t.cd?`<div class="d-flex justify-content-between text-success"><span>Coupon ${coupon}</span><span>−${inr(t.cd)}</span></div>`:''}
  <div class="d-flex justify-content-between"><span>Delivery</span><span>${t.ship?inr(t.ship):'Free'}</span></div>
  <div class="d-flex justify-content-between fw-bold fs-5 my-2"><span>Total</span><span>${inr(t.total)}</span></div>
  <button class="btn btn-navy w-100" id="goCheckout">Checkout</button>
  <button class="btn btn-link text-danger w-100" id="clearCart">Clear cart</button>`:''}
function add(id,q){const p=find(id),n=q||p.q;if(typeof p.s=='number'&&(cart[id]||0)+n>p.s){toast('Only '+p.s+' pcs in stock');return}cart[id]=(cart[id]||0)+n;renderCart();toast(p.n+' added to cart')}
function setQty(id,q){const p=find(id);if(q<p.q)delete cart[id];else if(typeof p.s=='number'&&q>p.s)toast('Only '+p.s+' pcs in stock');else cart[id]=q;renderCart()}

/* ---------- wishlist ---------- */
function renderWish(){save('bc_wish',wish);$('#wishCount').textContent=wish.length;
 $('#wishItems').innerHTML=wish.length?wish.map(id=>{const p=find(id);return`<div class="ci"><div class="t" style="background:${p.bg}">${ico(p)}</div>
  <div class="flex-grow-1"><div class="fw-bold">${p.n}</div><div class="moq">${inr(p.p)} · min ${p.q} pcs</div></div>
  <button class="btn btn-sun btn-sm" data-add="${id}">Add</button><button class="btn btn-sm text-danger" data-w="${id}"><i class="bi bi-x-lg"></i></button></div>`}).join('')
  :'<p class="text-center text-muted mt-5">Tap the heart on a product to save it here.</p>'}
function toggleWish(id){id=+id;const was=wish.includes(id);wish=was?wish.filter(x=>x!=id):[...wish,id];
 renderWish();list();bump($('#wishCount'));toast(was?'Removed from wishlist':find(id).n+' saved to wishlist');
 document.querySelectorAll('.qvw').forEach(b=>{const on=wish.includes(+b.dataset.w);b.innerHTML=`<i class="bi bi-heart${on?'-fill':''}"></i> ${on?'Saved':'Save to wishlist'}`})}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
 const g=s=>e.target.closest(s);let el;
 if(el=g('[data-c]')){cat=el.dataset.c;chips();list();$('#shop').scrollIntoView()}
 else if(el=g('[data-w]')){e.stopPropagation();toggleWish(el.dataset.w)}
 else if(el=g('[data-add]')){add(+el.dataset.add);const m=bootstrap.Modal.getInstance($('#qvModal'));m&&m.hide()}
 else if(el=g('[data-addq]')){add(+el.dataset.addq,+$('#qvQty').value);bootstrap.Modal.getInstance($('#qvModal')).hide()}
 else if(el=g('[data-inc]'))setQty(el.dataset.inc,cart[el.dataset.inc]+1);
 else if(el=g('[data-dec]'))setQty(el.dataset.dec,cart[el.dataset.dec]-1);
 else if(el=g('[data-rm]')){delete cart[el.dataset.rm];renderCart()}
 else if(g('#clearCart')){cart={};renderCart()}
 else if(g('#applyCpn')){const v=$('#cpn').value.trim().toUpperCase();coupon=v&&v==S.coupon.toUpperCase()?v:'';save('bc_coupon',coupon);renderCart();toast(coupon?'Coupon applied':'Invalid coupon code')}
 else if(g('#goCheckout')){bootstrap.Offcanvas.getInstance($('#cartCanvas')).hide();$('#coTotal').textContent=inr(totals().total);bootstrap.Modal.getOrCreateInstance($('#coModal')).show()}
 else if(el=g('[data-qv]')){const p=find(el.dataset.qv);
  $('#qvBody').innerHTML=`<div class="modal-body p-0"><div class="row g-0"><div class="col-md-6 d-grid place-items-center" style="background:${p.bg};min-height:260px;font-size:7rem;place-items:center">${ico(p)}</div>
  <div class="col-md-6 p-4"><button class="btn-close float-end" data-bs-dismiss="modal"></button><div class="moq">${p.c}</div><h4>${p.n}</h4>
  <div class="price mb-2"><b>${inr(p.p)}</b><s>${inr(p.m)}</s> <span class="badge text-bg-success">${Math.round(100-p.p/p.m*100)}% off MRP</span></div>
  <p class="small">Bulk rate: 12+ pcs 4% off, 24+ pcs 7% off, 48+ pcs 10% off. Minimum order ${p.q} pieces.</p>
  <label class="small fw-bold">Quantity</label><input id="qvQty" type="number" class="form-control mb-3" min="${p.q}" step="1" value="${p.q}">
  <button class="btn btn-navy w-100 mb-2" data-addq="${p.id}">Add to cart</button>
  <button class="btn btn-outline-navy w-100 qvw" data-w="${p.id}"><i class="bi bi-heart${wish.includes(p.id)?'-fill':''}"></i> ${wish.includes(p.id)?'Saved':'Save to wishlist'}</button></div></div></div>`;
  bootstrap.Modal.getOrCreateInstance($('#qvModal')).show()}
 else if(g('#toTop'))scrollTo({top:0})});
['#search','#sort','#maxp'].forEach(s=>$(s).addEventListener('input',list));

document.addEventListener('input',e=>{if(e.target.id=='qvQty'){const p=find(document.querySelector('[data-addq]').dataset.addq);if(+e.target.value<p.q)e.target.value=p.q}});

/* forms */
document.querySelectorAll('.needs-validation').forEach(f=>f.addEventListener('submit',e=>{
 e.preventDefault();f.classList.add('was-validated');if(!f.checkValidity())return;
 if(f.id=='contactForm')sendContact(f);
 else order(f)}));
async function boot(){
 try{[P,S]=await Promise.all([fetch('/api/products').then(r=>r.json()),fetch('/api/settings').then(r=>r.json())])}catch(e){toast('Cannot reach the server')}
 for(const id in cart)if(!find(id))delete cart[id];
 wish=wish.filter(id=>find(id));
 const t=$('#topbar');if(t)t.innerHTML=`<i class="bi bi-truck"></i> Free delivery above ${inr(S.free)} &nbsp;|&nbsp; Bulk discounts from 12 pieces`+(S.coupon?` &nbsp;|&nbsp; Use code <b>${S.coupon}</b> for ${S.cpct}% off`:'');
 chips();list();renderCart();renderWish()}
async function order(f){
 const d=Object.fromEntries(new FormData(f)),btn=f.querySelector('button');btn.disabled=true;
 try{
  const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...d,coupon,items:Object.keys(cart).map(i=>({id:+i,qty:cart[i]}))})});
  const o=await r.json();
  if(!r.ok){toast(o.message||'Could not place the order');await boot();btn.disabled=false;return}
  const lines=o.items.map(i=>`• ${i.n} x ${i.q} @ ${inr(i.price)} = ${inr(i.q*i.price)}`).join('\n');
  const msg=`New order ${o.code}\n${lines}\nSubtotal: ${inr(o.sub)}${o.cd?'\nCoupon: -'+inr(o.cd):''}\nDelivery: ${o.ship?inr(o.ship):'Free'}\nTotal: ${inr(o.total)}\n\nName: ${o.name}\nShop: ${o.shop||'-'}\nPhone: ${o.phone}\nAddress: ${o.addr}, ${o.pin}\nPayment: ${o.pay}`;
  $('#waLink').href=`https://wa.me/${S.wa}?text=${encodeURIComponent(msg)}`;
  cart={};coupon='';save('bc_coupon','');renderCart();f.reset();f.classList.remove('was-validated');
  bootstrap.Modal.getInstance($('#coModal')).hide();
  $('#okMsg').textContent=`Order ${o.code} is placed. Total ${inr(o.total)}. Tap below to send the order details to the shop on WhatsApp.`;
  bootstrap.Modal.getOrCreateInstance($('#okModal')).show();boot();
 }catch(e){toast('Cannot reach the server. Try again.')}
 btn.disabled=false}

/* scroll effects */
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.15});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
addEventListener('scroll',()=>$('#toTop').classList.toggle('show',scrollY>500));
$('#yr').textContent=new Date().getFullYear();
async function sendContact(f){
 const d=Object.fromEntries(new FormData(f)),b=f.querySelector('button');b.disabled=true;
 try{const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});
  if(r.ok){f.reset();f.classList.remove('was-validated');toast('Thanks! We will call you back soon.')}
  else toast((await r.json()).message||'Could not send your message')}
 catch(e){toast('Cannot reach the server. Try again.')}
 b.disabled=false}
boot();
