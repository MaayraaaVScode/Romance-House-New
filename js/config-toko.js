/* =========================================================================
   ROMANCE HOUSE - JS/CONFIG-TOKO.JS
   Pengaturan Nomor WhatsApp, Aturan PO Minimal H-3, Gambar QRIS & Varian Rasa
   ========================================================================= */

const ROMANCE_WA_CONFIG = {
  // Nomor WhatsApp Admin Romance House (awali dengan 62 tanpa tanda + atau spasi)
  phone: "6282136793126",

  storeName: "Romance House",
  tagline: "Made to Celebrate, Given with Love.",

  // Minimal hari Pre-Order (3 = minimal pemesanan H-3 sebelum tanggal acara)
  minimalHariPO: 3,

  // File gambar Barcode QRIS (ShopeePay).
  // Cara ganti di VS Code: masukkan foto QRIS asli ke folder images/ (misal images/qris-asli.jpg),
  // lalu ubah nilai di bawah ini menjadi "images/qris-asli.jpg"
  qrisImage: "images/qris-shopeepay.svg",
  qrisLabel: "QRIS (ShopeePay) — Romance House"
};

// 10 Varian Rasa Signature Mini Cakes (Size 7cm) & Gift Set
const MINI_CAKE_FLAVORS = [
  "Dark Cherry Forest",
  "Cookies and Cream",
  "Mon Chizu",
  "Lychee Blush",
  "Berrychoco",
  "Blueberry Cremia",
  "Mochamissu",
  "Strawberry Milk",
  "Choco Truffle",
  "Matcha Berry"
];
