// Ganti dengan nomor WhatsApp tokomu (awali dengan 62, tanpa tanda + atau angka 0 di depan)
const SHOP_WA_NUMBER = "6285881341187";

const products = [
  {
    id: 1,
    name: "Strawberry Shortcake",
    category: "Kue Ulang Tahun",
    price: 185000,
    emoji: "🎂",
    desc: "Sponge cake vanila lembut dengan krim segar dan stroberi pilihan."
  },
  {
    id: 2,
    name: "Belgian Chocolate Ganache",
    category: "Kue Ulang Tahun",
    price: 210000,
    emoji: "🍫",
    desc: "Kue cokelat pekat berlapis ganache cokelat Belgia premium."
  },
  {
    id: 3,
    name: "Butter Croissant",
    category: "Pastry & Roti",
    price: 28000,
    emoji: "🥐",
    desc: "Croissant renyah berlapis mentega Prancis yang dipanggang setiap pagi."
  },
  {
    id: 4,
    name: "Cinnamon Roll Glaze",
    category: "Pastry & Roti",
    price: 32000,
    emoji: "🥯",
    desc: "Roti gulung kayu manis hangat dengan lapisan gula vanila."
  },
  {
    id: 5,
    name: "Red Velvet Cupcake",
    category: "Cupcake & Dessert",
    price: 25000,
    emoji: "🧁",
    desc: "Cupcake red velvet lembut dengan topping cream cheese frosting."
  },
  {
    id: 6,
    name: "Tiramisu Dessert Box",
    category: "Cupcake & Dessert",
    price: 45000,
    emoji: "🍮",
    desc: "Lapisan ladyfinger espresso dengan krim mascarpone lembut."
  }
];

let cart = [];
let activeCategory = "Semua";

const productGrid = document.getElementById("productGrid");
const filterButtons = document.querySelectorAll(".filter-btn");
const cartCount = document.getElementById("cartCount");
const cartItemsEl = document.getElementById("cartItems");
const subtotalText = document.getElementById("subtotalText");
const shippingText = document.getElementById("shippingText");
const totalText = document.getElementById("totalText");
const deliveryMethod = document.getElementById("deliveryMethod");
const customerAddress = document.getElementById("customerAddress");

function formatRupiah(num) {
  return "Rp " + num.toLocaleString("id-ID");
}

function renderProducts() {
  const filtered =
    activeCategory === "Semua"
      ? products
      : products.filter((p) => p.category === activeCategory);

  productGrid.innerHTML = filtered
    .map(
      (item) =>
        '<div class="product-card">' +
          '<div>' +
            '<div class="product-thumb">' + item.emoji + '</div>' +
            '<div class="product-info">' +
              '<span class="product-cat">' + item.category + '</span>' +
              '<h3>' + item.name + '</h3>' +
              '<p class="product-desc">' + item.desc + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="product-footer">' +
            '<span class="price">' + formatRupiah(item.price) + '</span>' +
            '<button class="add-btn" onclick="addToCart(' + item.id + ')">+ Keranjang</button>' +
          '</div>' +
        '</div>'
    )
    .join("");
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category;
    renderProducts();
  });
});

function addToCart(id) {
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    const product = products.find((p) => p.id === id);
    cart.push({ ...product, qty: 1 });
  }
  updateCartUI();
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== id);
  }
  updateCartUI();
}

function updateCartUI() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = totalQty;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="empty-msg">Keranjang masih kosong.</p>';
  } else {
    cartItemsEl.innerHTML = cart
      .map(
        (item) =>
          '<div class="cart-item">' +
            '<div>' +
              '<strong>' + item.name + '</strong><br />' +
              '<small>' + formatRupiah(item.price) + ' x ' + item.qty + '</small>' +
            '</div>' +
            '<div class="qty-controls">' +
              '<button onclick="changeQty(' + item.id + ', -1)">-</button>' +
              '<span>' + item.qty + '</span>' +
              '<button onclick="changeQty(' + item.id + ', 1)">+</button>' +
            '</div>' +
          '</div>'
      )
      .join("");
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = deliveryMethod.value === "kurir" ? 15000 : 0;
  const total = subtotal + shipping;

  subtotalText.textContent = formatRupiah(subtotal);
  shippingText.textContent = shipping === 0 ? "Gratis" : formatRupiah(shipping);
  totalText.textContent = formatRupiah(total);
}

deliveryMethod.addEventListener("change", () => {
  if (deliveryMethod.value === "ambil") {
    customerAddress.required = false;
    customerAddress.placeholder = "Catatan pengambilan (opsional)";
  } else {
    customerAddress.required = true;
    customerAddress.placeholder = "Alamat lengkap pengiriman...";
  }
  updateCartUI();
});

const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");

document.getElementById("openCartBtn").addEventListener("click", () => {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("show");
});

function closeDrawer() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("show");
}

document.getElementById("closeCartBtn").addEventListener("click", closeDrawer);
cartOverlay.addEventListener("click", closeDrawer);

document.getElementById("checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (cart.length === 0) {
    alert("Silakan pilih minimal 1 kue terlebih dahulu.");
    return;
  }

  const name = document.getElementById("customerName").value;
  const wa = document.getElementById("customerWa").value;
  const address = customerAddress.value.trim() || "-";
  const method =
    deliveryMethod.value === "kurir" ? "Kurir Toko" : "Ambil di Toko";
  const finalTotal = totalText.textContent;

  const itemsListHtml = cart
    .map(
      (i) =>
        '<li>' + i.name + ' (' + i.qty + 'x) - ' + formatRupiah(i.price * i.qty) + '</li>'
    )
    .join("");

  const itemsListWa = cart
    .map(
      (i) =>
        '- ' + i.name + ' (' + i.qty + 'x) : ' + formatRupiah(i.price * i.qty)
    )
    .join("\n");

  const waMessage =
    "Halo Amai Bakery, saya ingin memesan kue:\n\n" +
    "Nama: " + name + "\n" +
    "No. WA: " + wa + "\n" +
    "Pengiriman: " + method + "\n" +
    "Alamat/Catatan: " + address + "\n\n" +
    "Detail Pesanan:\n" + itemsListWa + "\n\n" +
    "Ongkos Kirim: " + shippingText.textContent + "\n" +
    "Total Pembayaran: " + finalTotal + "\n\n" +
    "Mohon konfirmasi ketersediaan pesanan saya. Terima kasih!";

  const waUrl =
    "https://wa.me/" + SHOP_WA_NUMBER + "?text=" + encodeURIComponent(waMessage);

  document.getElementById("orderSummaryDetail").innerHTML =
    '<p><strong>Pemesan:</strong> ' + name + ' (' + wa + ')</p>' +
    '<p><strong>Pengiriman:</strong> ' + method + '</p>' +
    '<p><strong>Pesanan:</strong></p>' +
    '<ul style="margin: 6px 0 8px 18px;">' + itemsListHtml + '</ul>' +
    '<p><strong>Total Pembayaran:</strong> ' + finalTotal + '</p>';

  closeDrawer();
  document.getElementById("orderModal").classList.add("show");

  // Buka WhatsApp di tab baru
  window.open(waUrl, "_blank");

  cart = [];
  e.target.reset();
  customerAddress.required = true;
  customerAddress.placeholder = "Alamat lengkap pengiriman...";
  updateCartUI();
});

document.getElementById("closeModalBtn").addEventListener("click", () => {
  document.getElementById("orderModal").classList.remove("show");
});

renderProducts();
updateCartUI()