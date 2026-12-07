/* =========================================================================
   ROMANCE HOUSE - JS/MAIN.JS
   GSAP + ScrollTrigger • Smooth Auto-Slider • Word-by-Word Reveal • Parallax • Stacking Cards
   ========================================================================= */

let activePrefProduct = null;
let activePrefIndex = 0;

const prefersReducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const hasGSAP =
  typeof window !== "undefined" &&
  typeof window.gsap !== "undefined" &&
  typeof window.ScrollTrigger !== "undefined" &&
  !prefersReducedMotion;

if (hasGSAP) {
  window.gsap.registerPlugin(window.ScrollTrigger);
  document.documentElement.classList.add("has-gsap");
}

function createProductCardHTML(product) {
  const isSweet = product.collection === "sweet";
  const badgeClass = isSweet ? "badge-sweet" : "badge-savory";
  const badgeLabel = isSweet ? "Sweet Collection" : "Savory Collection";
  const fallbackImg = isSweet ? "images/whole cake.jpg" : "images/dimsum-cake.jpg";
  const safeName = product.name.replace(/'/g, "\\'");
  const safeSize = product.size.replace(/'/g, "\\'");
  const hasGallery = Array.isArray(product.gallery) && product.gallery.length > 0;

  const imgBadge = hasGallery
    ? `<span class="gallery-count-pill">📷 ${product.gallery.length} Preferensi Gambar</span>`
    : "";

  const galleryBtnHTML = hasGallery
    ? `<button
         type="button"
         class="btn btn-soft-pink btn-sm product-gallery-btn"
         onclick="openPreferenceGallery('${product.id}')"
       >
         🖼️ Lihat Preferensi Gambar (${product.gallery.length})
       </button>`
    : "";

  return `
    <article class="product-card motion-card">
      <div
        class="product-img-wrap ${hasGallery ? "has-gallery" : ""}"
        ${hasGallery ? `onclick="openPreferenceGallery('${product.id}')" title="Klik untuk melihat preferensi gambar"` : ""}
      >
        <img
          src="${product.image}"
          alt="${product.name}"
          loading="lazy"
          onerror="this.onerror=null;this.src='${fallbackImg}';"
        />
        ${imgBadge}
      </div>
      <div class="product-body">
        <div class="product-meta">
          <span class="variant-badge ${badgeClass}">${badgeLabel}</span>
          <span class="product-size">${product.size}</span>
        </div>
        <h3 class="product-title">${product.name}</h3>
        <p class="product-desc">${product.description}</p>
        <div class="product-footer">
          <div class="product-price-line">
            <strong class="product-price">${formatRupiah(product.price)}</strong>
            <span class="product-po-tag">PO Min. H-${ROMANCE_WA_CONFIG.minimalHariPO}</span>
          </div>
          ${galleryBtnHTML}
          <div class="product-card-actions">
            <button
              type="button"
              class="btn btn-wa btn-sm"
              onclick="openWhatsAppConsultation('${safeName} (${safeSize})')"
            >
              💬 Konsultasi
            </button>
            <button
              type="button"
              class="btn btn-primary btn-sm"
              onclick="addToCart('${product.id}'); showAddedToast('${safeName}');"
            >
              + Keranjang
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function showAddedToast(messageText) {
  let toast = document.getElementById("rh-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "rh-toast";
    toast.style.cssText =
      "position:fixed;bottom:20px;right:20px;z-index:9999;background:#4a2e38;color:#fff;padding:12px 17px;border-radius:16px;font-size:0.86rem;box-shadow:0 12px 28px rgba(74,46,56,0.25);transition:opacity 0.25s ease;";
    document.body.appendChild(toast);
  }
  toast.textContent = messageText.includes("berhasil")
    ? messageText
    : `Ditambahkan ke keranjang: ${messageText}`;
  toast.style.opacity = "1";
  clearTimeout(window.__rhToastTimer);
  window.__rhToastTimer = setTimeout(() => {
    toast.style.opacity = "0";
  }, 2500);
}

function renderProductsGrid(containerId, filterFn = null) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const list = typeof filterFn === "function" ? PRODUCTS.filter(filterFn) : PRODUCTS;
  container.innerHTML = list.map(createProductCardHTML).join("");
  observeRevealElements(container);
  if (hasGSAP) {
    initCardImageParallax(container);
    window.ScrollTrigger.refresh();
  }
}

/* =========================================================================
   MODAL GALERI PREFERENSI GAMBAR (SIGNATURE STRAWBERRY, WHOLE CAKE, TIER, ROLL)
   ========================================================================= */
function ensurePreferenceModalExists() {
  let modal = document.getElementById("rh-pref-modal");
  if (modal) return modal;

  modal = document.createElement("div");
  modal.id = "rh-pref-modal";
  modal.className = "pref-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="pref-modal-backdrop" data-pref-close></div>
    <div class="pref-modal-panel" role="dialog" aria-modal="true" aria-labelledby="pref-modal-title">
      <button type="button" class="pref-modal-close" data-pref-close aria-label="Tutup galeri">×</button>
      <span class="eyebrow" id="pref-modal-eyebrow">Galeri Preferensi Desain</span>
      <h2 id="pref-modal-title" style="font-size: clamp(1.35rem, 3vw, 1.85rem); margin-bottom: 4px;">Preferensi Gambar</h2>
      <p id="pref-modal-subtitle" style="font-size: 0.88rem; color: var(--text-muted);"></p>

      <div class="pref-stage">
        <div class="pref-main-img-wrap">
          <img id="pref-main-image" src="" alt="Preview preferensi kue" />
        </div>
        <div style="display: grid; gap: 10px;">
          <div style="font-size: 0.78rem; font-weight: 700; color: var(--accent-pink-dark); text-transform: uppercase; letter-spacing: 0.06em;">
            Model Terpilih
          </div>
          <div id="pref-selected-label" style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.15rem; font-weight: 700;"></div>
          <div id="pref-selected-price" style="font-size: 1.05rem; font-weight: 700; color: var(--accent-pink-dark);"></div>
          <p style="font-size: 0.82rem; color: var(--text-muted);">
            Klik thumbnail di bawah untuk melihat variasi gambar lainnya, lalu pilih model favoritmu untuk langsung masuk ke keranjang atau konsultasi via WhatsApp.
          </p>
          <div style="display: grid; gap: 8px; margin-top: 4px;">
            <button type="button" id="pref-add-cart-btn" class="btn btn-primary btn-sm">
              + Pilih Model Ini &amp; Masuk Keranjang
            </button>
            <button type="button" id="pref-consult-wa-btn" class="btn btn-wa btn-sm">
              💬 Konsultasi Model Ini di WhatsApp
            </button>
          </div>
        </div>
      </div>

      <div style="margin-top: 16px;">
        <div style="font-size: 0.82rem; font-weight: 700; color: var(--text-espresso); margin-bottom: 6px;">
          Pilih Preferensi Gambar:
        </div>
        <div class="pref-thumbs-grid" id="pref-thumbs-grid"></div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelectorAll("[data-pref-close]").forEach((el) => {
    el.addEventListener("click", closePreferenceGallery);
  });

  document.addEventListener("keydown", (e) => {
    if (!modal.hidden && e.key === "Escape") {
      closePreferenceGallery();
    }
  });

  return modal;
}

function selectPreferenceSlide(index) {
  if (!activePrefProduct || !Array.isArray(activePrefProduct.gallery)) return;
  const items = activePrefProduct.gallery;
  if (!items[index]) return;
  activePrefIndex = index;

  const chosen = items[index];
  const mainImg = document.getElementById("pref-main-image");
  const labelEl = document.getElementById("pref-selected-label");
  const priceEl = document.getElementById("pref-selected-price");
  const addBtn = document.getElementById("pref-add-cart-btn");
  const waBtn = document.getElementById("pref-consult-wa-btn");

  if (mainImg) {
    if (hasGSAP) {
      window.gsap.fromTo(
        mainImg,
        { autoAlpha: 0.35, scale: 1.04 },
        { autoAlpha: 1, scale: 1, duration: 0.42, ease: "power2.out" }
      );
    }
    mainImg.src = chosen.src;
    mainImg.alt = chosen.label;
  }
  if (labelEl) labelEl.textContent = chosen.label;
  if (priceEl) priceEl.textContent = `${formatRupiah(activePrefProduct.price)} • ${activePrefProduct.size}`;

  if (addBtn) {
    addBtn.onclick = () => {
      addToCart(activePrefProduct.id, `Preferensi Model: ${chosen.label}`);
      showAddedToast(`${activePrefProduct.name} (${chosen.label})`);
      closePreferenceGallery();
    };
  }

  if (waBtn) {
    waBtn.onclick = () => {
      openWhatsAppConsultation(`${activePrefProduct.name} — ${chosen.label} (${activePrefProduct.size})`);
    };
  }

  document.querySelectorAll("#pref-thumbs-grid .pref-thumb-btn").forEach((btn, idx) => {
    btn.classList.toggle("is-selected", idx === index);
  });
}

function openPreferenceGallery(productId, initialIndex = 0) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product || !Array.isArray(product.gallery) || !product.gallery.length) return;

  activePrefProduct = product;
  const modal = ensurePreferenceModalExists();

  document.getElementById("pref-modal-eyebrow").textContent = `${product.name} • ${product.gallery.length} Pilihan Gambar`;
  document.getElementById("pref-modal-title").textContent = product.galleryTitle || `Preferensi Gambar — ${product.name}`;
  document.getElementById("pref-modal-subtitle").textContent =
    product.gallerySubtitle || "Pilih salah satu referensi gambar favoritmu di bawah ini.";

  const thumbsGrid = document.getElementById("pref-thumbs-grid");
  thumbsGrid.innerHTML = product.gallery
    .map(
      (item, idx) => `
      <button type="button" class="pref-thumb-btn ${idx === initialIndex ? "is-selected" : ""}" onclick="selectPreferenceSlide(${idx})">
        <img src="${item.src}" alt="${item.label}" loading="lazy" />
        <span class="pref-thumb-caption">${item.label.replace(/^[^—]+—\s*/, "")}</span>
      </button>
    `
    )
    .join("");

  selectPreferenceSlide(initialIndex);
  modal.hidden = false;
  document.body.classList.add("rh-modal-open");
}

function closePreferenceGallery() {
  const modal = document.getElementById("rh-pref-modal");
  if (!modal) return;
  modal.hidden = true;
  document.body.classList.remove("rh-modal-open");
}

/* =========================================================================
   NAVIGASI, SCROLL PROGRESS & SMOOTH SCROLL
   ========================================================================= */
function initMobileNav() {
  const toggle = document.querySelector("[data-menu-toggle]");
  const nav = document.querySelector("[data-nav-links]");
  if (!toggle || !nav) return;

  const closeMenu = () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Buka menu navigasi");
    toggle.textContent = "☰";
  };

  toggle.addEventListener("click", () => {
    const isOpen = !nav.classList.contains("open");
    nav.classList.toggle("open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Tutup menu navigasi" : "Buka menu navigasi");
    toggle.textContent = isOpen ? "×" : "☰";
  });

  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("click", (event) => {
    if (!nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      toggle.blur();
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 860) closeMenu();
  });
}

function initScrollEffects() {
  const header = document.querySelector(".site-header");
  let progressBar = document.getElementById("rh-scroll-progress");
  if (!progressBar) {
    progressBar = document.createElement("div");
    progressBar.id = "rh-scroll-progress";
    progressBar.className = "scroll-progress-bar";
    document.body.prepend(progressBar);
  }

  const updateOnScroll = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 12);
    }
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
    progressBar.style.width = `${pct}%`;
  };

  updateOnScroll();
  window.addEventListener("scroll", updateOnScroll, { passive: true });

  // Smooth scroll untuk link internal #anchor
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

function initPoAnnouncement() {
  const minDateFormatted = formatDateReadableIndo(formatDateISO(getMinOrderDateObj()));
  document.querySelectorAll("[data-po-days]").forEach((el) => {
    el.textContent = `H-${ROMANCE_WA_CONFIG.minimalHariPO}`;
  });
  document.querySelectorAll("[data-po-earliest]").forEach((el) => {
    el.textContent = minDateFormatted;
  });
}

/* =========================================================================
   1. HERO SLIDER OTOMATIS DENGAN TRANSISI SMOOTH GSAP TIMELINE
   ========================================================================= */
function initHomeShowcase() {
  const root = document.getElementById("rh-home-showcase");
  if (!root) return;

  const slides = [
    {
      productId: "sweet-signature-strawberry",
      eyebrow: "New • Signature Strawberry",
      title: "Sweetness kissed with fresh strawberries.",
      description: "Nikmati 7 pilihan model Signature Strawberry (Rp 380.000) dengan sentuhan cream lembut dan buah strawberry segar.",
      ctaLabel: "Lihat 7 Preferensi Strawberry",
      openGallery: true
    },
    {
      productId: "sweet-two-tier-tirb",
      eyebrow: "Best Selling • 2 Tier Cake",
      title: "A little sweetness goes a long way.",
      description: "Kue bertingkat dua nuansa soft pink & floral (16cm & 14cm) yang anggun untuk perayaan istimewa.",
      ctaLabel: "Lihat Galeri Tier Cake",
      openGallery: true
    },
    {
      productId: "sweet-whole-medium",
      eyebrow: "Custom Whole Cake • 14cm – 26cm",
      title: "A cake for every little celebration.",
      description: "Pilih ukuran Small, Medium, Large, hingga XXL dengan berbagai referensi desain lembut yang bisa di-custom sesuai ceritamu.",
      ctaLabel: "Lihat Preferensi Whole Cake",
      openGallery: true
    },
    {
      productId: "sweet-roll-cake",
      eyebrow: "Soft & Delicate • Roll Cake",
      title: "Rolled with love, served with grace.",
      description: "Roll Cake spesial seharga Rp 280.000 dengan pilihan dekorasi cantik untuk kejutan maupun hantaran.",
      ctaLabel: "Lihat Preferensi Roll Cake",
      openGallery: true
    },
    {
      productId: "savory-dimsum-love",
      eyebrow: "A savoury surprise",
      title: "Celebrate in your own way.",
      description: "Pilihan savory cake unik (Dimsum Cake, Salted Egg Chicken, Indomie, Roll Sushi, Pempek) untuk kejutan anti-mainstream.",
      ctaLabel: "Jelajahi Savory Cakes",
      link: "savory-cakes.html",
      openGallery: false
    }
  ];

  const title = root.querySelector("[data-showcase-title]");
  const eyebrow = root.querySelector("[data-showcase-eyebrow]");
  const description = root.querySelector("[data-showcase-description]");
  const ctaGroup = root.querySelector("[data-showcase-cta]");
  const primaryBtn = root.querySelector("[data-showcase-primary-btn]");
  const image = root.querySelector("[data-showcase-image]");
  const caption = root.querySelector("[data-showcase-caption]");
  const dots = root.querySelector("[data-showcase-dots]");
  const progressFill = root.querySelector("[data-showcase-progress]");
  const previous = root.querySelector("[data-showcase-prev]");
  const next = root.querySelector("[data-showcase-next]");
  if (!title || !eyebrow || !description || !primaryBtn || !image || !dots || !previous || !next) return;

  const resolvedSlides = slides
    .map((slide) => ({ ...slide, product: PRODUCTS.find((item) => item.id === slide.productId) }))
    .filter((slide) => slide.product);
  if (!resolvedSlides.length) return;

  const SLIDE_DURATION_SEC = 4.8;
  let activeIndex = 0;
  let timer = null;
  let progressTween = null;
  let isTransitioning = false;

  dots.innerHTML = resolvedSlides
    .map(
      (slide, index) =>
        `<button type="button" class="showcase-dot" data-showcase-dot="${index}" aria-label="Tampilkan slide ${index + 1}" aria-current="${index === 0 ? "true" : "false"}"></button>`
    )
    .join("");

  const dotButtons = Array.from(dots.querySelectorAll("[data-showcase-dot]"));
  const copyNodes = [eyebrow, title, description, ctaGroup].filter(Boolean);

  const applySlideContent = (slide) => {
    title.textContent = slide.title;
    eyebrow.textContent = slide.eyebrow;
    description.textContent = slide.description;
    primaryBtn.textContent = slide.ctaLabel;
    if (caption) {
      caption.textContent = `${slide.product.name} • ${formatRupiah(slide.product.price)}`;
    }

    primaryBtn.onclick = () => {
      if (slide.openGallery) {
        openPreferenceGallery(slide.product.id);
      } else {
        window.location.href = slide.link || "collection.html";
      }
    };

    image.alt = slide.product.name;
    image.onerror = () => {
      image.src = "images/whole cake.jpg";
    };
    image.src = slide.product.image;
    dotButtons.forEach((dot, dotIndex) => dot.setAttribute("aria-current", String(dotIndex === activeIndex)));
  };

  const paint = (index, direction = 1, instant = false) => {
    const nextIdx = (index + resolvedSlides.length) % resolvedSlides.length;
    if (!instant && isTransitioning) return;
    activeIndex = nextIdx;
    const slide = resolvedSlides[activeIndex];

    if (instant || !hasGSAP) {
      applySlideContent(slide);
      if (hasGSAP) {
        window.gsap.fromTo(
          copyNodes,
          { autoAlpha: 0, y: 22 },
          { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out" }
        );
        window.gsap.fromTo(
          image,
          { autoAlpha: 0, scale: 1.08 },
          { autoAlpha: 1, scale: 1.02, duration: 0.85, ease: "power2.out" }
        );
      }
      return;
    }

    isTransitioning = true;
    const gsap = window.gsap;
    const tl = gsap.timeline({
      onComplete: () => {
        isTransitioning = false;
      }
    });

    // Fase 1: Konten lama keluar dengan halus
    tl.to(copyNodes, {
      autoAlpha: 0,
      x: -18 * direction,
      duration: 0.28,
      stagger: 0.03,
      ease: "power2.in"
    }, 0)
      .to(image, {
        autoAlpha: 0.2,
        scale: 1.08,
        x: -22 * direction,
        duration: 0.32,
        ease: "power2.in"
      }, 0)
      .to(caption, {
        autoAlpha: 0,
        y: 6,
        duration: 0.2
      }, 0)
      // Ganti konten di tengah transisi
      .add(() => {
        applySlideContent(slide);
      })
      // Fase 2: Konten baru masuk mulus & elastis lembut
      .fromTo(
        copyNodes,
        { autoAlpha: 0, x: 24 * direction },
        { autoAlpha: 1, x: 0, duration: 0.52, stagger: 0.055, ease: "power3.out" }
      )
      .fromTo(
        image,
        { autoAlpha: 0.25, scale: 1.1, x: 24 * direction },
        { autoAlpha: 1, scale: 1.02, x: 0, duration: 0.68, ease: "power3.out" },
        "<0.04"
      )
      .fromTo(
        caption,
        { autoAlpha: 0, y: 8 },
        { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" },
        "<0.12"
      );
  };

  const stop = () => {
    if (timer) window.clearInterval(timer);
    timer = null;
    if (progressTween) progressTween.pause();
  };

  const start = () => {
    stop();
    if (document.hidden) return;
    if (hasGSAP && progressFill) {
      progressTween = window.gsap.fromTo(
        progressFill,
        { scaleX: 0 },
        { scaleX: 1, duration: SLIDE_DURATION_SEC, ease: "none" }
      );
    }
    timer = window.setInterval(() => {
      paint(activeIndex + 1, 1, false);
      if (hasGSAP && progressFill) {
        progressTween = window.gsap.fromTo(
          progressFill,
          { scaleX: 0 },
          { scaleX: 1, duration: SLIDE_DURATION_SEC, ease: "none" }
        );
      }
    }, SLIDE_DURATION_SEC * 1000);
  };

  previous.addEventListener("click", () => {
    paint(activeIndex - 1, -1, false);
    start();
  });
  next.addEventListener("click", () => {
    paint(activeIndex + 1, 1, false);
    start();
  });
  dotButtons.forEach((dot) =>
    dot.addEventListener("click", () => {
      const targetIdx = Number(dot.dataset.showcaseDot);
      if (targetIdx === activeIndex) return;
      paint(targetIdx, targetIdx > activeIndex ? 1 : -1, false);
      start();
    })
  );

  // Dukungan swipe halus di mobile/tablet
  let touchStartX = 0;
  root.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  root.addEventListener("touchend", (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 45) {
      paint(activeIndex + (diff < 0 ? 1 : -1), diff < 0 ? 1 : -1, false);
      start();
    }
  }, { passive: true });

  root.addEventListener("pointerenter", stop);
  root.addEventListener("pointerleave", start);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

  paint(0, 1, true);
  start();
}

function initRunningMenuMarquee() {
  const track = document.getElementById("rh-menu-marquee-track");
  if (!track || typeof PRODUCTS === "undefined") return;

  const highlightIds = [
    "sweet-signature-strawberry",
    "sweet-whole-small",
    "sweet-whole-medium",
    "sweet-whole-large",
    "sweet-whole-xxl",
    "sweet-two-tier-tirb",
    "sweet-two-tier-tioc",
    "sweet-roll-cake",
    "sweet-mini-cake-7cm",
    "sweet-gift-set-9",
    "savory-dimsum-love",
    "savory-salted-egg"
  ];

  const items = highlightIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);

  const doubled = [...items, ...items];

  track.innerHTML = doubled
    .map((p) => {
      const hasGallery = Array.isArray(p.gallery) && p.gallery.length > 0;
      const actionAttr = hasGallery
        ? `onclick="openPreferenceGallery('${p.id}')"`
        : `onclick="window.location.href='${p.collection === "sweet" ? "sweet-cakes.html" : "savory-cakes.html"}'"`;
      const subTag = hasGallery ? `📷 ${p.gallery.length} Foto • ${formatRupiah(p.price)}` : `${p.size} • ${formatRupiah(p.price)}`;

      return `
        <button type="button" class="marquee-pill-card" ${actionAttr} title="Klik untuk melihat ${p.name}">
          <img src="${p.image}" alt="${p.name}" loading="lazy" />
          <span>
            <span class="marquee-pill-title">${p.name}</span>
            <span class="marquee-pill-meta">${subTag}</span>
          </span>
        </button>
      `;
    })
    .join("");
}

/* =========================================================================
   2. WORD-BY-WORD TITLE REVEAL (JUDUL MUNCUL PER KATA SAAT DI-SCROLL)
   ========================================================================= */
function splitElementIntoWords(el) {
  if (!el || el.dataset.wordsSplitted === "true") return el.querySelectorAll(".rh-word");
  const rawText = el.textContent.trim();
  if (!rawText) return [];

  el.setAttribute("aria-label", rawText);
  const words = rawText.split(/\s+/);
  el.innerHTML = words
    .map(
      (word) =>
        `<span class="rh-word-wrap" aria-hidden="true"><span class="rh-word">${word}</span></span>`
    )
    .join(" ");
  el.dataset.wordsSplitted = "true";
  return el.querySelectorAll(".rh-word");
}

function initWordByWordReveal() {
  if (!hasGSAP) return;
  const gsap = window.gsap;

  const targets = document.querySelectorAll("[data-word-reveal], .section-title, .hero-title");
  targets.forEach((heading) => {
    // Hindari memecah judul di dalam modal tersembunyi
    if (heading.closest(".rh-modal") || heading.closest(".pref-modal")) return;
    const wordEls = splitElementIntoWords(heading);
    if (!wordEls.length) return;

    gsap.fromTo(
      wordEls,
      {
        yPercent: 115,
        autoAlpha: 0,
        rotateZ: 1.6
      },
      {
        yPercent: 0,
        autoAlpha: 1,
        rotateZ: 0,
        duration: 0.72,
        stagger: 0.055,
        ease: "power3.out",
        scrollTrigger: {
          trigger: heading,
          start: "top 88%",
          once: true
        }
      }
    );
  });
}

/* =========================================================================
   3. PARALLAX SCROLLING (AMBIENT ORBS, HERO IMAGE & GAMBAR KATALOG)
   ========================================================================= */
function initCardImageParallax(scope = document) {
  if (!hasGSAP) return;
  const gsap = window.gsap;

  scope.querySelectorAll(".product-img-wrap img").forEach((img) => {
    if (img.dataset.parallaxBound === "true") return;
    img.dataset.parallaxBound = "true";

    gsap.fromTo(
      img,
      { scale: 1.1, yPercent: -5 },
      {
        scale: 1.1,
        yPercent: 5,
        ease: "none",
        scrollTrigger: {
          trigger: img.closest(".product-card") || img,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6
        }
      }
    );
  });
}

function initParallaxEffects() {
  if (!hasGSAP) return;
  const gsap = window.gsap;

  // Parallax ambient orbs
  document.querySelectorAll("[data-parallax-speed]").forEach((orb) => {
    const speed = parseFloat(orb.dataset.parallaxSpeed || "0.15");
    gsap.to(orb, {
      y: () => speed * 420,
      ease: "none",
      scrollTrigger: {
        trigger: "body",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.1
      }
    });
  });

  // Parallax pada frame foto Hero Slider
  const heroMedia = document.querySelector("[data-parallax-media]");
  if (heroMedia) {
    gsap.fromTo(
      heroMedia,
      { y: 0 },
      {
        y: -24,
        ease: "none",
        scrollTrigger: {
          trigger: ".home-hero-slider-section",
          start: "top top",
          end: "bottom top",
          scrub: 0.8
        }
      }
    );
  }

  initCardImageParallax(document);
}

/* =========================================================================
   4. STACKING CARDS (KARTU BERTUMPUK HALUS SAAT DI-SCROLL)
   ========================================================================= */
function initStackingCards() {
  if (!hasGSAP) return;
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  const cards = Array.from(document.querySelectorAll(".stack-card"));
  if (!cards.length) return;

  cards.forEach((card, index) => {
    // Animasi masuk lembut saat kartu pertama kali muncul
    gsap.fromTo(
      card,
      { autoAlpha: 0, y: 40 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: {
          trigger: card,
          start: "top 90%",
          once: true
        }
      }
    );

    // Efek menumpuk (scale down & sedikit meredup) saat kartu berikutnya naik menutupi
    const nextCard = cards[index + 1];
    if (nextCard) {
      gsap.to(card, {
        scale: 0.94 - (cards.length - 1 - index) * 0.01,
        y: -8,
        filter: "brightness(0.96)",
        ease: "none",
        scrollTrigger: {
          trigger: nextCard,
          start: "top 84%",
          end: "top 22%",
          scrub: true
        }
      });
    }
  });
}

/* =========================================================================
   5. MOTION MICRO-INTERACTIONS (TOMBOL MAGNETIK LEMBUT)
   ========================================================================= */
function initMotionInteractions() {
  if (!hasGSAP) return;
  const gsap = window.gsap;

  document.querySelectorAll(".magnetic-btn").forEach((btn) => {
    if (btn.dataset.magneticBound === "true") return;
    btn.dataset.magneticBound = "true";

    btn.addEventListener("pointermove", (e) => {
      const rect = btn.getBoundingClientRect();
      const relX = e.clientX - rect.left - rect.width / 2;
      const relY = e.clientY - rect.top - rect.height / 2;
      gsap.to(btn, {
        x: relX * 0.16,
        y: relY * 0.22,
        duration: 0.28,
        ease: "power2.out"
      });
    });

    btn.addEventListener("pointerleave", () => {
      gsap.to(btn, {
        x: 0,
        y: 0,
        duration: 0.45,
        ease: "elastic.out(1, 0.5)"
      });
    });
  });
}

/* =========================================================================
   WELCOME POPUP MODAL
   ========================================================================= */
function initWelcomePopup() {
  const modal = document.getElementById("rh-welcome-modal");
  if (!modal) return;
  const panel = modal.querySelector(".rh-modal-panel");
  const closeControls = modal.querySelectorAll("[data-modal-close]");
  const firstAction = modal.querySelector(".rh-modal-actions a, .rh-modal-actions button");
  if (!panel) return;

  let alreadyShown = false;
  try {
    alreadyShown = sessionStorage.getItem("rh_welcome_seen") === "1";
  } catch (error) {
    // Abaikan jika file dibuka langsung
  }
  if (alreadyShown) return;

  let opened = false;
  const close = () => {
    if (!opened) return;
    opened = false;
    modal.hidden = true;
    document.body.classList.remove("rh-modal-open");
  };
  const open = () => {
    if (opened) return;
    opened = true;
    modal.hidden = false;
    document.body.classList.add("rh-modal-open");
    try {
      sessionStorage.setItem("rh_welcome_seen", "1");
    } catch (error) {
      // Abaikan
    }
    window.setTimeout(() => (firstAction || panel).focus(), 40);
  };

  closeControls.forEach((control) => control.addEventListener("click", close));
  modal.querySelectorAll(".rh-modal-actions a, .rh-modal-actions button").forEach((action) => action.addEventListener("click", close));
  document.addEventListener("keydown", (event) => {
    if (opened && event.key === "Escape") close();
  });

  window.setTimeout(open, 9000);
}

/* =========================================================================
   SCROLL REVEAL & KATALOG PRODUK BAWAH (GSAP SCROLLTRIGGER BATCH + FALLBACK)
   ========================================================================= */
let revealObserver = null;

function observeRevealElements(root = document) {
  const targets = Array.from(root.querySelectorAll(".motion-card:not(.revealed), .scroll-reveal:not(.revealed)"));
  if (!targets.length) return;

  if (hasGSAP) {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    targets.forEach((el) => el.classList.add("revealed"));
    gsap.set(targets, { autoAlpha: 0, y: 42, scale: 0.96 });

    ScrollTrigger.batch(targets, {
      start: "top 89%",
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.72,
          stagger: 0.09,
          ease: "power3.out",
          overwrite: true,
          clearProps: "transform"
        });
      }
    });

    initMotionInteractions();
    return;
  }

  // Fallback jika browser memblokir CDN GSAP atau di halaman non-GSAP
  targets.forEach((el, idx) => {
    el.style.transitionDelay = `${Math.min((idx % 4) * 70, 210)}ms`;
    if (revealObserver) {
      revealObserver.observe(el);
    } else {
      el.classList.add("revealed");
    }
  });
}

function initAnimations() {
  if (!hasGSAP && "IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );
  }
  observeRevealElements(document);

  if (hasGSAP) {
    initWordByWordReveal();
    initParallaxEffects();
    initStackingCards();
    initMotionInteractions();
    window.ScrollTrigger.refresh();
  }
}

/* =========================================================================
   INISIALISASI TIAP HALAMAN
   ========================================================================= */
function initPageGridsAndForms() {
  // 1. Home Featured Grid
  if (document.getElementById("home-featured-grid")) {
    const featuredIds = [
      "sweet-signature-strawberry",
      "sweet-whole-medium",
      "sweet-two-tier-tirb",
      "sweet-roll-cake",
      "sweet-gift-set-9",
      "savory-dimsum-love"
    ];
    renderProductsGrid("home-featured-grid", (p) => featuredIds.includes(p.id));
  }

  // 2. Sweet Cakes Page
  if (document.getElementById("sweet-cakes-grid")) {
    renderProductsGrid("sweet-cakes-grid", (p) => p.collection === "sweet");
  }

  // 3. Savory Cakes Page
  if (document.getElementById("savory-cakes-grid")) {
    renderProductsGrid("savory-cakes-grid", (p) => p.collection === "savory");
  }

  // 4. All Collection Page + Filter Buttons
  if (document.getElementById("all-collection-grid")) {
    renderProductsGrid("all-collection-grid");

    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach((b) => {
          b.classList.remove("btn-primary");
          b.classList.add("btn-secondary");
        });
        btn.classList.remove("btn-secondary");
        btn.classList.add("btn-primary");

        const type = btn.dataset.filter;
        if (type === "sweet") {
          renderProductsGrid("all-collection-grid", (p) => p.collection === "sweet");
        } else if (type === "savory") {
          renderProductsGrid("all-collection-grid", (p) => p.collection === "savory");
        } else if (type === "gift-mini") {
          renderProductsGrid("all-collection-grid", (p) => p.isMiniCake || p.isGiftSet);
        } else if (type === "addon") {
          renderProductsGrid("all-collection-grid", (p) => p.id.startsWith("sweet-addon-"));
        } else {
          renderProductsGrid("all-collection-grid");
        }
      });
    });
  }

  // 5. Contact Consultation Page Form
  const contactForm = document.getElementById("contact-consult-form");
  const directWaBtn = document.getElementById("direct-wa-consult-btn");
  if (contactForm || directWaBtn) {
    const composeConsultMessage = () => {
      const name = document.getElementById("contact-name")?.value.trim() || "";
      const topic = document.getElementById("contact-topic")?.value || "";
      const eventDate = document.getElementById("contact-event-date")?.value || "";
      const message = document.getElementById("contact-message")?.value.trim() || "";

      if (!name && !message && !eventDate) {
        return topic
          ? `Hai tim ${ROMANCE_WA_CONFIG.storeName} 🌸 Aku ingin *konsultasi desain custom* soal *${topic}* sebelum checkout di website (PO minimal H-${ROMANCE_WA_CONFIG.minimalHariPO}). Boleh minta sarannya ya kak? ✨`
          : `Hai tim ${ROMANCE_WA_CONFIG.storeName} 🌸 Aku ingin *konsultasi desain custom* sebelum memilih & checkout kue di website. Cerita momen spesialku mulai dari sini ya ✨`;
      }

      return `Halo tim ${ROMANCE_WA_CONFIG.storeName} 🌸 Aku${name ? ` *${name}*` : ""} ingin *konsultasi desain custom* sebelum checkout di website:
• Kategori/Topik: *${topic}*${eventDate ? `\n• Rencana Tanggal Acara (Min. H-${ROMANCE_WA_CONFIG.minimalHariPO}): *${formatDateReadableIndo(eventDate)}*` : ""}${message ? `\n• Detail Konsep/Referensi: "${message}"` : ""}

Mohon arahan desain, estimasi harga, & slot PO-nya ya kak! ✨`;
    };

    if (contactForm) {
      contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        window.open(getWhatsAppUrl(composeConsultMessage()), "_blank", "noopener,noreferrer");
      });
    }

    if (directWaBtn) {
      directWaBtn.addEventListener("click", () => {
        window.open(getWhatsAppUrl(composeConsultMessage()), "_blank", "noopener,noreferrer");
      });
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartBadges();
  initPoAnnouncement();
  initMobileNav();
  initScrollEffects();
  initHomeShowcase();
  initRunningMenuMarquee();
  initWelcomePopup();
  initPageGridsAndForms();
  initCartCheckoutPage();
  initAnimations();
});