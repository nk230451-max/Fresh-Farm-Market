const products = [
  {id:1,name:'Tomato',category:'Vegetables',unit:'1 kg',price:35,emoji:'🍅'},
  {id:2,name:'Potato',category:'Vegetables',unit:'1 kg',price:30,emoji:'🥔'},
  {id:3,name:'Carrot',category:'Vegetables',unit:'1 kg',price:45,emoji:'🥕'},
  {id:4,name:'Spinach',category:'Vegetables',unit:'1 bunch',price:20,emoji:'🥬'},
  {id:5,name:'Banana',category:'Fruits',unit:'1 dozen',price:50,emoji:'🍌'},
  {id:6,name:'Apple',category:'Fruits',unit:'1 kg',price:140,emoji:'🍎'},
  {id:7,name:'Orange',category:'Fruits',unit:'1 kg',price:80,emoji:'🍊'},
  {id:8,name:'Mango',category:'Fruits',unit:'1 kg',price:100,emoji:'🥭'}
];

let cart = [];
let activeCategory = 'All';
const grid = document.getElementById('product-grid');
const searchInput = document.getElementById('search');

function money(value) {
  return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
}

function renderProducts() {
  const term = searchInput.value.trim().toLowerCase();
  const visible = products.filter(p =>
    (activeCategory === 'All' || p.category === activeCategory) &&
    p.name.toLowerCase().includes(term)
  );
  grid.innerHTML = visible.length ? visible.map(p => `
    <article class="product-card">
      <div class="product-image" aria-hidden="true">${p.emoji}</div>
      <h3>${p.name}</h3>
      <div class="product-meta"><span>${p.category}</span><span>${p.unit}</span></div>
      <div class="product-price">${money(p.price)}</div>
      <button class="add-button" data-add="${p.id}">+ Add to cart</button>
    </article>`).join('') : '<p>No products found. Try another search.</p>';
}

function renderCart() {
  const count = cart.reduce((sum,item) => sum + item.quantity,0);
  const total = cart.reduce((sum,item) => sum + item.price * item.quantity,0);
  document.getElementById('cart-count').textContent = count;
  document.getElementById('cart-total').textContent = money(total);
  const holder = document.getElementById('cart-items');
  holder.innerHTML = cart.length ? cart.map(item => `
    <div class="cart-row">
      <div><b>${item.emoji} ${item.name}</b><small>${money(item.price)} / ${item.unit}</small></div>
      <div class="quantity">
        <button data-change="${item.id}" data-delta="-1" aria-label="Decrease ${item.name}">−</button>
        <b>${item.quantity}</b>
        <button data-change="${item.id}" data-delta="1" aria-label="Increase ${item.name}">+</button>
      </div>
    </div>`).join('') : '<p class="empty-cart">Your cart is empty. Add something fresh!</p>';
}

function openCart() {
  document.getElementById('cart-panel').classList.add('open');
  document.getElementById('cart-overlay').classList.add('open');
  document.getElementById('cart-panel').setAttribute('aria-hidden','false');
}
function closeCart() {
  document.getElementById('cart-panel').classList.remove('open');
  document.getElementById('cart-overlay').classList.remove('open');
  document.getElementById('cart-panel').setAttribute('aria-hidden','true');
}

grid.addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (!button) return;
  const product = products.find(p => p.id === Number(button.dataset.add));
  const existing = cart.find(item => item.id === product.id);
  if (existing) existing.quantity++;
  else cart.push({...product,quantity:1});
  renderCart();
  button.textContent = 'Added ✓';
  setTimeout(() => button.textContent = '+ Add to cart',900);
});

document.getElementById('cart-items').addEventListener('click', event => {
  const button = event.target.closest('[data-change]');
  if (!button) return;
  const item = cart.find(p => p.id === Number(button.dataset.change));
  item.quantity += Number(button.dataset.delta);
  if (item.quantity <= 0) cart = cart.filter(p => p.id !== item.id);
  renderCart();
});

document.querySelectorAll('.filter').forEach(button => button.addEventListener('click',() => {
  document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
  button.classList.add('active');
  activeCategory = button.dataset.category;
  renderProducts();
}));
searchInput.addEventListener('input',renderProducts);
document.getElementById('cart-toggle').addEventListener('click',openCart);
document.getElementById('cart-close').addEventListener('click',closeCart);
document.getElementById('cart-overlay').addEventListener('click',closeCart);

const checkoutDialog = document.getElementById('checkout-dialog');
document.getElementById('checkout-button').addEventListener('click',() => {
  if (!cart.length) { alert('Please add at least one product to your cart.'); return; }
  closeCart();
  checkoutDialog.showModal();
});
document.getElementById('checkout-close').addEventListener('click',() => checkoutDialog.close());
document.getElementById('checkout-form').addEventListener('submit',event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const customer = form.get('name');
  const orderSummary = cart.map(item => `${item.name} x ${item.quantity}`).join(', ');
  alert(`Thank you, ${customer}! Your demo order has been received. Items: ${orderSummary}. The store owner must connect a real order system to receive orders.`);
  cart = [];
  renderCart();
  event.currentTarget.reset();
  checkoutDialog.close();
});
document.getElementById('year').textContent = new Date().getFullYear();

renderProducts();
renderCart();
