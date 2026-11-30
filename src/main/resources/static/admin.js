const $=s=>document.querySelector(s),inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
let tok=sessionStorage.adm||'',prods=[],orders=[],msgs=[],S={},editId=null,img='';
// Customer text is shown in this panel, so always escape it.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stColor={New:'primary',Confirmed:'info',Dispatched:'warning',Delivered:'success',Cancelled:'secondary'};
const ico=p=>p.img?`<img class="ph" src="${p.img}" alt="">`:p.e;

async function api(url,method='GET',body){
 const r=await fetch(url,{method,headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:body===undefined?undefined:JSON.stringify(body)});
 if(r.status==401){sessionStorage.removeItem('adm');location.reload();throw 0}
 const j=await r.json().catch(()=>null);
 if(!r.ok){alert((j&&j.message)||'Something went wrong');throw 0}
 return j}
async function loadAll(){[prods,orders,msgs,S]=await Promise.all([api('/api/admin/products'),api('/api/admin/orders'),api('/api/admin/messages'),api('/api/settings')]);dash();plist();olist();mlist();fillSet()}
const openApp=()=>{$('#login').classList.add('d-none');$('#app').classList.remove('d-none');loadAll()};
if(tok)openApp();
$('#loginForm').onsubmit=async e=>{e.preventDefault();
 const r=await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:$('#pin').value})});
 if(r.ok){tok=(await r.json()).token;sessionStorage.adm=tok;openApp()}else{$('#pin').value='';$('#pin').classList.add('is-invalid')}};
$('#logout').onclick=()=>{sessionStorage.removeItem('adm');location.reload()};
$('#tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;
 document.querySelectorAll('#tabs .nav-link').forEach(x=>x.classList.toggle('active',x==b));
 ['dash','prods','orders','msgs','set'].forEach(t=>$('#'+t).classList.toggle('d-none',t!=b.dataset.tab))};

/* dashboard */
function dash(){
 const live=orders.filter(o=>o.status!='Cancelled'),low=prods.filter(p=>p.s<=p.q*2);
 $('#stats').innerHTML=[['Orders',orders.length],['New orders',orders.filter(o=>o.status=='New').length],['Sales',inr(live.reduce((a,o)=>a+o.total,0))],['Low or out of stock',low.length]]
  .map(([l,v])=>`<div class="col-6 col-lg-3"><div class="st"><b>${v}</b>${l}</div></div>`).join('');
 $('#recent').innerHTML=orders.length?`<div class="st p-2"><table class="table mb-0">${orders.slice(0,5).map(o=>`<tr><td>${o.code}</td><td>${esc(o.name)}</td><td>${inr(o.total)}</td><td><span class="badge text-bg-${stColor[o.status]}">${o.status}</span></td></tr>`).join('')}</table></div>`
  :'<p class="text-muted">No orders yet. Orders placed on the shop appear here.</p>'}

/* products */
function plist(){const q=$('#pq').value.toLowerCase();
 $('#cl').innerHTML=[...new Set(prods.map(p=>p.c))].map(c=>`<option>${c}</option>`).join('');
 $('#pbody').innerHTML=prods.filter(p=>p.n.toLowerCase().includes(q)).map(p=>`<tr>
  <td><div class="thumb" style="background:${p.bg}">${ico(p)}</div></td><td><b>${p.n}</b><br><small class="text-muted">${p.c}</small></td>
  <td>${inr(p.p)}<br><small class="text-muted"><s>${inr(p.m)}</s></small></td><td>${p.q}</td>
  <td><input type="number" min="0" value="${p.s}" class="form-control form-control-sm" style="width:80px" data-stock="${p.id}"></td>
  <td><div class="form-check form-switch"><input class="form-check-input" type="checkbox" ${p.hide?'':'checked'} data-show="${p.id}"></div></td>
  <td class="text-nowrap"><button class="btn btn-sm" data-edit="${p.id}"><i class="bi bi-pencil"></i></button><button class="btn btn-sm text-danger" data-del="${p.id}"><i class="bi bi-trash"></i></button></td></tr>`).join('')}
$('#pq').oninput=plist;
$('#pbody').onchange=async e=>{const t=e.target,id=t.dataset.stock||t.dataset.show,p=prods.find(x=>x.id==id);if(!p)return;
 if(t.dataset.stock)p.s=Math.max(0,+t.value);else p.hide=!t.checked;
 await api('/api/admin/products/'+id,'PUT',p);dash()};
$('#pbody').onclick=async e=>{const b=e.target.closest('[data-edit],[data-del]');if(!b)return;
 if(b.dataset.edit)form(+b.dataset.edit);
 else if(confirm('Delete this product?')){await api('/api/admin/products/'+b.dataset.del,'DELETE');prods=prods.filter(p=>p.id!=b.dataset.del);plist();dash()}};
$('#addP').onclick=()=>form(null);
function form(id){editId=id;const f=$('#pf'),p=id?prods.find(x=>x.id==id):{e:'🧸',bg:'#dcebf5',q:6,s:50};
 f.reset();$('#pmT').textContent=id?'Edit product':'Add product';
 for(const k of['n','c','tag','p','m','q','s','e','bg'])f.elements[k].value=(k=='tag'?p.t:p[k])??'';
 f.elements.hide.checked=!!p.hide;img=p.img||'';prev();bootstrap.Modal.getOrCreateInstance($('#pm')).show()}
