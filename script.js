const PHONE_NUMBER = "919994040749";
const MIN_DELIVERY_ORDER = 200; // ₹200 min items subtotal for Home Delivery; ₹0 for Farm Pickup

// ==========================================
// 1. AUTO PRICE UPDATE FROM GOOGLE SHEETS CSV (Optional)
// Paste your published Google Sheets CSV link below to auto-update prices & stock.
// Leave empty ("") to use the built-in prices below.
// Columns expected in Sheet: id, price, stock (optional: name, tamil, unit)
// ==========================================
const PRICE_SHEET_CSV_URL = "";

// ==========================================
// 2. LOCAL DELIVERY PARTNERS (Edit names & WhatsApp numbers here)
// ==========================================
const DELIVERY_PARTNERS = [
  {
    id: "farm-bike-1",
    name: "Katpadi Express Bike Rider",
    vehicle: "2-Wheeler (Up to 15 kg)",
    area: "Katpadi, VIT, Gandhi Nagar, Vellore",
    phone: "919994040749", // Replace with your rider's 10-digit number with 91 prefix
    extraFee: 0
  },
  {
    id: "vellore-bike-2",
    name: "Vellore Town Local Partner",
    vehicle: "2-Wheeler (Up to 20 kg)",
    area: "Vellore Town, Sathuvachari, Bagayam",
    phone: "919994040749", // Replace with second rider's WhatsApp number
    extraFee: 0
  },
  {
    id: "bulk-auto",
    name: "Local Mini-Auto / Porter (Bulk Saplings)",
    vehicle: "3-Wheeler Auto (Saplings / Bulk Orders)",
    area: "All Katpadi & Vellore Zones",
    phone: "919994040749", // Replace with local auto partner's WhatsApp number
    extraFee: 40 // Additional vehicle fee for bulky sapling/crate loads
  }
];

// ==========================================
// 3. DEFAULT / FALLBACK PRODUCT LIST
// ==========================================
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
const deliveryPartnerEl = document.getElementById("deliveryPartner");
const deliverySlotEl = document.getElementById("deliverySlot");
const custAddressEl = document.getElementById("custAddress");
const riderInfoBox = document.getElementById("riderInfoBox");
const dispatchPartnerBtn = document.getElementById("dispatchPartnerBtn");
const drawer = document.getElementById("drawer");
const shade = document.getElementById("shade");
const toast = document.getElementById("toast");

