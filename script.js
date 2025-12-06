const SHEETDB_API = "https://sheetdb.io/api/v1/l55vrp163xqa6"; 
const SHEET_TAB = "Sheet1";

let sheetData = [];
let cart = [];

async function loadProducts() {
  const response = await fetch(`${SHEETDB_API}?sheet=${encodeURIComponent(SHEET_TAB)}`);
  sheetData = await response.json();

  const appleStore = document.getElementById("apple-store");
  const nokiaStore = document.getElementById("nokia-store");

  appleStore.innerHTML = "";
  nokiaStore.innerHTML = "";

  sheetData.forEach((prod, index) => {
    const name = prod.PRODUCTNAME.toUpperCase();
    const price = Number(prod.PRICE.toString().replace(/[^0-9.-]+/g,""));
    const stock = parseInt(prod.STOCK, 10);
    const visible = prod.VISIBLE.toLowerCase() === "true";
    const brand = prod.BRAND.toLowerCase();

    if (!visible) return;

    const imagePath = `phones/${prod.PRODUCTNAME}.jpg`;
    const gif = brand === "apple" ? "phones/applelogo.gif" : "phones/nokialogo.gif";

    const card = document.createElement("div");
    card.className = "product";
    card.innerHTML = `
      ${stock <= 0 ? `<div class="out-of-stock">OUT OF STOCK</div>` : ""}
      <h2>${name}</h2>
      <img src="${imagePath}" alt="${name}">
      <p class="price">₱${price.toLocaleString()}</p>
      <p class="stock">Stock: <span id="stock-${index}">${stock}</span></p>
      <button class="buy-btn" onclick="addToCart(${index})" ${stock <= 0 ? "disabled style='opacity:0.5; cursor:not-allowed;'" : ""}>
        <img src="${gif}" alt="${brand} logo"> Add to Cart
      </button>
    `;

    if (brand === "apple") appleStore.appendChild(card);
    else nokiaStore.appendChild(card);
  });
}

function addToCart(index) {
  const prod = sheetData[index];
  const stock = parseInt(prod.STOCK,10);
  const name = prod.PRODUCTNAME.toUpperCase();
  const price = Number(prod.PRICE.toString().replace(/[^0-9.-]+/g,""));

  const cartCount = cart.filter(c => c.name === name).length;
  if(cartCount >= stock) { 
    return alert("❌ Cannot add more than available stock!"); 
  }

  cart.push({ name, price });

  const cartItems = document.getElementById("cart-items");
  const li = document.createElement("li");
  li.innerHTML = `${name} - ₱${price.toLocaleString()} <span class="remove-item" onclick="removeFromCart(this)">❌</span>`;
  cartItems.appendChild(li);

  document.getElementById("cart-count").textContent = cart.length;
}

function removeFromCart(el) {
  const itemName = el.parentElement.textContent.replace(/ - ₱.*❌/,"");
  const index = cart.findIndex(c => c.name === itemName);
  if(index > -1) cart.splice(index,1);
  el.parentElement.remove();
  document.getElementById("cart-count").textContent = cart.length;
}

function openCart() { document.getElementById("cart-popup").style.display = "flex"; }
function closeCart() { document.getElementById("cart-popup").style.display = "none"; }

let selectedPayment = null;
function selectPayment(name, el) {
  document.querySelectorAll("#cart-payments img").forEach(i => i.classList.remove("selected"));
  el.classList.add("selected");
  selectedPayment = name;
  document.getElementById("checkout-btn").classList.add("glow");
}

async function checkout() {
  if(cart.length === 0) return alert("⚠️ Your cart is empty!");
  if(!selectedPayment) return alert("⚠️ Please select a payment method!");

  const updatedStockPromises = cart.map(item => {
    const prod = sheetData.find(p => p.PRODUCTNAME.toUpperCase() === item.name);
    if(!prod) return;

    const currentStock = parseInt(prod.STOCK,10);
    const newStock = currentStock - cart.filter(c => c.name === item.name).length;

    prod.STOCK = newStock;

    const url = `${SHEETDB_API}/PRODUCTNAME/${encodeURIComponent(prod.PRODUCTNAME)}?sheet=${encodeURIComponent(SHEET_TAB)}`;
    const payload = { data: { STOCK: newStock } };
    return fetch(url, { method:"PATCH", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload)});
  });

  await Promise.all(updatedStockPromises);

  alert(`✅ Checkout successful!\nPayment method: ${selectedPayment}`);

  cart = [];
  document.getElementById("cart-items").innerHTML = "";
  document.getElementById("cart-count").textContent = "0";
  closeCart();
  document.getElementById("checkout-btn").classList.remove("glow");

  loadProducts(); 
}

loadProducts();
