/* =========================================================================
   ROMANCE HOUSE - JS/DATA-PRODUK.JS
   KHUSUS DATA KATALOG, HARGA & GALERI PREFERENSI GAMBAR (MUDAH DIEDIT DI VS CODE)
   -------------------------------------------------------------------------
   Petunjuk Edit:
   - Ubah angka di bagian `price:` tanpa titik dan tanpa "Rp" (contoh: 380000).
   - Ubah foto di bagian `image:` atau daftar `gallery:` sesuai nama file di `images/`.
   - Simpan file (Ctrl + S) lalu refresh browser.
   ========================================================================= */

const WHOLE_CAKE_PREFERENCES = [
  { src: "images/whole cake.jpg", label: "Whole Cake — Model 1 (Soft Pink Floral)" },
  { src: "images/whole cake 3.jpg", label: "Whole Cake — Model 2 (Pastel Aesthetic)" },
  { src: "images/whole cake 4.jpg", label: "Whole Cake — Model 3 (Elegant Ribbon & Rose)" },
  { src: "images/whole cake 5.jpg", label: "Whole Cake — Model 4 (Celebration Floral)" },
  { src: "images/half cake.jpg", label: "Whole Cake — Model 5 (Half Cake Korean Style)" },
  { src: "images/Special cake (brownies series).jpg", label: "Whole Cake — Model 6 (Special Brownies Series)" }
];

const TIER_CAKE_PREFERENCES = [
  { src: "images/2 tier cake.jpg", label: "Tier Cake — Model TIGR (Putih & Pink Floral)" },
  { src: "images/flower cake.jpg", label: "Tier Cake — Model TIRB (Pink Pita & Bunga • Best Selling)" },
  { src: "images/2 tier cake TISB.webp", label: "Tier Cake — Model TISB (Pastel Ungu Muda & Berry)" },
  { src: "images/flower cake 2.jpg", label: "Tier Cake — Model TIOC (Putih Bunga Anggrek • Best Selling)" },
  { src: "images/flower cake 3.jpg", label: "Tier Cake — Referensi Dekorasi Floral Bertingkat" }
];

