/* =========================================================================
   ROMANCE HOUSE - JS/CART-CHECKOUT.JS
   Logika Keranjang, Validasi PO Minimal H-3, Checkout QRIS/WA & Nota PDF/TXT
   ========================================================================= */

const STORAGE_CART_KEY = "romance_house_cart_v1";
const STORAGE_ORDERS_KEY = "romance_house_orders_v1";
let latestOrderData = null;

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(Number(amount || 0));
}

function countWords(text) {
  const trimmed = String(text || "").trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

/* ================= ATURAN PRE-ORDER MINIMAL H-3 ================= */
function getMinOrderDateObj() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const minDate = new Date(today);
  const offsetDays = Number(ROMANCE_WA_CONFIG.minimalHariPO || 3);
  minDate.setDate(today.getDate() + offsetDays);
  return minDate;
}

function formatDateISO(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDateReadableIndo(isoStr) {
  if (!isoStr) return "-";
  const parts = String(isoStr).split("-");
  if (parts.length !== 3) return isoStr;
  const bulan = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  const day = parseInt(parts[2], 10);
  const monthIdx = parseInt(parts[1], 10) - 1;
  return `${day} ${bulan[monthIdx] || parts[1]} ${parts[0]}`;
}

/* ================= KERANJANG BELANJA ================= */
function getCart() {
  try {
    const raw = localStorage.getItem(STORAGE_CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
  } catch (err) {
    // Abaikan jika storage penuh
  }
  updateCartBadges();
}

function addToCart(productId, note = "") {
  const prod = PRODUCTS.find((p) => p.id === productId);
  if (!prod) return;
  const cart = getCart();
  const existing = cart.find((item) => item.productId === productId && (item.note || "") === note);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      uid: `${productId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      productId,
      qty: 1,
      note
    });
  }
  saveCart(cart);
}

function updateCartQty(uid, delta) {
  const cart = getCart();
  const idx = cart.findIndex((item) => item.uid === uid);
  if (idx === -1) return;
  const nextQty = cart[idx].qty + delta;
  if (nextQty <= 0) {
    cart.splice(idx, 1);
  } else {
    cart[idx].qty = nextQty;
  }
  saveCart(cart);
}

function updateCartNote(uid, note) {
  const cart = getCart();
  const target = cart.find((item) => item.uid === uid);
  if (!target) return;
  target.note = note;
  saveCart(cart);
  refreshLiveWhatsAppPreview();
}

function removeCartItem(uid) {
  const cart = getCart().filter((item) => item.uid !== uid);
  saveCart(cart);
}

function updateCartBadges() {
  const totalQty = getCart().reduce((sum, item) => sum + Number(item.qty || 0), 0);
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = String(totalQty);
  });
}

/* ================= WHATSAPP HELPER & TEMPLATE ================= */
function getWhatsAppUrl(messageText) {
  const cleanPhone = String(ROMANCE_WA_CONFIG.phone || "").replace(/\D/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`;
}

function openWhatsAppConsultation(customTopic = "") {
  const minH3 = formatDateReadableIndo(formatDateISO(getMinOrderDateObj()));
  const msg = customTopic
    ? `Hai tim ${ROMANCE_WA_CONFIG.storeName} 🌸 Aku tertarik dengan *${customTopic}* dan ingin *konsultasi desain custom* terlebih dahulu sebelum checkout di website (PO minimal H-${ROMANCE_WA_CONFIG.minimalHariPO}, slot tercepat mulai ${minH3}). Boleh minta saran konsep, ukuran, & ketersediaan tanggalnya ya kak? ✨`
    : `Hai tim ${ROMANCE_WA_CONFIG.storeName} 🌸 Aku baru saja mampir ke katalog kue kalian dan ingin *konsultasi desain custom* terlebih dahulu sebelum checkout di website (PO minimal H-${ROMANCE_WA_CONFIG.minimalHariPO}, mulai ${minH3}). Cerita momen spesialku mulai dari sini ya ✨`;
  window.open(getWhatsAppUrl(msg), "_blank", "noopener,noreferrer");
}

function generateInvoiceNumber() {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `RH-${y}${m}${d}-${rand}`;
}

function formatDateTimeIndo(dateObj = new Date()) {
  const tanggal = dateObj.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
  const jam = dateObj.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
  return { tanggal, jam };
}

function buildOrderPayload({
  cart,
  buyerName,
  buyerPhone,
  buyerAddress,
  eventDate,
  isDropship,
  recipientName,
  recipientAddress,
  paymentMethod,
  hasConsulted
}) {
  const now = new Date();
  const { tanggal, jam } = formatDateTimeIndo(now);
  const invoiceNo = generateInvoiceNumber();

  const items = cart
    .map((entry) => {
      const prod = PRODUCTS.find((p) => p.id === entry.productId);
      if (!prod) return null;
      return {
        id: prod.id,
        name: prod.name,
        size: prod.size,
        collection: prod.collection,
        price: prod.price,
        qty: entry.qty,
        subtotal: prod.price * entry.qty,
        note: (entry.note || "").trim()
      };
    })
    .filter(Boolean);

  const total = items.reduce((sum, item) => sum + item.subtotal, 0);

  return {
    invoiceNo,
    tanggal,
    jam,
    eventDate,
    buyerName,
    buyerPhone,
    buyerAddress,
    isDropship,
    recipientName: isDropship ? recipientName : "",
    recipientAddress: isDropship ? recipientAddress : "",
    paymentMethod,
    hasConsulted: Boolean(hasConsulted),
    items,
    total
  };
}

function buildWarmWhatsAppMessage(order) {
  const itemListText = order.items.length
    ? order.items
        .map((it, idx) => {
          const noteLine = it.note ? `\n     ↳ Catatan/Rasa/Ucapan: "${it.note}"` : "";
          return `${idx + 1}. ${it.name} (${it.size}) ×${it.qty} — ${formatRupiah(it.subtotal)}${noteLine}`;
        })
        .join("\n")
    : "(Belum ada item di keranjang)";

  const deliveryBlock = order.isDropship
    ? `🎁 *Dikirim sebagai Dropshipper*\n• Pengirim / Pemesan: ${order.buyerName} (${order.buyerPhone})\n• Alamat Pemesan: ${order.buyerAddress}\n• Penerima: *${order.recipientName}*\n• Alamat Penerima: ${order.recipientAddress}`
    : `📍 *Detail Pemesan*\n• Nama: ${order.buyerName}\n• No. WA: ${order.buyerPhone}\n• Alamat Lengkap: ${order.buyerAddress}`;

  const consultStatusText = order.hasConsulted
    ? "Sudah konsultasi desain via WhatsApp sebelumnya"
    : "Belum konsultasi desain (mohon bantu konfirmasi detail desain ya kak)";

  const paymentClosing =
    order.paymentMethod === "QRIS (ShopeePay)"
      ? `Aku sudah melakukan pembayaran via *Barcode QRIS (ShopeePay)* ya! Ini detail nota pesanan *${order.invoiceNo}*—aku juga akan kirimkan bukti pembayarannya di chat ini untuk dicek tim ${ROMANCE_WA_CONFIG.storeName}.`
      : `Aku pilih *Pembayaran via WhatsApp* untuk pesanan *${order.invoiceNo}* ini. Boleh dibantu konfirmasi total & arahan pembayarannya ya kak?`;

  return `Halo keluarga *${ROMANCE_WA_CONFIG.storeName}* ✨🍰
${paymentClosing}

Setiap kue punya cerita, dan aku pengen momen ini terasa spesial buat orang yang dituju 💕

🧾 *No. Nota:* ${order.invoiceNo}
💬 *Status Konsultasi:* ${consultStatusText}
🗓️ *Tanggal & Jam Checkout:* ${order.tanggal} • ${order.jam}
🎉 *Tanggal Perayaan/Kirim (Min. H-${ROMANCE_WA_CONFIG.minimalHariPO}):* ${formatDateReadableIndo(order.eventDate)}
💳 *Metode Bayar:* ${order.paymentMethod}

${deliveryBlock}

🎂 *Rincian Pesanan:*
${itemListText}

💰 *Total:* *${formatRupiah(order.total)}*

Makasih banyak ya ${ROMANCE_WA_CONFIG.storeName}—ditunggu kabar baiknya! 🌸`;
}

function buildPlainReceiptText(order) {
  const lines = [
    "==========================================",
    "             ROMANCE HOUSE",
    "    Made to Celebrate, Given with Love.",
    "==========================================",
    `No. Nota     : ${order.invoiceNo}`,
    `Tanggal/Jam  : ${order.tanggal}, ${order.jam}`,
    `Tgl Perayaan : ${formatDateReadableIndo(order.eventDate)} (PO Min. H-${ROMANCE_WA_CONFIG.minimalHariPO})`,
    `Konsultasi   : ${order.hasConsulted ? "Sudah konsultasi WA" : "Konfirmasi saat checkout"}`,
    `Pembayaran   : ${order.paymentMethod}`,
    "------------------------------------------",
    "DATA PEMESAN",
    `Nama         : ${order.buyerName}`,
    `No. WA       : ${order.buyerPhone}`,
    `Alamat       : ${order.buyerAddress}`
  ];

  if (order.isDropship) {
    lines.push(
      "------------------------------------------",
      "DROPSHIPPER / PENERIMA",
      `Penerima     : ${order.recipientName}`,
      `Alamat Kirim : ${order.recipientAddress}`
    );
  }

  lines.push("------------------------------------------", "RINCIAN PESANAN");
  order.items.forEach((it, i) => {
    lines.push(`${i + 1}. ${it.name} (${it.size})`);
    lines.push(`   ${it.qty} x ${formatRupiah(it.price)} = ${formatRupiah(it.subtotal)}`);
    if (it.note) {
      lines.push(`   Catatan: ${it.note}`);
    }
  });

  lines.push(
    "------------------------------------------",
    `TOTAL BAYAR  : ${formatRupiah(order.total)}`,
    "==========================================",
    "Terima kasih telah merayakan momen spesial",
    "bersama Romance House."
  );

  return lines.join("\n");
}

function downloadReceiptTxt(order) {
  if (!order) return;
  const blob = new Blob([buildPlainReceiptText(order)], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `Nota-${order.invoiceNo}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/* ================= RENDER HALAMAN CART.HTML ================= */
function renderQuickAddons() {
  const box = document.getElementById("quick-addons-list");
  if (!box || typeof PRODUCTS === "undefined") return;
  const addons = PRODUCTS.filter((p) => p.id.startsWith("sweet-addon-"));
  box.innerHTML = addons
    .map(
      (a) =>
        `<button type="button" class="btn btn-secondary btn-sm" onclick="addToCart('${a.id}'); renderCartPage();">+ ${a.name.replace("Add On: ", "")} (${formatRupiah(a.price)})</button>`
    )
    .join("");
}

function appendFlavorNote(uid, flavorName) {
  const cart = getCart();
  const target = cart.find((item) => item.uid === uid);
  if (!target) return;
  const current = (target.note || "").trim();
  target.note = current ? `${current}, ${flavorName}` : `Rasa: ${flavorName}`;
  saveCart(cart);
  renderCartPage();
}

function renderCartPage() {
  const container = document.getElementById("cart-items-container");
  const totalDisplay = document.getElementById("cart-total-display");
  if (!container || !totalDisplay) return;

  const cart = getCart();

  if (!cart.length) {
    container.innerHTML = `
      <div class="info-card">
        <h3 style="font-size: 1.2rem; margin-bottom: 8px;">Keranjangmu masih kosong</h3>
        <p style="color: var(--text-muted); font-size: 0.92rem; margin-bottom: 14px;">
          Semua kue dibuat khusus (Made by Order, minimal H-${ROMANCE_WA_CONFIG.minimalHariPO}). Pilih referensi dari koleksi Sweet Cakes atau Savory Cakes, lalu konsultasikan desainmu via WhatsApp.
        </p>
        <div style="display: flex; flex-wrap: wrap; gap: 10px;">
          <a href="sweet-cakes.html" class="btn btn-primary btn-sm">Lihat Sweet Cakes</a>
          <a href="savory-cakes.html" class="btn btn-secondary btn-sm">Lihat Savory Cakes</a>
          <button type="button" class="btn btn-wa btn-sm" onclick="openWhatsAppConsultation()">💬 Konsultasi Desain WA</button>
        </div>
      </div>
    `;
    totalDisplay.textContent = formatRupiah(0);
    refreshLiveWhatsAppPreview();
    return;
  }

  let total = 0;
  container.innerHTML = cart
    .map((entry) => {
      const product = PRODUCTS.find((p) => p.id === entry.productId);
      if (!product) return "";
      const subtotal = product.price * entry.qty;
      total += subtotal;

      const isSweet = product.collection === "sweet";
      const wordCount = countWords(entry.note || "");

      const customConsultBox = !product.id.startsWith("sweet-addon-")
        ? `
          <div class="product-note" style="margin-bottom: 10px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px;">
            <span><strong>Custom Made by Order (H-${ROMANCE_WA_CONFIG.minimalHariPO}):</strong> Belum konsultasi desain kue ini?</span>
            <button type="button" class="btn btn-wa btn-sm" onclick="openWhatsAppConsultation('${product.name.replace(/'/g, "\'")} (${product.size})')">
              💬 Konsultasi Desain di WA
            </button>
          </div>
        `
        : "";

      const giftSetInfo = product.isGiftSet
        ? `<div class="product-note" style="margin-bottom: 10px;">
             Gift Set dalam box: pilih rasa sesuai keinginan, pita, free lettering ucapan, free lilin &amp; pisau (minimal set 4 pcs; Set 9 free transparent box).
           </div>`
        : "";

      const flavorQuickPick =
        (product.isMiniCake || product.isGiftSet) && typeof MINI_CAKE_FLAVORS !== "undefined"
          ? `
            <div style="margin-bottom: 10px;">
              <label class="form-label" style="font-size: 0.82rem;">Klik rasa Mini Cake (7cm) untuk menyisipkan ke catatan:</label>
              <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                ${MINI_CAKE_FLAVORS.map(
                  (flv) =>
                    `<button type="button" class="btn btn-secondary btn-sm" style="padding: 4px 10px; font-size: 0.76rem;" onclick="appendFlavorNote('${entry.uid}', '${flv}')">+ ${flv}</button>`
                ).join("")}
              </div>
            </div>
          `
          : "";

      const dimsumCounter = product.isDimsum
        ? `<div style="font-size: 0.8rem; margin-top: 6px; color: ${wordCount > 15 ? "#b42318" : "var(--text-muted)"}; font-weight: 600;">
             Jumlah kata ucapan Dimsum Cake: ${wordCount} / 15 kata maksimal
           </div>`
        : "";

      const placeholderText = product.isDimsum
        ? "Tulis ucapan untuk Dimsum Cake (maksimal 15 kata)..."
        : product.isGiftSet
        ? "Tulis pilihan rasa Mini Cake (7cm) & lettering ucapan..."
        : isSweet
        ? "Tambahkan catatan ucapan, pilihan rasa, tema warna, atau deskripsi desain custom..."
        : "Tambahkan catatan ucapan atau detail varian/catatan produk...";

      return `
        <div class="cart-item-card">
          <div class="cart-item-top">
            <div>
              <span class="variant-badge ${isSweet ? "badge-sweet" : "badge-savory"}">
                ${isSweet ? "Sweet Cake" : "Savory Cake"}
              </span>
              <h3 style="font-size: 1.15rem; margin-top: 6px;">${product.name} (${product.size})</h3>
              <div style="font-size: 0.88rem; color: var(--text-muted);">
                Harga satuan: ${formatRupiah(product.price)} • Subtotal: <strong>${formatRupiah(subtotal)}</strong>
              </div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" onclick="removeCartItem('${entry.uid}'); renderCartPage();">
              Hapus
            </button>
          </div>

          ${customConsultBox}
          ${giftSetInfo}
          ${flavorQuickPick}

          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 12px;">
            <span style="font-size: 0.86rem; font-weight: 600;">Jumlah:</span>
            <div class="qty-controls">
              <button type="button" class="qty-btn" onclick="updateCartQty('${entry.uid}', -1); renderCartPage();" aria-label="Kurangi jumlah">−</button>
              <span style="min-width: 24px; text-align: center; font-weight: 700;">${entry.qty}</span>
              <button type="button" class="qty-btn" onclick="updateCartQty('${entry.uid}', 1); renderCartPage();" aria-label="Tambah jumlah">+</button>
            </div>
          </div>

          <div>
            <label class="form-label" style="font-size: 0.84rem;">Catatan / Pilihan Rasa / Detail Desain Custom</label>
            <textarea
              rows="2"
              class="form-control"
              placeholder="${placeholderText}"
              onchange="updateCartNote('${entry.uid}', this.value)"
            >${entry.note || ""}</textarea>
            ${dimsumCounter}
          </div>
        </div>
      `;
    })
    .join("");

  totalDisplay.textContent = formatRupiah(total);
  refreshLiveWhatsAppPreview();
}

function refreshLiveWhatsAppPreview() {
  const previewEl = document.getElementById("wa-live-preview");
  if (!previewEl) return;

  const cart = getCart();
  const buyerName = document.getElementById("buyer-name")?.value.trim() || "(Isi Nama Pemesan)";
  const buyerPhone = document.getElementById("buyer-phone")?.value.trim() || "(Isi No. WhatsApp)";
  const buyerAddress = document.getElementById("buyer-address")?.value.trim() || "(Isi Alamat Lengkap)";
  const eventDate = document.getElementById("event-date")?.value || formatDateISO(getMinOrderDateObj());
  const isDropship = document.getElementById("is-dropshipper")?.checked || false;
  const recipientName = document.getElementById("recipient-name")?.value.trim() || "(Isi Nama Penerima)";
  const recipientAddress = document.getElementById("recipient-address")?.value.trim() || "(Isi Alamat Penerima)";
  const hasConsulted = document.getElementById("has-consulted")?.checked || false;
  const paymentMethod =
    document.querySelector('input[name="payment-method"]:checked')?.value || "QRIS (ShopeePay)";

  const draftOrder = buildOrderPayload({
    cart,
    buyerName,
    buyerPhone,
    buyerAddress,
    eventDate,
    isDropship,
    recipientName,
    recipientAddress,
    paymentMethod,
    hasConsulted
  });

  previewEl.textContent = buildWarmWhatsAppMessage(draftOrder);
}

function renderInvoiceHTML(order, waUrl) {
  const rowsHTML = order.items
    .map(
      (it, idx) => `
      <tr>
        <td>
          <strong>${idx + 1}. ${it.name}</strong> (${it.size})<br />
          <span style="font-size: 0.78rem; color: var(--text-muted);">${it.qty} × ${formatRupiah(it.price)}</span>
          ${it.note ? `<div style="font-size: 0.78rem; color: var(--accent-rose-dark); margin-top: 2px;">Catatan: "${it.note}"</div>` : ""}
        </td>
        <td style="font-weight: 700; vertical-align: top;">${formatRupiah(it.subtotal)}</td>
      </tr>
    `
    )
    .join("");

  const dropshipHTML = order.isDropship
    ? `
      <div style="background: var(--bg-blush); padding: 10px 12px; border-radius: 10px; font-size: 0.82rem; margin-bottom: 12px;">
        <strong>Dropshipper Aktif</strong><br />
        Penerima: <strong>${order.recipientName}</strong> • Alamat: ${order.recipientAddress}
      </div>
    `
    : "";

  return `
    <div id="printable-invoice" class="invoice-card">
      <div class="invoice-header">
        <div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.25rem; font-weight: 700;">Romance House</div>
          <div style="font-size: 0.78rem; color: var(--text-muted); font-style: italic;">Made to Celebrate, Given with Love.</div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--accent-rose-dark);">Nota Pesanan</div>
          <div style="font-size: 0.86rem; font-weight: 700;">${order.invoiceNo}</div>
        </div>
      </div>

      <div class="invoice-meta-grid">
        <div><strong>Tanggal &amp; Jam:</strong><br />${order.tanggal}<br />${order.jam}</div>
        <div><strong>Tgl Perayaan/Kirim:</strong><br />${formatDateReadableIndo(order.eventDate)}</div>
        <div><strong>Metode Bayar:</strong><br />${order.paymentMethod}</div>
        <div><strong>Pemesan:</strong><br />${order.buyerName} (${order.buyerPhone})<br /><span style="color: var(--text-muted);">${order.buyerAddress}</span></div>
      </div>

      ${dropshipHTML}

      <table class="invoice-table">
        <thead>
          <tr>
            <th>Spesifikasi Item</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        <tbody>${rowsHTML}</tbody>
      </table>

      <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 8px; font-size: 1rem;">
        <strong>Total Pembayaran</strong>
        <strong style="font-size: 1.15rem; color: var(--accent-rose-dark);">${formatRupiah(order.total)}</strong>
      </div>

      <div class="no-print" style="margin-top: 14px; display: flex; flex-wrap: wrap; gap: 8px;">
        <button type="button" class="btn btn-primary btn-sm" onclick="window.print()">Simpan / Cetak PDF</button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="downloadReceiptTxt(latestOrderData)">Unduh Nota (.TXT)</button>
        <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm">💬 Kirim Template ke WhatsApp</a>
      </div>
    </div>
  `;
}

function initCartCheckoutPage() {
  const checkoutForm = document.getElementById("checkout-form");
  if (!checkoutForm) return;

  renderQuickAddons();
  renderCartPage();

  // Set tanggal minimal otomatis H-3
  const minDateObj = getMinOrderDateObj();
  const minISO = formatDateISO(minDateObj);
  const eventDateInput = document.getElementById("event-date");
  const minDateLabel = document.getElementById("min-po-date-label");
  if (eventDateInput) {
    eventDateInput.min = minISO;
    if (!eventDateInput.value || eventDateInput.value < minISO) {
      eventDateInput.value = minISO;
    }
  }
  if (minDateLabel) {
    minDateLabel.textContent = formatDateReadableIndo(minISO);
  }

  // Set gambar QRIS dari config-toko.js
  const qrisImg = document.getElementById("qris-image-el");
  const qrisTitle = document.getElementById("qris-label-el");
  if (qrisImg) qrisImg.src = ROMANCE_WA_CONFIG.qrisImage;
  if (qrisTitle) qrisTitle.textContent = ROMANCE_WA_CONFIG.qrisLabel;

  const dropshipCheckbox = document.getElementById("is-dropshipper");
  const dropshipFields = document.getElementById("dropshipper-fields");
  const qrisPanel = document.getElementById("qris-payment-panel");
  const submitBtn = document.getElementById("submit-order-btn");
  const paymentRadios = document.querySelectorAll('input[name="payment-method"]');
  const summaryBox = document.getElementById("checkout-summary");
  const copyTemplateBtn = document.getElementById("copy-wa-template-btn");

  function syncPaymentUI() {
    const selected = document.querySelector('input[name="payment-method"]:checked')?.value;
    if (selected === "Bayar via WhatsApp") {
      qrisPanel.style.display = "none";
      submitBtn.textContent = "💬 Checkout & Bayar via WhatsApp";
    } else {
      qrisPanel.style.display = "grid";
      submitBtn.textContent = "💬 Bayar QRIS, Buat Nota & Kirim ke WhatsApp";
    }
    refreshLiveWhatsAppPreview();
  }

  paymentRadios.forEach((radio) => radio.addEventListener("change", syncPaymentUI));
  syncPaymentUI();

  if (dropshipCheckbox) {
    dropshipCheckbox.addEventListener("change", () => {
      dropshipFields.style.display = dropshipCheckbox.checked ? "block" : "none";
      refreshLiveWhatsAppPreview();
    });
  }

  // Live update preview template WA saat form diisi
  ["buyer-name", "buyer-phone", "buyer-address", "event-date", "recipient-name", "recipient-address", "has-consulted"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", refreshLiveWhatsAppPreview);
      el.addEventListener("change", refreshLiveWhatsAppPreview);
    }
  });

  if (copyTemplateBtn) {
    copyTemplateBtn.addEventListener("click", () => {
      const text = document.getElementById("wa-live-preview")?.textContent || "";
      navigator.clipboard?.writeText(text).then(() => {
        showAddedToast("Template pesan WhatsApp berhasil disalin!");
      });
    });
  }

  checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const cart = getCart();
    if (!cart.length) {
      alert("Keranjang masih kosong. Pilih produk terlebih dahulu.");
      return;
    }

    const buyerName = document.getElementById("buyer-name").value.trim();
    const buyerPhone = document.getElementById("buyer-phone").value.trim();
    const buyerAddress = document.getElementById("buyer-address").value.trim();
    const eventDate = document.getElementById("event-date").value;
    const isDropship = dropshipCheckbox.checked;
    const recipientName = document.getElementById("recipient-name").value.trim();
    const recipientAddress = document.getElementById("recipient-address").value.trim();
    const hasConsulted = document.getElementById("has-consulted")?.checked || false;
    const paymentMethod =
      document.querySelector('input[name="payment-method"]:checked')?.value || "QRIS (ShopeePay)";

    if (!buyerName || !buyerPhone || !buyerAddress || !eventDate) {
      alert("Mohon lengkapi Nama Pemesan, Nomor Telepon, Alamat Lengkap (Blok/Gang), dan Tanggal Perayaan.");
      return;
    }

    // Validasi PO Minimal H-3
    const currentMinISO = formatDateISO(getMinOrderDateObj());
    if (eventDate < currentMinISO) {
      alert(
        `Maaf, seluruh pesanan Romance House dibuat custom (Made by Order) dengan ketentuan Pre-Order minimal H-${ROMANCE_WA_CONFIG.minimalHariPO} (paling cepat tanggal ${formatDateReadableIndo(currentMinISO)}).`
      );
      return;
    }

    if (isDropship && (!recipientName || !recipientAddress)) {
      alert("Karena opsi Dropshipper aktif, mohon lengkapi Nama Penerima dan Alamat Lengkap Penerima (Blok/Gang).");
      return;
    }

    const invalidDimsum = cart.some((item) => {
      const prod = PRODUCTS.find((p) => p.id === item.productId);
      return prod && prod.isDimsum && countWords(item.note || "") > 15;
    });

    if (invalidDimsum) {
      alert("Terdapat ucapan Dimsum Cake yang melebihi batas maksimal 15 kata.");
      return;
    }

    const order = buildOrderPayload({
      cart,
      buyerName,
      buyerPhone,
      buyerAddress,
      eventDate,
      isDropship,
      recipientName,
      recipientAddress,
      paymentMethod,
      hasConsulted
    });

    latestOrderData = order;
    const waMessage = buildWarmWhatsAppMessage(order);
    const waUrl = getWhatsAppUrl(waMessage);

    summaryBox.style.display = "block";
    summaryBox.innerHTML = renderInvoiceHTML(order, waUrl);
    summaryBox.scrollIntoView({ behavior: "smooth", block: "nearest" });

    window.open(waUrl, "_blank", "noopener,noreferrer");
  });
}

try {
  localStorage.setItem(STORAGE_ORDERS_KEY, localStorage.getItem(STORAGE_ORDERS_KEY) || "[]");
} catch (err) {
  // Abaikan
}
