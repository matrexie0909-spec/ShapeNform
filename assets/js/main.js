/* Shape & Form — local store interactions. No external JavaScript required. */
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const {money, escape: esc} = Store;
const link = p => 'product.html?id='+encodeURIComponent(p.id);
const heart = '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M8 13.5S2 10 2 6.2A2.7 2.7 0 0 1 8 4.6 2.7 2.7 0 0 1 14 6.2C14 10 8 13.5 8 13.5" stroke-linejoin="round"/></svg>';
function openDrawer(d) { if(d && !d.open) d.showModal(); }
function closeDrawer(d) { if(d?.open) d.close(); }
function initShared() {
  const root=document.documentElement, toggle=$('#themeToggle');
  function theme(mode){root.dataset.bsTheme=mode;toggle?.setAttribute('aria-pressed',String(mode==='dark'));}
  theme(Store.get('theme','light'));
  toggle?.addEventListener('click',()=>{const mode=root.dataset.bsTheme==='dark'?'light':'dark';theme(mode);Store.set('theme',mode);});
  const header=$('.site-header');
  if(header&&'IntersectionObserver' in window){
    const sentinel=document.createElement('div');sentinel.setAttribute('aria-hidden','true');
    header.before(sentinel);
    new IntersectionObserver(([entry])=>header.classList.toggle('is-stuck',!entry.isIntersecting)).observe(sentinel);
  }
  $$('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
  $$('[data-bs-toggle="drawer"]').forEach(btn=>btn.onclick=()=>openDrawer($(btn.dataset.bsTarget)));
  $$('[data-bs-dismiss="drawer"]').forEach(btn=>btn.onclick=()=>closeDrawer(btn.closest('dialog')));
  $$('dialog.drawer').forEach(d=>{
    d.addEventListener('click',e=>{
      if(e.target.closest('a')) closeDrawer(d);
      if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) closeDrawer(d);}
    });
  });
  $$('[data-bs-toggle="menu"]').forEach(btn=>{
    const menu=btn.nextElementSibling;
    btn.onclick=()=>{let show=menu.classList.toggle('show');btn.setAttribute('aria-expanded',String(show));};
    document.addEventListener('click',e=>{if(!btn.contains(e.target)){menu.classList.remove('show');btn.setAttribute('aria-expanded','false');}});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('show')){menu.classList.remove('show');btn.setAttribute('aria-expanded','false');btn.focus();}});
  });
  $$('[data-bs-toggle="tooltip"]').forEach(btn=>{btn.title=btn.dataset.bsTitle;btn.onclick=()=>alert(btn.dataset.bsTitle);});
  updateBadge();
}
function updateBadge(){
  const count=Store.cart().reduce((n,i)=>n+i.qty,0);
  $$('[aria-label^="Cart"],[aria-label^="Open cart"]').forEach(el=>{
    el.setAttribute('aria-label','Cart ('+count+' items)');
    const badge=$('.badge',el);if(badge) badge.textContent=count;
  });
  if($('#cartDrawerLabel')) $('#cartDrawerLabel').textContent='Your cart ('+count+')';
}
function card(p, favorite=true){
  const saved=Store.favorites().includes(p.id);
  return '<div class="sm:col-6 xl:col-4"><article class="product"><div class="product-media">'+
    (p.isNew?'<span class="badge theme-primary product-flag">New</span>':'')+
    (favorite?'<button class="btn-icon btn-sm product-fav" type="button" data-fav="'+esc(p.id)+'" aria-pressed="'+saved+'" aria-label="Save '+esc(p.name)+'">'+heart+'</button>':'')+
    '<a href="'+link(p)+'"><div class="ph ph-1x1"><img src="'+esc(p.image)+'" alt="'+esc(p.name)+'"></div></a></div><h3 class="product-title"><a href="'+link(p)+'">'+esc(p.name)+'</a></h3><p class="fs-xs fg-3 mb-1">'+esc(p.size)+' · '+(p.stock?'In stock':'Out of stock')+'</p><p class="product-price mb-0">'+money(p.price)+'</p></article></div>';
}
function cartHTML(checkout=false){
  const lines=Store.lines(), t=Store.totals();
  if(!lines.length) return '<p class="fg-2">Your cart is empty.</p><a class="btn-solid theme-primary" href="index.html#shop">Browse products</a>';
  return '<div class="vstack gap-5 mb-5">'+lines.map((l,i)=>{
    const p=l.product;
    return '<div class="mini-item"><div class="ph ph-1x1">'+(p?'<img src="'+esc(p.image)+'" alt="">':'')+'</div><div class="flex-grow-1"><p class="fw-semibold fs-sm mb-1">'+esc(p?.name||'Unavailable product')+'</p><p class="fg-3 fs-xs mb-1">'+esc(l.variant)+' · '+money(p?.price||0)+' each</p><div class="qty"><button type="button" data-cart="'+i+'" data-delta="-1" aria-label="Decrease quantity">−</button><output>'+l.qty+'</output><button type="button" data-cart="'+i+'" data-delta="1" aria-label="Increase quantity">+</button></div> <button class="btn-text btn-sm" type="button" data-cart="'+i+'" data-delta="remove">Remove</button></div><p class="fw-semibold fs-sm mb-0">'+money((p?.price||0)*l.qty)+'</p></div>';
  }).join('')+'</div><hr class="my-5"><div class="summary-line"><span>Subtotal</span><span>'+money(t.subtotal)+'</span></div><div class="summary-line"><span>Shipping</span><span>'+(t.shipping?money(t.shipping):'Free')+'</span></div><div class="summary-line summary-total"><span>Total</span><span>'+money(t.total)+'</span></div>'+(checkout?'':'<a class="btn-solid theme-primary w-100 mt-5" href="checkout.html">Checkout</a>');
}
function renderCart(){
  updateBadge();
  if($('#cartContent')) $('#cartContent').innerHTML=cartHTML();
  if($('#checkoutCart')) $('#checkoutCart').innerHTML=cartHTML(true);
  const place=$('#placeOrderForm button'); if(place) place.textContent='Place demo order · '+money(Store.totals().total);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-cart]'); if(!b) return;
  const items=Store.cart(), i=Number(b.dataset.cart), item=items[i]; if(!item)return;
  if(b.dataset.delta==='remove'||(b.dataset.delta==='-1'&&item.qty===1)) items.splice(i,1);
  else if(b.dataset.delta==='1'){
    const stock=Store.products().find(p=>p.id===item.id)?.stock||0;
    if(items.filter(x=>x.id===item.id).reduce((n,x)=>n+x.qty,0)>=stock){alert('No more stock available.');return;}
    item.qty++;
  } else item.qty--;
  Store.set('cart',items);renderCart();
  if($('#checkoutFlow')) updateCheckoutAvailability();
});
function initShop(){
  const grid=$('#productGrid');if(!grid)return;
  const products=Store.products(), range=$('#priceRange'), category=$('#categoryFilter'), stock=$('#fStock');
  range.min=0;range.max=Math.max(1350,...products.map(p=>p.price));range.value=range.max;
  [...new Set(products.map(p=>p.category))].forEach(c=>category.add(new Option(c,c)));
  let collection='', savedOnly=false, query='';
  function render(){
    const selected=products.filter(p=>p.price<=+range.value&&(!category.value||p.category===category.value)&&(!stock.checked||p.stock>0)&&(!savedOnly||Store.favorites().includes(p.id))&&(!collection||collection==='Best sellers'||(collection==='New arrivals'&&p.isNew)||(collection==='Sale'&&p.sale))&&(!query||[p.name,p.category,p.description].join(' ').toLowerCase().includes(query)));
    if(collection==='Best sellers'){
      const units={};Store.orders().filter(o=>o.status!=='Cancelled').forEach(o=>o.items.forEach(i=>units[i.id]=(units[i.id]||0)+i.qty));
      selected.sort((a,b)=>(units[b.id]||0)-(units[a.id]||0));
    }
    grid.innerHTML=selected.map(p=>card(p)).join('');
    $('#priceOut').textContent=money(range.value);
    $('#productCount').textContent='Showing '+selected.length+' of '+products.length+' products'+(collection?' · '+collection:'')+(query?' · Search: '+query:'');
    $('#noProducts').hidden=selected.length>0;
  }
  function reset(){range.value=range.max;category.value='';stock.checked=true;collection='';query='';savedOnly=false;$('#favoritesFilter').setAttribute('aria-pressed','false');render();}
  [range,category,stock].forEach(el=>el.addEventListener('input',render));
  $('#resetFilters').onclick=reset;
  $('#favoritesFilter').onclick=()=>{savedOnly=!savedOnly;$('#favoritesFilter').setAttribute('aria-pressed',String(savedOnly));render();};
  grid.onclick=e=>{const b=e.target.closest('[data-fav]');if(!b)return;let list=Store.favorites();list=list.includes(b.dataset.fav)?list.filter(x=>x!==b.dataset.fav):[...list,b.dataset.fav];Store.set('favorites',list);render();};
  $$('a[href="#shop"]').forEach(a=>a.addEventListener('click',()=>{
    const label=a.textContent.trim();reset();
    if([...category.options].some(o=>o.value===label))category.value=label;
    else if(['New arrivals','Best sellers','Sale'].includes(label))collection=label;
    render();
  }));
  const search=$('#searchDrawer input[type="search"]');
  search.addEventListener('input',()=>{
    const q=search.value.trim().toLowerCase();
    const found=products.filter(p=>[p.name,p.category,p.description].join(' ').toLowerCase().includes(q));
    $('#searchResults').innerHTML=q?(found.length?found.map(p=>'<a href="'+link(p)+'" class="mini-item"><div class="ph ph-1x1"><img src="'+esc(p.image)+'" alt=""></div><span>'+esc(p.name)+' · '+money(p.price)+'</span></a>').join(''):'<p>No matches found.</p>'):'';
  });
  search.addEventListener('keydown',e=>{if(e.key==='Enter'){reset();query=search.value.trim().toLowerCase();render();closeDrawer($('#searchDrawer'));location.hash='shop';}});
  render();
}
function initProduct(){
  const add=$('#addToCart');if(!add)return;
  const id=new URLSearchParams(location.search).get('id')||'ridge', p=Store.products().find(p=>p.id===id);
  if(!p){$('#main').innerHTML='<div class="container"><h1>Product unavailable</h1><a href="index.html#shop">Return to shop</a></div>';return;}
  const box=add.closest('.summary'), gallery=$('#galleryMain'), thumbs=$('.gallery-thumbs');
  document.title=p.name+' — Shape & Form';
  $('h1',box).textContent=p.name;
  $('.badge',box).textContent=p.isNew?'New season':p.category;
  const crumbs=$$('.breadcrumb-link');crumbs[1].textContent=p.category;crumbs[2].textContent=p.name;crumbs[2].href=link(p);
  $('.fs-2xl',box).textContent=money(p.price);
  $('.fg-2.mb-6',box).textContent=p.description;
  const photos=p.gallery?.length?[p.image,...p.gallery.filter(x=>x!==p.image)]:[p.image];
  gallery.innerHTML='<img src="'+esc(photos[0])+'" alt="'+esc(p.name)+'">';
  thumbs.innerHTML=photos.map((src,i)=>'<button type="button" class="gallery-thumb '+(!i?'is-active':'')+'" aria-label="Product photo '+(i+1)+'"><div class="ph ph-1x1"><img src="'+esc(src)+'" alt=""></div></button>').join('');
  $$('.gallery-thumb',thumbs).forEach((b,i)=>b.onclick=()=>{$$('.gallery-thumb',thumbs).forEach(x=>x.classList.toggle('is-active',x===b));$('img',gallery).src=photos[i];});
  const stock=$('#stockNotice');stock.textContent=p.stock?p.stock+' in stock':'Out of stock';
  if(id!=='ridge'){
    $$('.option-row',box).forEach(e=>e.parentElement.hidden=true);
    $('.stars',box).parentElement.hidden=true;
    $('#desc').innerHTML='<p>'+esc(p.description)+'</p>';
    $('#spec').innerHTML='<p>Size: '+esc(p.size)+' · Design: '+esc(p.category)+'</p>';
    $('#rev').innerHTML='<p>No reviews yet.</p>';$('#rev-tab').textContent='Reviews';
    $$('.accordion-item',box).slice(1).forEach(e=>e.hidden=true);
  }
  const qty=$('output',box);
  function sync(){add.textContent=p.stock?'Add to cart · '+money(p.price*Number(qty.value)):'Out of stock';add.disabled=!p.stock; }
  $$('[data-step]',box).forEach(b=>b.onclick=()=>{qty.value=String(Math.max(1,Math.min(p.stock||1,Number(qty.value)+Number(b.dataset.step))));sync();});
  add.onclick=()=>{
    const variant=id==='ridge'?$$('input[type="radio"]:checked',box).map(i=>i.parentElement.textContent.trim()).join(' · '):'';
    if(Store.add(id,+qty.value,variant)){renderCart();$('#productNotice').innerHTML='Added to cart. <a href="checkout.html">View cart / Checkout →</a>';}
    else $('#productNotice').textContent='Not enough stock available for that quantity.';
  };
  function tab(b){$$('[data-bs-toggle="tab"]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-selected',String(x===b));const pane=$(x.dataset.bsTarget);pane.classList.toggle('active',x===b);pane.classList.toggle('show',x===b);});}
  $$('[data-bs-toggle="tab"]').forEach(b=>b.onclick=()=>tab(b));
  $('a[href="#rev"]')?.addEventListener('click',()=>tab($('#rev-tab')));
  $('#relatedProducts .row').innerHTML=Store.products().filter(x=>x.id!==id).slice(0,4).map(x=>card(x,false)).join('');
  sync();
}
function updateCheckoutAvailability(){
  const lines=Store.lines(), products=Store.products();
  const valid=lines.length>0&&lines.every(l=>l.product&&lines.filter(x=>x.id===l.id).reduce((n,x)=>n+x.qty,0)<=products.find(p=>p.id===l.id).stock);
  $$('[data-checkout-next],#placeOrderForm button').forEach(b=>b.disabled=!valid);
  const notice=$('#checkoutStatus');
  if(notice) notice.textContent=valid?'':lines.length?'Some items exceed available stock. Adjust your cart.':'Add products to your cart before checking out.';
  return valid;
}
function initCheckout(){
  if(!$('#checkoutFlow'))return;
  const panels=$$('.checkout-step'), steps=$$('#checkoutStepper .stepper-item');
  const notice=document.createElement('p');notice.id='checkoutStatus';notice.className='fg-2';notice.setAttribute('role','status');$('#checkoutFlow').prepend(notice);
  let current=0, placed=false;
  const value=id=>$('#'+id).value.trim();
  const payment=()=>$('input[name="pay"]:checked').value;
  $('#ckCountry').value=Store.get('country','');
  function show(i){
    current=i;panels.forEach((p,j)=>p.hidden=i!==j);steps.forEach((s,j)=>s.classList.toggle('active',j<=i));
    if(i===2){$('#reviewDelivery').textContent=[value('ckFirst')+' '+value('ckLast'),value('ckAddr'),value('ckCity'),value('ckPost'),value('ckCountry'),value('ckDate')].filter(Boolean).join(', ');$('#reviewPayment').textContent=payment()+' (demo)';}
  }
  $$('[data-checkout-next]').forEach(b=>b.onclick=()=>{if(updateCheckoutAvailability()&&$('form',panels[current]).reportValidity())show(current+1);});
  $$('[data-checkout-back]').forEach(b=>b.onclick=()=>show(Math.max(0,current-1)));
  $$('[data-checkout-to]').forEach(b=>b.onclick=()=>show(+b.dataset.checkoutTo));
  [$('#deliveryForm'),$('#paymentForm')].forEach(f=>f.onsubmit=e=>e.preventDefault());
  $('#placeOrderForm').onsubmit=e=>{
    e.preventDefault();if(placed||!updateCheckoutAvailability())return;
    const lines=Store.lines(), products=Store.products(), t=Store.totals();
    const order={id:Store.orderId(),date:new Date().toISOString(),status:'Pending',method:payment(),items:lines.map(l=>({id:l.id,name:l.product.name,price:l.product.price,qty:l.qty,variant:l.variant})),...t};
    lines.forEach(l=>products.find(p=>p.id===l.id).stock-=l.qty);
    if(!Store.set('products',products)||!Store.set('orders',[order,...Store.orders()])||!Store.set('cart',[]))return;
    placed=true;
    if($('#ckSaved').checked)Store.set('country',value('ckCountry'));else Store.set('country','');
    $('#checkoutFlow').innerHTML='<div class="surface surface-pad"><h2 class="fs-xl fw-semibold">Order placed ✓</h2><p>Demo order <strong>'+esc(order.id)+'</strong> recorded. Total: '+money(order.total)+'. No money was charged.</p><a class="btn-solid theme-primary" href="index.html#shop">Continue shopping</a> <a class="btn-text" href="admin.html">View admin orders</a></div>';
    updateBadge();$('#checkoutCart').innerHTML='<p class="fw-semibold">Order total</p><p class="fs-2xl fw-bold">'+money(order.total)+'</p><p class="fg-2">The cart has been cleared.</p>';
  };
  show(0);updateCheckoutAvailability();
}
function initInfo(){
  const content={
    '30-day returns':'The original store offers returns for 30 days. This demo does not process real returns.',
    Shipping:'Free shipping on orders of ₱1,000 or more; otherwise ₱50.',
    Returns:'The original store offers 30-day returns. This is a demonstration site.',
    Contact:'Contact information has not been configured.',
    'Our makers':'Explore the collection and its care notes in the Look section.',
    Repairs:'See the Care and Repair section for more information.',
    Careers:'No career listings have been configured.',
    Privacy:'Demo cart, inventory, saved items, newsletter and orders are stored locally in this browser. No information is sent to a server.',
    Terms:'Demo orders only. No real payments or deliveries are processed.',
    Cookies:'This demo uses browser local storage to keep your cart and settings.',
    'Gift cards':'Gift cards are not available in this demo.'
  };
  $$('a[href="#"]').forEach(a=>a.onclick=e=>{
    e.preventDefault();const name=a.textContent.trim();
    if(name==='Track order'){const id=prompt('Enter your demo order ID');if(id){const order=Store.orders().find(o=>o.id===id.trim().toUpperCase());alert(order?order.id+' — '+order.status:'Order not found in this browser.');}return;}
    if(name==='Repairs'||name==='Our makers'){location.href='index.html#journal';return;}
    alert(content[name]||'This section has not been configured.');
  });
  const newsletter=$('#newsletterForm');if(newsletter)newsletter.onsubmit=e=>{e.preventDefault();if(!newsletter.reportValidity())return;const email=$('input',newsletter).value.trim();const list=Store.get('subscribers',[]);if(!list.includes(email))Store.set('subscribers',[...list,email]);newsletter.reset();alert('Subscription saved locally for this demo. No email is sent.');};
}
initShared();initShop();initProduct();renderCart();initCheckout();initInfo();