const PRODUCTS = [
  // ================= SIGNATURE STRAWBERRY (DENGAN GALERI PREFERENSI GAMBAR) =================
  {
    id: "sweet-signature-strawberry",
    name: "Signature Strawberry",
    collection: "sweet",
    category: "whole-cake",
    size: "Custom Size • 7 Pilihan Model",
    price: 380000, // <--- EDIT HARGA DI SINI
    image: "images/Signature strawberry.jpg",
    galleryTitle: "Preferensi Gambar — Signature Strawberry",
    gallerySubtitle: "Pilih salah satu model Signature Strawberry di bawah ini untuk langsung dimasukkan ke keranjang atau dikonsultasikan via WhatsApp.",
    gallery: [
      { src: "images/Signature strawberry.jpg", label: "Signature Strawberry — Model 1" },
      { src: "images/Signature strawberry 2.jpg", label: "Signature Strawberry — Model 2" },
      { src: "images/Signature strawberry 3.jpg", label: "Signature Strawberry — Model 3" },
      { src: "images/Signature strawberry 4.jpg", label: "Signature Strawberry — Model 4" },
      { src: "images/Signature strawberry 5.jpg", label: "Signature Strawberry — Model 5" },
      { src: "images/Signature strawberry 6.jpg", label: "Signature Strawberry — Model 6" },
      { src: "images/Signature strawberry 7.jpg", label: "Signature Strawberry — Model 7" }
    ],
    description: "Koleksi kue spesial bertema buah strawberry segar dengan 7 pilihan referensi model cantik. Klik untuk melihat semua preferensi gambarnya.",
    isDimsum: false
  },

  // ================= WHOLE CAKE SERIES (DENGAN GALERI PREFERENSI GAMBAR) =================
  {
    id: "sweet-whole-small",
    name: "Whole Cake Small",
    collection: "sweet",
    category: "whole-cake",
    size: "⌀ 14cm",
    price: 350000, // <--- EDIT HARGA DI SINI
    image: "images/whole cake.jpg",
    galleryTitle: "Preferensi Gambar — Whole Cake (Small ⌀ 14cm)",
    gallerySubtitle: "Klik salah satu referensi model Whole Cake di bawah ini untuk memilih desain favoritmu.",
    gallery: WHOLE_CAKE_PREFERENCES,
    description: "Custom birthday cake ukuran compact ⌀ 14cm dengan desain personal. Klik tombol di bawah untuk melihat seluruh preferensi model Whole Cake.",
    isDimsum: false
  },
  {
    id: "sweet-whole-medium",
    name: "Whole Cake Medium",
    collection: "sweet",
    category: "whole-cake",
    size: "⌀ 18cm",
    price: 400000, // <--- EDIT HARGA DI SINI
    image: "images/whole cake 3.jpg",
    galleryTitle: "Preferensi Gambar — Whole Cake (Medium ⌀ 18cm)",
    gallerySubtitle: "Klik salah satu referensi model Whole Cake di bawah ini untuk memilih desain favoritmu.",
    gallery: WHOLE_CAKE_PREFERENCES,
    description: "Custom birthday cake favorit ukuran ⌀ 18cm untuk kejutan hangat bersama orang terdekat. Klik untuk melihat seluruh preferensi model Whole Cake.",
    isDimsum: false
  },
  {
    id: "sweet-whole-large",
    name: "Whole Cake Large",
    collection: "sweet",
    category: "whole-cake",
    size: "⌀ 20cm",
    price: 450000, // <--- EDIT HARGA DI SINI
    image: "images/whole cake 4.jpg",
    galleryTitle: "Preferensi Gambar — Whole Cake (Large ⌀ 20cm)",
    gallerySubtitle: "Klik salah satu referensi model Whole Cake di bawah ini untuk memilih desain favoritmu.",
    gallery: WHOLE_CAKE_PREFERENCES,
    description: "Custom birthday cake ukuran ⌀ 20cm dengan ruang dekorasi lebih luas. Klik untuk melihat seluruh preferensi model Whole Cake.",
    isDimsum: false
  },
  {
    id: "sweet-whole-xxl",
    name: "Whole Cake XXL",
    collection: "sweet",
    category: "whole-cake",
    size: "⌀ 26cm",
    price: 600000, // <--- EDIT HARGA DI SINI
    image: "images/whole cake 5.jpg",
    galleryTitle: "Preferensi Gambar — Whole Cake (XXL ⌀ 26cm)",
    gallerySubtitle: "Klik salah satu referensi model Whole Cake di bawah ini untuk memilih desain favoritmu.",
    gallery: WHOLE_CAKE_PREFERENCES,
    description: "Custom birthday cake ukuran besar ⌀ 26cm untuk acara kumpul ramai. Klik untuk melihat seluruh preferensi model Whole Cake.",
    isDimsum: false
  },

  // ================= 2 TIER CAKE SERIES (HARGA AWAL + GALERI TIER CAKE) =================
  {
    id: "sweet-two-tier-tigr",
    name: "2 Tier Cake TIGR",
    collection: "sweet",
    category: "whole-cake",
    size: "16cm dan 14cm",
    price: 475000, // <--- EDIT HARGA DI SINI
    image: "images/2 tier cake.jpg",
    galleryTitle: "Preferensi Gambar — Tier Cake Collection",
    gallerySubtitle: "Berikut referensi model Tier Cake bertingkat dua (16cm & 14cm) yang bisa kamu pilih atau custom warnanya.",
    gallery: TIER_CAKE_PREFERENCES,
    description: "Kue bertingkat dua warna putih/pink dengan dekorasi bunga nuansa pink (bebas custom warna & ucapan). Klik untuk melihat galeri Tier Cake.",
    isDimsum: false
  },
  {
    id: "sweet-two-tier-tirb",
    name: "2 Tier Cake TIRB",
    collection: "sweet",
    category: "whole-cake",
    size: "16cm dan 14cm • Best Selling",
    price: 460000, // <--- EDIT HARGA DI SINI
    image: "images/flower cake.jpg",
    galleryTitle: "Preferensi Gambar — Tier Cake Collection",
    gallerySubtitle: "Berikut referensi model Tier Cake bertingkat dua (16cm & 14cm) yang bisa kamu pilih atau custom warnanya.",
    gallery: TIER_CAKE_PREFERENCES,
    description: "Kue bertingkat dua nuansa pink dengan aksen pita dan bunga, bertanda Best Selling. Klik untuk melihat galeri Tier Cake.",
    isDimsum: false
  },
  {
    id: "sweet-two-tier-tisb",
    name: "2 Tier Cake TISB",
    collection: "sweet",
    category: "whole-cake",
    size: "16cm dan 14cm",
    price: 525000, // <--- EDIT HARGA DI SINI
    image: "images/2 tier cake TISB.webp",
    galleryTitle: "Preferensi Gambar — Tier Cake Collection",
    gallerySubtitle: "Berikut referensi model Tier Cake bertingkat dua (16cm & 14cm) yang bisa kamu pilih atau custom warnanya.",
    gallery: TIER_CAKE_PREFERENCES,
    description: "Kue bertingkat dua nuansa pastel/ungu muda dengan topping buah beri/stroberi di atas, bunga, dan papan ucapan. Klik untuk melihat galeri Tier Cake.",
    isDimsum: false
  },
  {
    id: "sweet-two-tier-tioc",
    name: "2 Tier Cake TIOC",
    collection: "sweet",
    category: "whole-cake",
    size: "16cm dan 14cm • Best Selling",
    price: 475000, // <--- EDIT HARGA DI SINI
    image: "images/flower cake 2.jpg",
    galleryTitle: "Preferensi Gambar — Tier Cake Collection",
    gallerySubtitle: "Berikut referensi model Tier Cake bertingkat dua (16cm & 14cm) yang bisa kamu pilih atau custom warnanya.",
    gallery: TIER_CAKE_PREFERENCES,
    description: "Kue bertingkat dua putih dengan dekorasi bunga anggrek/ungu-magenta, bertanda Best Selling. Klik untuk melihat galeri Tier Cake.",
    isDimsum: false
  },

  // ================= ROLL CAKE (BARU - Rp 280.000 + GALERI PREFERENSI) =================
  {
    id: "sweet-roll-cake",
    name: "Roll Cake",
    collection: "sweet",
    category: "brownies-cheese",
    size: "1 Roll • Custom Dekorasi",
    price: 280000, // <--- EDIT HARGA DI SINI
    image: "images/roll cake.jpg",
    galleryTitle: "Preferensi Gambar — Roll Cake",
    gallerySubtitle: "Pilih referensi model Roll Cake favoritmu di bawah ini.",
    gallery: [
      { src: "images/roll cake.jpg", label: "Roll Cake — Referensi Model 1" },
      { src: "images/roll cake 2.jpg", label: "Roll Cake — Referensi Model 2" }
    ],
    description: "Roll cake lembut dengan dekorasi estetik untuk kejutan ulang tahun maupun hantaran manis. Klik untuk melihat preferensi gambarnya.",
    isDimsum: false
  },

  // ================= MONOGRAM, BROWNIES, CHEESECAKE, MINI CAKE & GIFT SET =================
  {
    id: "sweet-monogram-1",
    name: "Whole Cake Monogram 1 Huruf",
    collection: "sweet",
    category: "whole-cake",
    size: "1 Huruf Custom",
    price: 350000, // <--- EDIT HARGA DI SINI
    image: "images/monokrom cake.jpg",
    description: "Kue berbentuk 1 huruf inisial custom yang personal dan estetik untuk momen ulang tahun maupun kejutan.",
    isDimsum: false
  },
  {
    id: "sweet-monogram-2",
    name: "Whole Cake Monogram 2 Huruf",
    collection: "sweet",
    category: "whole-cake",
    size: "2 Huruf Custom",
    price: 600000, // <--- EDIT HARGA DI SINI
    image: "images/2 monokrom cake.jpg",
    description: "Kue berbentuk 2 huruf inisial custom untuk merayakan ulang tahun, pasangan, atau momen spesial dua tokoh.",
    isDimsum: false
  },
  {
    id: "sweet-brownies-l",
    name: "Fudgy Brownies L Mix Topping",
    collection: "sweet",
    category: "brownies-cheese",
    size: "15 potong • 20x10cm",
    price: 250000, // <--- EDIT HARGA DI SINI
    image: "images/brownies cake L.jpg",
    description: "Fudgy brownies nyoklat pekat dengan pilihan mix topping dan 15 potong rapi berukuran 20x10cm.",
    isDimsum: false
  },
  {
    id: "sweet-brownies-xl",
    name: "Fudgy Brownies XL Mix Topping",
    collection: "sweet",
    category: "brownies-cheese",
    size: "25 potong • 20x20cm",
    price: 320000, // <--- EDIT HARGA DI SINI
    image: "images/brownies cake XL.jpg",
    description: "Fudgy brownies ukuran besar 20x20cm isi 25 potong dengan aneka mix topping untuk berbagi lebih banyak.",
    isDimsum: false
  },
  {
    id: "sweet-bcc-brownie",
    name: "Burn Cheese Cake Brownie",
    collection: "sweet",
    category: "brownies-cheese",
    size: "⌀ 18cm",
    price: 125000, // <--- EDIT HARGA DI SINI
    image: "images/Burn cheese cake brownie.jpg",
    description: "Perpaduan burnt cheesecake creamy dan lapisan fudgy brownie ukuran ⌀ 18cm yang rich dan memanjakan.",
    isDimsum: false
  },
  {
    id: "sweet-bcc",
    name: "Burn Cheese Cake",
    collection: "sweet",
    category: "brownies-cheese",
    size: "⌀ 18cm",
    price: 125000, // <--- EDIT HARGA DI SINI
    image: "images/Burn cheese cake.jpg",
    description: "Burnt cheesecake lembut dengan bagian atas karamel panggang khas ukuran ⌀ 18cm.",
    isDimsum: false
  },
  {
    id: "sweet-mini-cake-7cm",
    name: "Signature Mini Cakes",
    collection: "sweet",
    category: "brownies-cheese",
    size: "Size 7cm",
    price: 45000, // <--- EDIT HARGA DI SINI
    image: "images/Signature mini cakes.jpg",
    description: "Varian rasa (7cm): Dark Cherry Forest, Cookies and Cream, Mon Chizu, Lychee Blush, Berrychoco, Blueberry Cremia, Mochamissu, Strawberry Milk, Choco Truffle, Matcha Berry.",
    isDimsum: false,
    isMiniCake: true
  },
  {
    id: "sweet-gift-set-4",
    name: "Gift Set Mini Cake — Set 4",
    collection: "sweet",
    category: "brownies-cheese",
    size: "Set 4 (Min. 4 pcs • 7cm)",
    price: 165000, // <--- EDIT HARGA DI SINI
    image: "images/Gift set mini cake – set 4.jpg",
    description: "Signature Mini Cakes dalam box, pilih rasa sesuai keinginan, dikemas cantik dengan pita, free lettering ucapan, free lilin dan pisau, minimal set 4 pcs.",
    isDimsum: false,
    isGiftSet: true
  },
  {
    id: "sweet-gift-set-6",
    name: "Gift Set Mini Cake — Set 6",
    collection: "sweet",
    category: "brownies-cheese",
    size: "Set 6 (6 pcs • 7cm)",
    price: 220000, // <--- EDIT HARGA DI SINI
    image: "images/Gift set mini cake – set 6.jpg",
    description: "Signature Mini Cakes dalam box, pilih rasa sesuai keinginan, dikemas cantik dengan pita, free lettering ucapan, free lilin dan pisau.",
    isDimsum: false,
    isGiftSet: true
  },
  {
    id: "sweet-gift-set-7",
    name: "Gift Set Mini Cake — Set 7",
    collection: "sweet",
    category: "brownies-cheese",
    size: "Set 7 (7 pcs • 7cm)",
    price: 250000, // <--- EDIT HARGA DI SINI
    image: "images/Gift set mini cake – set 7.jpg",
    description: "Signature Mini Cakes dalam box, pilih rasa sesuai keinginan, dikemas cantik dengan pita, free lettering ucapan, free lilin dan pisau.",
    isDimsum: false,
    isGiftSet: true
  },
  {
    id: "sweet-gift-set-9",
    name: "Gift Set Mini Cake — Set 9",
    collection: "sweet",
    category: "brownies-cheese",
    size: "Set 9 (9 pcs • 7cm • Free Transparent Box)",
    price: 310000, // <--- EDIT HARGA DI SINI
    image: "images/Gift set mini cake – set 9.jpg",
    description: "Signature Mini Cakes dalam box, free transparent box, pilih rasa sesuai keinginan, dikemas cantik dengan pita, free lettering ucapan, free lilin dan pisau.",
    isDimsum: false,
    isGiftSet: true
  },

  // ================= ADD ONS =================
  {
    id: "sweet-addon-transparent-box",
    name: "Add On: Transparent Box",
    collection: "sweet",
    category: "addon",
    size: "1 Box",
    price: 10000, // <--- EDIT HARGA DI SINI
    image: "images/packaging.jpg",
    description: "Add On kemasan kotak transparan.",
    isDimsum: false
  },
  {
    id: "sweet-addon-choco-plate",
    name: "Add On: Lempengan Cokelat",
    collection: "sweet",
    category: "addon",
    size: "1 pcs",
    price: 10000, // <--- EDIT HARGA DI SINI
    image: "images/lempengan coklat.jpg",
    description: "Add On lempengan cokelat dekorasi kue.",
    isDimsum: false
  },
  {
    id: "sweet-addon-number-candle",
    name: "Add On: Lilin Angka",
    collection: "sweet",
    category: "addon",
    size: "1 pcs",
    price: 8000, // <--- EDIT HARGA DI SINI
    image: "images/lilin panjang.png",
    description: "Add On lilin angka (Rp 8.000/pcs).",
    isDimsum: false
  },
  {
    id: "sweet-addon-candle",
    name: "Add On: Lilin Panjang",
    collection: "sweet",
    category: "addon",
    size: "1 pcs",
    price: 6000, // <--- EDIT HARGA DI SINI
    image: "images/lilin panjang.png",
    description: "Add On lilin panjang (Rp 6.000/pcs).",
    isDimsum: false
  },
  {
    id: "sweet-addon-acrylic-topper",
    name: "Add On: Acrylic Topper “Happy Birthday”",
    collection: "sweet",
    category: "addon",
    size: "1 pcs",
    price: 10000, // <--- EDIT HARGA DI SINI
    image: "images/acrylic topper “happy birthday”.jpg",
    description: "Add On acrylic topper bertuliskan “Happy Birthday”.",
    isDimsum: false
  },

  // ================= VARIAN SAVORY CAKE =================
  {
    id: "savory-dimsum-love",
    name: "Dimsum Cake Love",
    collection: "savory",
    category: "dimsum",
    size: "10 pcs",
    price: 70000, // <--- EDIT HARGA DI SINI
    image: "images/dimsum-love.png",
    description: "Susunan dimsum gurih berbentuk hati isi 10 pcs untuk kejutan ulang tahun anti-mainstream.",
    isDimsum: true
  },
  {
    id: "savory-dimsum-premium",
    name: "Dimsum Cake Premium",
    collection: "savory",
    category: "dimsum",
    size: "16 pcs",
    price: 95000, // <--- EDIT HARGA DI SINI
    image: "images/dimsum-cake-premium.png",
    description: "Kreasi dimsum cake isi 16 pcs dengan tampilan meriah dan rasa gurih yang pas untuk perayaan.",
    isDimsum: true
  },
  {
    id: "savory-dimsum-bulat",
    name: "Dimsum Cake Bulat",
    collection: "savory",
    category: "dimsum",
    size: "19 pcs",
    price: 115000, // <--- EDIT HARGA DI SINI
    image: "images/dimsum-cake.jpg",
    description: "Dimsum cake formasi bulat isi 19 pcs yang siap disantap bersama teman atau keluarga.",
    isDimsum: true
  },
  {
    id: "savory-salted-egg",
    name: "Salted Egg Chicken 'Cake'",
    collection: "savory",
    category: "savory-main",
    size: "⌀ 18cm",
    price: 95000, // <--- EDIT HARGA DI SINI
    image: "images/salted-egg-chicken.jpg",
    description: "Savory cake ukuran ⌀ 18cm dengan ayam saus telur asin gurih kaya rasa.",
    isDimsum: false
  },
  {
    id: "savory-indomie",
    name: "Indomie Cake",
    collection: "savory",
    category: "savory-main",
    size: "⌀ 18cm",
    price: 55000, // <--- EDIT HARGA DI SINI
    image: "images/mie cake.jpg",
    description: "Boleh custom varian Indomie. Kreasi cake unik berbahan Indomie ukuran ⌀ 18cm untuk ulang tahun seru.",
    isDimsum: false
  },
  {
    id: "savory-pempek",
    name: "Pempek Cake",
    collection: "savory",
    category: "savory-main",
    size: "⌀ 18cm",
    price: 170000, // <--- EDIT HARGA DI SINI
    image: "images/pempek cake.jpg",
    description: "Pempek lenjer, pempek kulit, pempek adaan, pempek keriting, dan pempek kapal selam + kuah cuko 250ml.",
    isDimsum: false
  },
  {
    id: "savory-sushi",
    name: "Roll Sushi Cake",
    collection: "savory",
    category: "savory-main",
    size: "⌀ 18cm • 19 pcs",
    price: 200000, // <--- EDIT HARGA DI SINI
    image: "images/roll sushi cake.jpg",
    description: "Susunan roll sushi cake ukuran ⌀ 18cm berisi 19 pcs yang cantik untuk perayaan spesial.",
    isDimsum: false
  },
  {
    id: "savory-honeycomb-pasta",
    name: "Honeycomb Pasta Cake",
    collection: "savory",
    category: "savory-main",
    size: "⌀ 18cm",
    price: 185000, // <--- EDIT HARGA DI SINI
    image: "images/honeycomb pasta cake.jpg",
    description: "Pasta panggang bergaya sarang lebah (honeycomb) ukuran ⌀ 18cm dengan cita rasa gurih khas.",
    isDimsum: false
  },
  {
    id: "savory-siomay",
    name: "Siomay Ikan Cake",
    collection: "savory",
    category: "savory-main",
    size: "⌀ 18cm",
    price: 175000, // <--- EDIT HARGA DI SINI
    image: "images/siomay cake.jpg",
    description: "Siomay ikan, kubis, pare, kentang, telur, tahu, pangsit goreng/basah dalam sajian cake ⌀ 18cm.",
    isDimsum: false
  },
  {
    id: "savory-salad-sayur",
    name: "Wrapped Salad Sayur Cake",
    collection: "savory",
    category: "savory-main",
    size: "⌀ 18cm",
    price: 185000, // <--- EDIT HARGA DI SINI
    image: "images/wrapped salad sayur cake.jpg",
    description: "Kreasi wrapped salad sayur segar bergaya cake ukuran ⌀ 18cm untuk pilihan perayaan yang lebih ringan.",
    isDimsum: false
  }
];
