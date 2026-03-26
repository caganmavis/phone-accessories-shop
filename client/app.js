const productForm = document.getElementById("productForm");
const productsContainer = document.getElementById("products-container");
const ordersContainer = document.getElementById("orders-container");
const messageBox = document.getElementById("message");

if (productForm) {
  productForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const price = document.getElementById("price").value;
    const imageUrl = document.getElementById("imageUrl").value;
    const description = document.getElementById("description").value;

    const res = await fetch("/api/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name, price, imageUrl, description })
    });

    if (res.ok) {
      if (messageBox) {
        messageBox.textContent = "Product added successfully";
      }
      productForm.reset();
    } else {
      if (messageBox) {
        messageBox.textContent = "Error adding product";
      }
    }
  });
}

async function loadProducts() {
  if (!productsContainer) return;

  const res = await fetch("/api/products");
  const products = await res.json();

  renderProducts(products);
}

function renderProducts(products) {
  if (!productsContainer) return;

  productsContainer.innerHTML = "";

  products.forEach((product) => {
    const div = document.createElement("div");
    div.className = "card";

    div.innerHTML = `
      <img src="${product.imageUrl || "https://via.placeholder.com/300x200?text=Product"}" alt="${product.name}">
      <h3>${product.name}</h3>
      <p>${product.description || "Simple and useful accessory for daily use."}</p>
      <p class="price">${product.price} ₺</p>
      <button onclick="buyProduct('${product._id}')">Buy with PayPal Sandbox</button>
      <button onclick="showDetails('${escapeText(product.description || "No description available")}')">Details</button>
      <button class="delete-btn" onclick="deleteProduct('${product._id}')">Delete</button>
    `;

    productsContainer.appendChild(div);
  });
}

function escapeText(text) {
  return text.replace(/'/g, "\\'");
}

function showDetails(description) {
  alert(description);
}

async function searchProducts() {
  const input = document.getElementById("searchInput");
  if (!input) return;

  const q = input.value.trim();

  const res = await fetch(`/api/products/search?q=${encodeURIComponent(q)}`);
  const products = await res.json();

  renderProducts(products);
}

async function deleteProduct(id) {
  const ok = confirm("Are you sure you want to delete this product?");
  if (!ok) return;

  const res = await fetch(`/api/products/${id}`, {
    method: "DELETE"
  });

  if (res.ok) {
    loadProducts();
  } else {
    alert("Delete failed");
  }
}

async function buyProduct(productId) {
  const res = await fetch("/api/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ productId })
  });

  if (res.ok) {
    alert("Payment successful (PayPal Sandbox)");
  } else {
    const data = await res.json().catch(() => ({}));
    alert(data.message || "Payment failed");
  }
}

async function loadOrders() {
  if (!ordersContainer) return;

  const res = await fetch("/api/orders");
  const orders = await res.json();

  ordersContainer.innerHTML = "";

  orders.forEach((order) => {
    const div = document.createElement("div");
    div.className = "order-card";

    div.innerHTML = `
      <h3>${order.productName}</h3>
      <p>Amount: ${order.amount} ₺</p>
      <p>Status: ${order.status}</p>
      <p>Payment: ${order.paymentMethod}</p>
      <p>Date: ${order.createdAt}</p>
    `;

    ordersContainer.appendChild(div);
  });
}

loadProducts();
loadOrders();