// ==========================================
// 4. AUTO PRICE SYNC FROM GOOGLE SHEETS CSV
// ==========================================
function parseCsvRow(line) {
  const cells = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

async function syncPricesFromSheet() {
  if (!PRICE_SHEET_CSV_URL) return;
  try {
    const bustUrl = `${PRICE_SHEET_CSV_URL}${PRICE_SHEET_CSV_URL.includes("?") ? "&" : "?"}t=${Date.now()}`;
    const res = await fetch(bustUrl, { cache: "no-store" });
    if (!res.ok) return;

    const csvText = await res.text();
    const rows = csvText.split(/\r?\n/).map(r => r.trim()).filter(Boolean);
    if (rows.length < 2) return;

    const headers = parseCsvRow(rows[0]).map(h => h.toLowerCase());
    const idIdx = headers.indexOf("id");
    const priceIdx = headers.indexOf("price");
    const stockIdx = headers.indexOf("stock");
    const nameIdx = headers.indexOf("name");
    const tamilIdx = headers.indexOf("tamil");
    const unitIdx = headers.indexOf("unit");

    if (idIdx === -1 || priceIdx === -1) return;

    let updatedAny = false;
    for (let r = 1; r < rows.length; r++) {
      const cols = parseCsvRow(rows[r]);
      const idNum = Number(cols[idIdx]);
      const newPrice = Number(cols[priceIdx]);
      if (!idNum || Number.isNaN(newPrice) || newPrice <= 0) continue;

      const prod = products.find(p => Number(p.id) === idNum);
      if (prod) {
        prod.price = newPrice;
        if (stockIdx !== -1 && cols[stockIdx]) prod.stock = cols[stockIdx];
        if (nameIdx !== -1 && cols[nameIdx]) prod.name = cols[nameIdx];
        if (tamilIdx !== -1 && cols[tamilIdx]) prod.tamil = cols[tamilIdx];
        if (unitIdx !== -1 && cols[unitIdx]) prod.unit = cols[unitIdx];

        // Also keep cart item prices in sync if already in basket
        cart.forEach(item => {
          if (Number(item.id) === idNum) {
            item.price = newPrice;
            item.name = prod.name;
            item.tamil = prod.tamil;
            item.unit = prod.unit;
          }
        });
        updatedAny = true;
      }
    }

    if (updatedAny) {
      renderProducts();
      updateCart();
    }
  } catch (err) {
    // Fallback silently to default products list
  }
}

// Populate Delivery Partner Dropdown
function initDeliveryPartners() {
  if (!deliveryPartnerEl) return;
  deliveryPartnerEl.innerHTML = DELIVERY_PARTNERS.map(p =>
    `<option value="${p.id}">Partner: ${p.name}${p.extraFee > 0 ? ` (+₹${p.extraFee})` : ""}</option>`
  ).join("");
}

function getSelectedPartner() {
  if (!deliveryPartnerEl) return DELIVERY_PARTNERS[0];
  return DELIVERY_PARTNERS.find(p => p.id === deliveryPartnerEl.value) || DELIVERY_PARTNERS[0];
}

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

  // Auto-suggest Mini-Auto partner if customer adds tree saplings
  const hasSaplings = cart.some(i => i.cat === "saplings");
  if (hasSaplings && deliveryPartnerEl && deliveryPartnerEl.value === "farm-bike-1") {
    deliveryPartnerEl.value = "bulk-auto";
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
  const kmFee = Number(deliveryDistanceEl?.value || 0);
  const partnerFee = Number(getSelectedPartner()?.extraFee || 0);
  return kmFee + partnerFee;
}

function syncDeliveryFields() {
  const isDelivery = deliveryModeEl && deliveryModeEl.value === "Home Delivery";
  if (deliveryDistanceEl) deliveryDistanceEl.style.display = isDelivery ? "block" : "none";
  if (deliveryPartnerEl) deliveryPartnerEl.style.display = isDelivery ? "block" : "none";
  if (deliverySlotEl) deliverySlotEl.style.display = isDelivery ? "block" : "none";
  if (custAddressEl) custAddressEl.style.display = isDelivery ? "block" : "none";
  if (riderInfoBox) riderInfoBox.style.display = isDelivery ? "block" : "none";
  if (dispatchPartnerBtn) {
    dispatchPartnerBtn.style.display = isDelivery && cart.length > 0 ? "block" : "none";
  }
  updateCart();
}

function updateCart() {
  localStorage.setItem("ffm_cart", JSON.stringify(cart));
  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const deliveryCharge = getDeliveryCharge(subtotal);
  const grandTotal = subtotal + deliveryCharge;
  const partner = getSelectedPartner();
  const isDelivery = deliveryModeEl && deliveryModeEl.value === "Home Delivery";

  cartCount.textContent = totalQty;
  if (cartSubtotal) cartSubtotal.textContent = `₹${subtotal}`;
  if (deliveryFeeText) {
    deliveryFeeText.textContent = deliveryCharge === 0 ? "Free (₹0)" : `₹${deliveryCharge}`;
  }
  cartTotal.textContent = `₹${grandTotal}`;

  if (riderInfoBox && isDelivery && partner) {
    riderInfoBox.innerHTML =
      `🛵 <strong>Assigned Partner:</strong> ${partner.name}<br>` +
      `<span>Vehicle: ${partner.vehicle} • Coverage: ${partner.area}</span>`;
  }

  if (dispatchPartnerBtn) {
    dispatchPartnerBtn.style.display = isDelivery && cart.length > 0 ? "block" : "none";
  }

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
if (deliveryPartnerEl) deliveryPartnerEl.addEventListener("change", updateCart);

document.getElementById("openCart").onclick = () => { drawer.classList.add("open"); shade.classList.add("open"); };
document.getElementById("closeCart").onclick = () => { drawer.classList.remove("open"); shade.classList.remove("open"); };
shade.onclick = () => { drawer.classList.remove("open"); shade.classList.remove("open"); };
document.getElementById("menuBtn").onclick = () => document.getElementById("navMenu").classList.toggle("show");

// Customer Order -> Farm WhatsApp (+91 99940 40749)
document.getElementById("checkoutBtn").onclick = () => {
  if (cart.length === 0) return showToast("Your basket is empty!");

  const name = document.getElementById("custName").value.trim() || "Not provided";
  const custPhone = document.getElementById("custPhone")?.value.trim() || "Not provided";
  const mode = deliveryModeEl ? deliveryModeEl.value : "Home Delivery";
  const address = custAddressEl ? custAddressEl.value.trim() : "";
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const deliveryCharge = getDeliveryCharge(subtotal);
  const grandTotal = subtotal + deliveryCharge;
  const partner = getSelectedPartner();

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
  const slotLabel = deliverySlotEl ? deliverySlotEl.value : "";

  const lines = cart.map((i, idx) =>
    `${idx + 1}. ${i.name}${i.tamil ? ` (${i.tamil})` : ""}: ${i.qty} × ₹${i.price} [${i.unit}] = ₹${i.price * i.qty}`
  ).join("\n");

  const deliveryInfo = mode === "Home Delivery"
    ? `*${distanceLabel}*\n*Delivery Partner:* ${partner.name} (${partner.vehicle})\n*Delivery Slot:* ${slotLabel}\n*Delivery Charge:* ₹${deliveryCharge}\n*Address / Area:* ${address}`
    : `*Pickup Location:* Katpadi, Vellore - 632059 (₹0 Delivery)`;

  const message =
    `🌿 *NEW ORDER — FRESH FARM MARKET*\n\n` +
    `${lines}\n\n` +
    `*Items Subtotal:* ₹${subtotal}\n` +
    `*Delivery Charge:* ₹${deliveryCharge}\n` +
    `*Estimated Total:* ₹${grandTotal}\n\n` +
    `*Customer Name:* ${name}\n` +
    `*Customer Mobile:* ${custPhone}\n` +
    `*Order Type:* ${mode}\n` +
    `${deliveryInfo}\n\n` +
    `Please confirm availability, final weight and delivery dispatch.`;

  window.open(`https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(message)}`, "_blank");
};

// Direct Rider Dispatch Button -> Sends Pickup & Drop Slip to Selected Delivery Partner
if (dispatchPartnerBtn) {
  dispatchPartnerBtn.onclick = () => {
    if (cart.length === 0) return showToast("Basket is empty!");
    const partner = getSelectedPartner();
    const name = document.getElementById("custName").value.trim() || "Customer";
    const custPhone = document.getElementById("custPhone")?.value.trim() || "Not provided";
    const address = custAddressEl ? custAddressEl.value.trim() : "Katpadi / Vellore";
    const slotLabel = deliverySlotEl ? deliverySlotEl.value : "";
    const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const deliveryCharge = getDeliveryCharge(subtotal);
    const grandTotal = subtotal + deliveryCharge;

    const itemsList = cart.map((i, idx) =>
      `${idx + 1}. ${i.name} × ${i.qty} (${i.unit})`
    ).join("\n");

    const riderMsg =
      `🛵 *DELIVERY DISPATCH — FRESH FARM MARKET*\n\n` +
      `*Partner:* ${partner.name}\n` +
      `*Pickup From:* Fresh Farm Market, Katpadi, Vellore - 632059\n` +
      `*Drop To:* ${name} (${custPhone})\n` +
      `*Drop Address:* ${address}\n` +
      `*Time Slot:* ${slotLabel}\n\n` +
      `*Items to Deliver:*\n${itemsList}\n\n` +
      `*Delivery Fee:* ₹${deliveryCharge}\n` +
      `*Total Cash to Collect:* ₹${grandTotal}`;

    window.open(`https://wa.me/${partner.phone}?text=${encodeURIComponent(riderMsg)}`, "_blank");
  };
}

initDeliveryPartners();
renderProducts();
syncDeliveryFields();
syncPricesFromSheet();

// Auto-update footer copyright year every year
const yearEl = document.getElementById("yearNow");
if (yearEl) yearEl.textContent = new Date().getFullYear();
        
