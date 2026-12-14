/* Admin dashboard: changes are shared with the storefront using localStorage. */
let editingId=null;
const editor=$('#productEditor');
function renderAdmin(){
  const products=Store.products(), orders=Store.orders(), active=orders.filter(o=>o.status!=='Cancelled');
  const metrics=[['Products',products.length],['Units in stock',products.reduce((n,p)=>n+p.stock,0)],['Orders',active.length],['Demo sales',money(active.reduce((n,o)=>n+o.subtotal,0))]];
  $('#metrics').innerHTML=metrics.map(([label,value])=>'<div class="surface surface-pad"><p class="fs-sm fg-2 mb-2">'+label+'</p><p class="fs-2xl fw-bold mb-0">'+value+'</p></div>').join('');
  const query=$('#inventorySearch').value.toLowerCase();
  $('#inventoryRows').innerHTML=products.filter(p=>(p.name+' '+p.category).toLowerCase().includes(query)).map(p=>'<tr><td><div class="d-flex align-items-center gap-3"><img src="'+esc(p.image)+'" alt=""><a href="'+link(p)+'">'+esc(p.name)+'</a></div></td><td>'+esc(p.category)+'</td><td>'+money(p.price)+'</td><td>'+p.stock+'</td><td><span class="badge badge-subtle '+(p.stock?'theme-success':'theme-danger')+'">'+(p.stock?'In stock':'Out of stock')+'</span></td><td><button class="btn-outline theme-secondary btn-sm" type="button" data-edit="'+esc(p.id)+'">Edit</button> <button class="btn-text btn-sm" type="button" data-delete="'+esc(p.id)+'">Remove</button></td></tr>').join('')||'<tr><td colspan="6">No matching products.</td></tr>';
  $('#orderRows').innerHTML=orders.map(o=>'<tr><td><strong>'+esc(o.id)+'</strong><div class="fs-xs fg-3">'+new Date(o.date).toLocaleString()+'</div></td><td>'+o.items.map(i=>esc(i.name)+' × '+i.qty).join('<br>')+'</td><td>'+esc(o.method)+'</td><td>'+money(o.total)+'</td><td><select class="form-control" data-order="'+esc(o.id)+'" aria-label="Order '+esc(o.id)+' status" '+(o.status==='Cancelled'?'disabled':'')+'>'+['Pending','Completed','Cancelled'].map(s=>'<option '+(s===o.status?'selected':'')+'>'+s+'</option>').join('')+'</select></td></tr>').join('')||'<tr><td colspan="5">No orders yet. Complete a demo checkout to see it here.</td></tr>';
}
function editProduct(p){
  editingId=p?.id||null;
  $('#editTitle').textContent=p?'Edit product':'Add product';
  const values={Name:p?.name||'',Category:p?.category||'Vases & Mugs',Price:p?.price||'',Stock:p?.stock??0,Size:p?.size||'Small',Image:p?.image||'img/vaser.png',Description:p?.description||''};
  for(const [k,v] of Object.entries(values)) $('#edit'+k).value=v;
  $('#editNew').checked=!!p?.isNew;$('#editSale').checked=!!p?.sale;
  openDrawer(editor);
}
$('#newProduct').onclick=()=>editProduct();
$('#inventorySearch').oninput=renderAdmin;
$('#inventoryRows').onclick=e=>{
  const edit=e.target.closest('[data-edit]'), remove=e.target.closest('[data-delete]');
  const products=Store.products();
  if(edit) editProduct(products.find(p=>p.id===edit.dataset.edit));
  if(remove){
    const p=products.find(p=>p.id===remove.dataset.delete);
    if(Store.orders().some(o=>o.status!=='Cancelled'&&o.items.some(i=>i.id===p.id))){alert('This product has order history. Set its stock to zero instead.');return;}
    if(confirm('Remove '+p.name+' from the collection?')){
      Store.set('products',products.filter(x=>x.id!==p.id));
      Store.set('cart',Store.cart().filter(x=>x.id!==p.id));
      Store.set('favorites',Store.favorites().filter(x=>x!==p.id));
      renderAdmin();$('#adminNotice').textContent='Product removed.';
    }
  }
};
$('#productForm').onsubmit=e=>{
  e.preventDefault();if(!e.target.reportValidity())return;
  const products=Store.products(), old=products.find(p=>p.id===editingId);
  const get=k=>$('#edit'+k).value.trim();
  if(!get('Name')||!get('Size')||!get('Description')){alert('Please fill in all product details.');return;}
  const p={...old,id:editingId||'p-'+Date.now().toString(36),name:get('Name'),category:get('Category'),price:+get('Price'),stock:+get('Stock'),size:get('Size'),image:get('Image'),description:get('Description'),isNew:$('#editNew').checked,sale:$('#editSale').checked};
  if(old) products[products.indexOf(old)]=p;else products.push(p);
  if(Store.set('products',products)){closeDrawer(editor);renderAdmin();$('#adminNotice').textContent='Product saved. The storefront uses the updated inventory.';}
};
$('#orderRows').onchange=e=>{
  const b=e.target.closest('[data-order]');if(!b)return;
  const orders=Store.orders(), o=orders.find(x=>x.id===b.dataset.order);
  if(b.value==='Cancelled'){
    if(!confirm('Cancel this order and return its products to stock?')){b.value=o.status;return;}
    const products=Store.products();o.items.forEach(i=>{const p=products.find(x=>x.id===i.id);if(p)p.stock+=i.qty;});Store.set('products',products);
  }
  o.status=b.value;Store.set('orders',orders);renderAdmin();
};
$('#exportSales').onclick=()=>{
  const csvCell=v=>'"'+String(v??'').replace(/^[=+\-@\t\r]/,"'$&").replace(/"/g,'""')+'"';
  const rows=[['Order ID','Date','Product','Variant','Quantity','Unit price (PHP)','Line sales (PHP)','Status','Payment method']];
  Store.orders().filter(o=>o.status!=='Cancelled').forEach(o=>o.items.forEach(i=>rows.push([o.id,o.date,i.name,i.variant,i.qty,i.price,i.qty*i.price,o.status,o.method])));
  const blob=new Blob(['\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8;'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Shape-and-Form-Sales.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
renderAdmin();
