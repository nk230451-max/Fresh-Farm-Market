const PHONE_NUMBER = "919994040749";
const MIN_DELIVERY_ORDER = 200; // ₹200 min items subtotal for Home Delivery; ₹0 for Farm Pickup

// Easy Daily Product List (Edit prices, stock, or add items here)
const products = [
  // Fruits
  { id: 1, name: "Fresh Tender Coconut", tamil: "இளநீர்", cat: "fruits", price: 45, unit: "per piece", stock: "Harvested Today", tag: "FRUIT", emoji: "🥥" },
  { id: 2, name: "Farm Banana (Yelakki / Robusta)", tamil: "வாழைப்பழம்", cat: "fruits", price: 60, unit: "per dozen", stock: "In Stock", tag: "FRUIT", emoji: "🍌" },
  { id: 3, name: "Fresh Papaya", tamil: "பப்பாளி", cat: "fruits", price: 40, unit: "per kg", stock: "In Stock", tag: "FRUIT", emoji: "🍈" },
  { id: 4, name: "Sweet Guava", tamil: "கொய்யாப்பழம்", cat: "fruits", price: 50, unit: "per kg", stock: "Harvested Today", tag: "FRUIT", emoji: "🍐" },
  { id: 5, name: "Farm Orange / Citrus", tamil: "ஆரஞ்சு", cat: "fruits", price: 80, unit: "per kg", stock: "Limited", tag: "FRUIT", emoji: "🍊" },

  // Vegetables
  { id: 6, name: "Country Tomato", tamil: "நாட்டு தக்காளி", cat: "vegetables", price: 30, unit: "per kg", stock: "Harvested Today", tag: "VEGETABLE", emoji: "🍅" },
  { id: 7, name: "Farm Brinjal", tamil: "கத்திரிக்காய்", cat: "vegetables", price: 35, unit: "per kg", stock: "In Stock", tag: "VEGETABLE", emoji: "🍆" },
  { id: 8, name: "Ladies Finger (Okra)", tamil: "வெண்டைக்காய்", cat: "vegetables", price: 40, unit: "per kg", stock: "In Stock", tag: "VEGETABLE", emoji: "🫛" },
  { id: 9, name: "Fresh Spinach (Keerai)", tamil: "கீரை", cat: "vegetables", price: 20, unit: "1 bunch", stock: "Harvested Today", tag: "VEGETABLE", emoji: "🥬" },
  { id: 10, name: "Red Onion", tamil: "வெங்காயம்", cat: "vegetables", price: 40, unit: "per kg", stock: "In Stock", tag: "VEGETABLE", emoji: "🧅" },
  { id: 11, name: "Potato", tamil: "உருளைக்கிழங்கு", cat: "vegetables", price: 35, unit: "per kg", stock: "In Stock", tag: "VEGETABLE", emoji: "🥔" },
  { id: 12, name: "Cucumber", tamil: "வெள்ளரிக்காய்", cat: "vegetables", price: 30, unit: "per kg", stock: "In Stock", tag: "VEGETABLE", emoji: "🥒" },

  // Tree Saplings
  { id: 13, name: "Coconut Sapling (Tall / Hybrid)", tamil: "தென்னங்கன்று", cat: "saplings", price: 150, unit: "1 sapling", stock: "In Stock", tag: "SAPLING", emoji: "🌴" },
  { id: 14, name: "Grafted Orange Sapling", tamil: "ஆரஞ்சு கன்று", cat: "saplings", price: 180, unit: "1 plant", stock: "In Stock", tag: "SAPLING", emoji: "🍊" },
  { id: 15, name: "Indian Cork Tree (Mara Malli)", tamil: "மரமல்லி கன்று", cat: "saplings", price: 120, unit: "6–9 ft sapling", stock: "In Stock", tag: "SAPLING", emoji: "🌳" }
];

let cart = JSON.parse(localStorage.getItem("ffm_cart") || "[]");
let activeCat = "all";

const grid = document.getElementById("productGrid");
const priceTableBody = document.getElementById("priceTableBody");
const searchInput = document.getElementById("searchInput");
const itemCount = document.getElementById("itemCount");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartSubtotal = document.getElementById("cartSubtotal");
const deliveryFeeText = document.getElementById("deliveryFeeText");
const cartTotal = document.getElementById("cartTotal");
const deliveryModeEl = document.getElementById("deliveryMode");
const deliveryDistanceEl = document.getElementById("deliveryDistance");
const custAddressEl = document.getElementById("custAddress");
const drawer = document.getElementById("drawer");
const shade = document.getElementById("shade");
const toast = document.getElementById("toast");

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = products.filter(p => {
    const matchCat = activeCat === "all" || p.cat === activeCat;
    const matchText =
      p.name.toLowerCase().includes(query) ||
      (p.tamil && p.tamil.toLowerCase().includes(query));
    return matchCat && matchText;
  });

  itemCount.textContent = `Showing ${filtered.length} item${filtered.length === 1 ? "" : "s"}`;

  grid.innerHTML = filtered.map(p => `
    <div class="card">
      <div class="picture">
        <span class="tag">${p.stock || p.tag}</span>
        ${p.emoji}
      </div>
      <h3>${p.name}</h3>
      <p class="sub">${p.tamil ? `${p.tamil} • ` : ""}${p.unit}</p>
      <div class="cardbottom">
        <span class="price">₹${p.price} <small>INR</small></span>
        <button class="add" onclick="addToCart(${p.id})">+ Add</button>
      </div>
    </div>
  `).join("");

  priceTableBody.innerHTML = filtered.map(p => `
    <tr>
      <td style="text-transform:capitalize;">${p.cat}</td>
      <td>${p.emoji} ${p.name}${p.tamil ? ` <small style="color:#53685a;">(${p.tamil})</small>` : ""}</td>
      <td>${p.unit}</td>
      <td><strong>₹${p.price}</strong></td>
    </tr>
  `).join("");
}

