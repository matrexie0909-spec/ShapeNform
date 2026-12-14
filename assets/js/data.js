/* Shared demo data — edit the starting inventory here. */
const Store = (() => {
  const prefix = 'shape-form-v1:';
  const initial = [
    {id:'ridge', name:'Ridge Cooper Vase', price:700, stock:10, size:'Small', category:'Vases & Mugs', image:'img/vaser.png', isNew:true, description:'Hand-spun clay, versatile style with a stay-cool cast handle. Holds water and flowers.', gallery:['img/vaser.png','img/vasetop.png','img/vasehand.png','img/vase use.png']},
    {id:'tranquility', name:'Tranquility', price:595, stock:10, size:'Medium', category:'Bust Sculptures', image:'img/driftwood.jpg', isNew:true, description:'A decorative sculptural piece for your collection.'},
    {id:'marl', name:'Marl Mug', price:240, stock:10, size:'Small', category:'Vases & Mugs', image:'img/mug.jpg', isNew:true, description:'A small mug for everyday use.'},
    {id:'flax', name:'Flax Mug', price:240, stock:10, size:'Small', category:'Versatile', image:'img/flax.jpg', description:'A versatile mug with a distinctive finish.'},
    {id:'ember', name:'Ember Glass', price:1350, stock:10, size:'Medium', category:'Intricate', image:'img/ember.jpg', description:'A statement glass piece for your collection.'},
    {id:'ring', name:'Ring of Fate', price:535, stock:10, size:'Small', category:'Abstract', image:'img/crate.jpg', description:'An abstract decorative piece.'}
  ];
  function get(key, fallback) {
    try { const value = localStorage.getItem(prefix+key); return value === null ? fallback : JSON.parse(value); }
    catch { return fallback; }
  }
  function set(key, value) {
    try { localStorage.setItem(prefix+key, JSON.stringify(value)); return true; }
    catch { alert('Browser storage is unavailable. Use Live Server and enable site storage.'); return false; }
  }
  const products = () => get('products', initial);
  const cart = () => get('cart', []);
  const orders = () => get('orders', []);
  const favorites = () => get('favorites', []);
  const money = n => '₱'+Number(n).toLocaleString('en-PH',{maximumFractionDigits:2});
  const escape = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function lines() {
    const list = products();
    return cart().map(item => ({...item, product:list.find(p=>p.id===item.id)}));
  }
  function totals() {
    const subtotal = lines().reduce((sum,l)=>sum+(l.product?.price||0)*l.qty,0);
    const shipping = subtotal && subtotal < 1000 ? 50 : 0;
    return {subtotal, shipping, total:subtotal+shipping};
  }
  function add(id, qty, variant='') {
    const product = products().find(p=>p.id===id), items = cart();
    const current = items.filter(i=>i.id===id).reduce((n,i)=>n+i.qty,0);
    if (!product || current+qty>product.stock) return false;
    const existing = items.find(i=>i.id===id && i.variant===variant);
    if(existing) existing.qty+=qty; else items.push({id,qty,variant});
    return set('cart',items);
  }
  const orderId = () => 'SF-'+Date.now().toString(36).toUpperCase();
  return {get,set,products,cart,orders,favorites,money,escape,lines,totals,add,orderId};
})();
