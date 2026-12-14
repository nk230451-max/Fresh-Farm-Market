const PHONE_NUMBER = "917904960995";

const products = [
  { id: 1, name: "Coconut Sapling (Tall / Hybrid)", cat: "saplings", price: 150, unit: "1 sapling", tag: "POPULAR", emoji: "🌴" },
  { id: 2, name: "Grafted Orange Sapling", cat: "saplings", price: 180, unit: "1 plant", tag: "GRAFTED", emoji: "🍊" },
  { id: 3, name: "Indian Cork Tree (Mara Malli)", cat: "saplings", price: 120, unit: "6–9 ft sapling", tag: "SHADE TREE", emoji: "🌳" },
  { id: 4, name: "Fresh Tender Coconut", cat: "fruits", price: 45, unit: "per piece", tag: "FRESH", emoji: "🥥" },
  { id: 5, name: "Country Tomato", cat: "vegetables", price: 30, unit: "per kg", tag: "ORGANIC", emoji: "🍅" },
  { id: 6, name: "Farm Carrot", cat: "vegetables", price: 50, unit: "per kg", tag: "FRESH", emoji: "🥕" },
  { id: 7, name: "Fresh Spinach (Keerai)", cat: "vegetables", price: 20, unit: "1 bunch", tag: "DAILY HARVEST", emoji: "🥬" },
  { id: 8, name: "Potato", cat: "vegetables", price: 35, unit: "per kg", tag: "FARM STOCK", emoji: "🥔" },
  { id: 9, name: "Red Onion", cat: "vegetables", price: 40, unit: "per kg", tag: "FARM STOCK", emoji: "🧅" },
  { id: 10, name: "Cucumber", cat: "vegetables", price: 30, unit: "per kg", tag: "FRESH", emoji: "🥒" }
];

let cart = [];
let activeCat = "all";

const grid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const itemCount = document.getElementById("itemCount");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const drawer = document.getElementById("drawer");
const shade = document.getElementById("shade");
const toast = document.getElementById("toast");

function renderProducts() {
  const query = searchInput.value.toLowerCase();
  const filtered = products.filter(p => {
    const matchCat = activeCat === "all" || p.cat === activeCat;
    const matchText = p.name.toLowerCase().includes(query);
    return matchCat && matchText;
  });

  itemCount.textContent = `Showing ${filtered.length} item${filtered.length === 1 ? "" : "s"}`;
  grid.innerHTML = filtered.map(p => `
    <div class="card">
      <div class="picture">
        <span class="tag">${p.tag}</span>
        ${p.emoji}
      </div>
      <h3>${p.name}</h3>
      <p class="sub">${p.unit}</p>
      <div class="cardbottom">
        <span class="price">₹${p.price} <small>INR</small></span>
        <button class="add" onclick="addToCart(${p.id})">+ Add</button>
      </div>
    </div>
  `).join("");
}

function addToCart(id) {
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    const prod = products.find(p => p.id === id);
    cart.push({ ...prod, qty: 1 });
  }
  updateCart();
  showToast("Added to basket");
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== id);
  }
  updateCart();
}

function updateCart() {
  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  const totalAmt = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  cartCount.textContent = totalQty;
  cartTotal.textContent = `₹${totalAmt}`;

  if (cart.length === 0) {
    cartItems.innerHTML = `<p>Your basket is empty.</p>`;
    return;
  }

  cartItems.innerHTML = cart.map(i => `
    <div class="line">
      <div class="emoji">${i.emoji}</div>
      <div>
        <b>${i.name}</b>
        <small>₹${i.price} × ${i.qty} (${i.unit})</small>
      </div>
      <div class="qty">
        <button onclick="changeQty(${i.id}, -1)">−</button>
        <span>${i.qty}</span>
        <button onclick="changeQty(${i.id}, 1)">+</button>
      </div>
    </div>
  `).join("");
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

// Filters & Search
document.getElementById("filterBar").addEventListener("click", e => {
  if (e.target.tagName === "BUTTON") {
    document.querySelectorAll("#filterBar button").forEach(b => b.classList.remove("active"));
    e.target.classList.add("active");
    activeCat = e.target.dataset.cat;
    renderProducts();
  }
});

searchInput.addEventListener("input", renderProducts);

// Drawer & Mobile Menu
document.getElementById("openCart").onclick = () => { drawer.classList.add("open"); shade.classList.add("open"); };
document.getElementById("closeCart").onclick = () => { drawer.classList.remove("open"); shade.classList.remove("open"); };
shade.onclick = () => { drawer.classList.remove("open"); shade.classList.remove("open"); };
document.getElementById("menuBtn").onclick = () => document.getElementById("navMenu").classList.toggle("show");

// WhatsApp Checkout with Customer Name & Delivery Details
document.getElementById("checkoutBtn").onclick = () => {
  if (cart.length === 0) return showToast("Your basket is empty!");

  const name = document.getElementById("custName").value.trim() || "Not provided";
  const mode = document.getElementById("deliveryMode").value;
  const address = document.getElementById("custAddress").value.trim() || "Not provided";

  const lines = cart.map(i => `${i.name}: ${i.qty} × ₹${i.price} = ₹${i.price * i.qty}`).join("\n");
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  const message =
    `Hello Fresh Farm Market! I would like to order:\n\n` +
    `${lines}\n\n` +
    `Estimated total: ₹${total}\n\n` +
    `Customer Name: ${name}\n` +
    `Order Type: ${mode}\n` +
    `Address / Area: ${address}\n\n` +
    `Please confirm availability, final price and delivery details.`;

  window.open(`https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(message)}`, "_blank");
};

renderProducts();