function selectTab(cat) {
  activeCat = cat;
  document.querySelectorAll("#filterBar button").forEach(b => {
    b.classList.toggle("active", b.dataset.cat === cat);
  });
  document.getElementById("navMenu").classList.remove("show");
  renderProducts();
}

function addToCart(id) {
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    const prod = products.find(p => p.id === id);
    if (!prod) return;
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

function getDeliveryCharge(subtotal) {
  if (subtotal === 0) return 0;
  if (!deliveryModeEl || deliveryModeEl.value !== "Home Delivery") return 0;
  return Number(deliveryDistanceEl?.value || 0);
}

function syncDeliveryFields() {
  const isDelivery = deliveryModeEl && deliveryModeEl.value === "Home Delivery";
  if (deliveryDistanceEl) {
    deliveryDistanceEl.style.display = isDelivery ? "block" : "none";
  }
  if (custAddressEl) {
    custAddressEl.style.display = isDelivery ? "block" : "none";
  }
  updateCart();
}

function updateCart() {
  localStorage.setItem("ffm_cart", JSON.stringify(cart));
  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const deliveryCharge = getDeliveryCharge(subtotal);
  const grandTotal = subtotal + deliveryCharge;

  cartCount.textContent = totalQty;
  if (cartSubtotal) cartSubtotal.textContent = `₹${subtotal}`;
  if (deliveryFeeText) {
    deliveryFeeText.textContent = deliveryCharge === 0 ? "Free (₹0)" : `₹${deliveryCharge}`;
  }
  cartTotal.textContent = `₹${grandTotal}`;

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

document.getElementById("filterBar").addEventListener("click", e => {
  if (e.target.tagName === "BUTTON") {
    selectTab(e.target.dataset.cat);
  }
});

searchInput.addEventListener("input", renderProducts);

if (deliveryModeEl) deliveryModeEl.addEventListener("change", syncDeliveryFields);
if (deliveryDistanceEl) deliveryDistanceEl.addEventListener("change", updateCart);

document.getElementById("openCart").onclick = () => { drawer.classList.add("open"); shade.classList.add("open"); };
document.getElementById("closeCart").onclick = () => { drawer.classList.remove("open"); shade.classList.remove("open"); };
shade.onclick = () => { drawer.classList.remove("open"); shade.classList.remove("open"); };
document.getElementById("menuBtn").onclick = () => document.getElementById("navMenu").classList.toggle("show");

// WhatsApp Order & KM Delivery Rule Script
document.getElementById("checkoutBtn").onclick = () => {
  if (cart.length === 0) return showToast("Your basket is empty!");

  const name = document.getElementById("custName").value.trim() || "Not provided";
  const mode = deliveryModeEl ? deliveryModeEl.value : "Home Delivery";
  const address = custAddressEl ? custAddressEl.value.trim() : "";
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const deliveryCharge = getDeliveryCharge(subtotal);
  const grandTotal = subtotal + deliveryCharge;

  if (mode === "Home Delivery" && subtotal < MIN_DELIVERY_ORDER) {
    alert(`Minimum order for Home Delivery is ₹${MIN_DELIVERY_ORDER}. Please add ₹${MIN_DELIVERY_ORDER - subtotal} more or select Farm Pickup.`);
    return;
  }

  if (mode === "Home Delivery" && !address) {
    alert("Please enter your delivery area or address in Katpadi / Vellore.");
    custAddressEl?.focus();
    return;
  }

  const distanceLabel = deliveryDistanceEl
    ? deliveryDistanceEl.options[deliveryDistanceEl.selectedIndex].text
    : "";

  const lines = cart.map((i, idx) =>
    `${idx + 1}. ${i.name}${i.tamil ? ` (${i.tamil})` : ""}: ${i.qty} × ₹${i.price} [${i.unit}] = ₹${i.price * i.qty}`
  ).join("\n");

  const deliveryInfo = mode === "Home Delivery"
    ? `*${distanceLabel}*\n*Delivery Charge:* ₹${deliveryCharge}\n*Address / Area:* ${address}`
    : `*Pickup Location:* Katpadi, Vellore - 632059 (₹0 Delivery)`;

  const message =
    `🌿 *NEW ORDER — FRESH FARM MARKET*\n\n` +
    `${lines}\n\n` +
    `*Items Subtotal:* ₹${subtotal}\n` +
    `*Delivery Charge:* ₹${deliveryCharge}\n` +
    `*Estimated Total:* ₹${grandTotal}\n\n` +
    `*Customer Name:* ${name}\n` +
    `*Order Type:* ${mode}\n` +
    `${deliveryInfo}\n\n` +
    `Please confirm availability, final weight and delivery details.`;

  window.open(`https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(message)}`, "_blank");
};

renderProducts();
syncDeliveryFields();