const prev=()=>$('#pprev').innerHTML=img?`<img src="${img}" style="height:70px;border-radius:10px"> <button type="button" class="btn btn-sm text-danger" id="rmImg">Remove</button>`:'';
$('#pprev').onclick=e=>{if(e.target.id=='rmImg'){img='';prev()}};
$('#pimg').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
 r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,500/Math.max(im.width,im.height)),c=document.createElement('canvas');
  c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);img=c.toDataURL('image/jpeg',.75);prev()};im.src=r.result};r.readAsDataURL(f)};
$('#pf').onsubmit=async e=>{e.preventDefault();const v=e.target.elements;
 const o={n:v.n.value.trim(),c:v.c.value.trim(),t:v.tag.value.trim()||null,p:+v.p.value,m:+v.m.value,q:+v.q.value,s:+v.s.value,e:v.e.value||'🧸',bg:v.bg.value,hide:v.hide.checked,img:img||null};
 const saved=editId?await api('/api/admin/products/'+editId,'PUT',o):await api('/api/admin/products','POST',o);
 prods=editId?prods.map(p=>p.id==editId?saved:p):[...prods,saved];
 bootstrap.Modal.getInstance($('#pm')).hide();plist();dash()};

/* orders */
function olist(){const f=$('#of').value,r=orders.filter(o=>!f||o.status==f);
 $('#obody').innerHTML=r.length?r.map(o=>`<tr><td><b>${o.code}</b><br><small class="text-muted">${new Date(o.date).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})}</small></td>
  <td>${esc(o.name)}<br><small class="text-muted">${esc(o.shop)} ${esc(o.phone)}</small></td><td>${inr(o.total)}</td>
  <td><select class="form-select form-select-sm" style="width:130px" data-os="${o.id}">${Object.keys(stColor).map(s=>`<option ${s==o.status?'selected':''}>${s}</option>`).join('')}</select></td>
  <td><button class="btn btn-sm btn-outline-navy" data-ov="${o.id}">View</button></td></tr>`).join(''):'<tr><td colspan="5" class="text-center text-muted py-4">No orders</td></tr>'}
$('#of').onchange=olist;
$('#obody').onchange=async e=>{const id=e.target.dataset.os;if(!id)return;
 try{const o=await api('/api/admin/orders/'+id+'/status','PATCH',{status:e.target.value});orders=orders.map(x=>x.id==id?o:x);prods=await api('/api/admin/products');plist();dash()}catch(x){olist()}};
$('#obody').onclick=e=>{const b=e.target.closest('[data-ov]');if(!b)return;const o=orders.find(x=>x.id==b.dataset.ov);
 $('#ob').innerHTML=`<div class="modal-header"><h5 class="mb-0">Order ${o.code}</h5><button class="btn-close" data-bs-dismiss="modal"></button></div><div class="modal-body">
  <p class="mb-2"><b>${esc(o.name)}</b> ${o.shop?'('+esc(o.shop)+')':''}<br>${esc(o.phone)}<br>${esc(o.addr)}, ${esc(o.pin)}<br>Payment: ${esc(o.pay)}</p>
  <table class="table table-sm">${o.items.map(i=>`<tr><td>${esc(i.n)}</td><td>${i.q} × ${inr(i.price)}</td><td class="text-end">${inr(i.q*i.price)}</td></tr>`).join('')}
  <tr><td colspan="2">Coupon</td><td class="text-end">−${inr(o.cd)}</td></tr><tr><td colspan="2">Delivery</td><td class="text-end">${o.ship?inr(o.ship):'Free'}</td></tr>
  <tr class="fw-bold"><td colspan="2">Total</td><td class="text-end">${inr(o.total)}</td></tr></table>
  <a class="btn btn-navy w-100" target="_blank" href="https://wa.me/91${o.phone}?text=${encodeURIComponent('Hello '+o.name+', your order '+o.code+' is '+o.status.toLowerCase()+'. Total '+inr(o.total)+'. Thank you, Babycare Wholesale Narayangaon.')}"><i class="bi bi-whatsapp"></i> Message customer</a></div>`;
 bootstrap.Modal.getOrCreateInstance($('#om')).show()};

/* settings */
function fillSet(){for(const k in S)if($('#setForm').elements[k])$('#setForm').elements[k].value=S[k]}
$('#setForm').onsubmit=async e=>{e.preventDefault();const v=e.target.elements;
 S=await api('/api/admin/settings','PUT',{wa:v.wa.value,coupon:v.coupon.value.trim(),cpct:+v.cpct.value,free:+v.free.value,ship:+v.ship.value});alert('Settings saved')};

/* messages from the contact form */
function mlist(){$('#mbody').innerHTML=msgs.length?msgs.map(m=>`<tr><td>${new Date(m.date).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})}</td>
  <td>${esc(m.name)}<br><small class="text-muted">${esc(m.phone)}</small></td><td style="white-space:pre-wrap">${esc(m.message)}</td>
  <td class="text-nowrap"><a class="btn btn-sm" target="_blank" href="https://wa.me/91${esc(m.phone)}"><i class="bi bi-whatsapp"></i></a><button class="btn btn-sm text-danger" data-dm="${m.id}"><i class="bi bi-trash"></i></button></td></tr>`).join('')
  :'<tr><td colspan="4" class="text-center text-muted py-4">No messages</td></tr>'}
$('#mbody').onclick=async e=>{const b=e.target.closest('[data-dm]');if(!b||!confirm('Delete this message?'))return;
 await api('/api/admin/messages/'+b.dataset.dm,'DELETE');msgs=msgs.filter(m=>m.id!=b.dataset.dm);mlist()};
