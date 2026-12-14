const CART_KEY = "courtkit_cart_v1";

const CartStore = {
  get() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  },

  save(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    renderCartUI();
  },

  add(item) {
    const items = this.get();
    const key = item.custom_kit_id
      ? `kit:${item.custom_kit_id}`
      : `${item.product_id}::${item.variant}`;

    const existing = items.find((i) => i.key === key);
    if (existing && !item.custom_kit_id) {
      existing.quantity = Math.min(30, existing.quantity + (item.quantity || 1));
    } else if (!existing) {
      items.push({ ...item, key, quantity: item.quantity || 1 });
    }
    this.save(items);
    showToast(`ADDED: ${item.name}`);
  },

  updateQty(key, delta) {
    const items = this.get()
      .map((item) => {
        if (item.key !== key) return item;
        if (item.custom_kit_id) return item; // custom roster count is fixed by saved kit
        return { ...item, quantity: item.quantity + delta };
      })
      .filter((item) => item.quantity > 0);
    this.save(items);
  },

  remove(key) {
    const items = this.get().filter((i) => i.key !== key);
    this.save(items);
  },

  clear() {
    this.save([]);
  },
};

function formatINR(amount) {
  return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

function showToast(message) {
  let toast = document.getElementById("ck-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "ck-toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

/* Product image paths (change .jpg to .png or .webp if your files use those extensions) */
const PRODUCT_IMAGES = {
  "jersey-libero": "/static/images/jersey-libero.jpg",
  "jersey-vb": "/static/images/jersey-vb.jpg",
  "jersey-fb": "/static/images/jersey-fb.jpg",
  "jersey-bb": "/static/images/jersey-bb.jpg",
  "shorts": "/static/images/shorts.jpg",
  "kneepads": "/static/images/kneepads.jpg",
};

/* Vector SVG fallback if an image isn't added yet */
function renderFallbackSVG(theme) {
  const palette = {
    "jersey-vb": { base: "#14213d", accent: "#d4ff00", text: "#ffffff", num: "07" },
    "jersey-libero": { base: "#ff4d1c", accent: "#0e1012", text: "#ffffff", num: "01" },
    "jersey-fb": { base: "#18181b", accent: "#eab308", text: "#ffffff", num: "10" },
    "jersey-bb": { base: "#1e3a8a", accent: "#ff4d1c", text: "#ffffff", num: "23" },
  };

  if (theme === "shorts") {
    return `
      <svg viewBox="0 0 180 160" width="150" height="140" aria-hidden="true">
        <path d="M40 24 H140 L152 136 H98 L90 78 L82 136 H28 Z" fill="#181b20" stroke="#0e1012" stroke-width="3"/>
        <rect x="40" y="24" width="100" height="14" fill="#2c3137"/>
        <path d="M35 60 L29 124 M145 60 L151 124" stroke="#d4ff00" stroke-width="4"/>
      </svg>`;
  }

  if (theme === "kneepads") {
    return `
      <svg viewBox="0 0 180 160" width="150" height="140" aria-hidden="true">
        <rect x="34" y="26" width="44" height="108" rx="18" fill="#181b20" stroke="#0e1012" stroke-width="3"/>
        <rect x="102" y="26" width="44" height="108" rx="18" fill="#181b20" stroke="#0e1012" stroke-width="3"/>
        <ellipse cx="56" cy="80" rx="14" ry="26" fill="#2c3137" stroke="#ff4d1c" stroke-width="2.5"/>
        <ellipse cx="124" cy="80" rx="14" ry="26" fill="#2c3137" stroke="#ff4d1c" stroke-width="2.5"/>
      </svg>`;
  }

  const c = palette[theme] || palette["jersey-vb"];
  const isTank = theme === "jersey-bb";
  const bodyPath = isTank
    ? "M58 20 L74 20 Q90 42 106 20 L122 20 L132 58 L130 144 H50 L48 58 Z"
    : "M56 20 L74 20 Q90 36 106 20 L124 20 L156 50 L140 76 L128 66 L128 144 H52 L52 66 L40 76 L24 50 Z";

  return `
    <svg viewBox="0 0 180 160" width="160" height="150" aria-hidden="true">
      <path d="${bodyPath}" fill="${c.base}" stroke="#0e1012" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="52,78 90,94 128,78 128,90 90,106 52,90" fill="${c.accent}"/>
      <text x="90" y="66" text-anchor="middle" fill="${c.text}" font-family="Barlow Condensed, sans-serif" font-weight="800" font-size="30">${c.num}</text>
    </svg>`;
}

function handleProductImgError(imgEl, theme) {
  imgEl.outerHTML = renderFallbackSVG(theme);
}

function renderProductSVG(theme) {
  const imgSrc = PRODUCT_IMAGES[theme];
  if (imgSrc) {
    return `<img class="product-photo" src="${imgSrc}" alt="${theme}" loading="lazy" onerror="handleProductImgError(this, '${theme}')" />`;
  }
  return renderFallbackSVG(theme);
}

function openCartDrawer() {
  document.getElementById("cart-backdrop")?.classList.add("open");
  document.getElementById("cart-drawer")?.classList.add("open");
}

function closeCartDrawer() {
  document.getElementById("cart-backdrop")?.classList.remove("open");
  document.getElementById("cart-drawer")?.classList.remove("open");
}

function renderCartUI() {
  const items = CartStore.get();
  const totalCount = items.reduce((acc, i) => acc + i.quantity, 0);
  const subtotal = items.reduce(
    (acc, i) => acc + (i.custom_kit_id ? i.line_total : i.unit_price * i.quantity),
    0
  );

  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = totalCount;
  });

  const body = document.getElementById("cart-items-container");
  const subEl = document.getElementById("cart-subtotal");
  if (!body || !subEl) return;

  subEl.textContent = formatINR(subtotal);

  if (items.length === 0) {
    body.innerHTML = `
      <div style="text-align:center; padding: 2.5rem 1rem; color: var(--text-muted);">
        <p style="font-weight:600; margin-bottom:0.4rem;">Your kit bag is empty</p>
        <p style="font-size:0.85rem;">Add ready-to-play gear or build a custom squad kit.</p>
      </div>`;
    return;
  }

  body.innerHTML = items
    .map((item) => {
      const lineTotal = item.custom_kit_id
        ? item.line_total
        : item.unit_price * item.quantity;
      const qtyBlock = item.custom_kit_id
        ? `<span style="font-family:var(--font-mono); font-size:0.75rem;">ROSTER: ${item.quantity} KITS</span>`
        : `<div class="qty-controls">
             <button type="button" onclick="CartStore.updateQty('${item.key}', -1)">−</button>
             <span>${item.quantity}</span>
             <button type="button" onclick="CartStore.updateQty('${item.key}', 1)">+</button>
           </div>`;

      return `
        <div class="cart-item">
          <div>
            <div class="cart-item-title">${item.name}</div>
            <div class="cart-item-meta">${item.variant}</div>
            ${qtyBlock}
          </div>
          <div style="text-align:right; display:flex; flex-direction:column; justify-content:space-between;">
            <strong style="font-family:var(--font-mono);">${formatINR(lineTotal)}</strong>
            <button type="button" onclick="CartStore.remove('${item.key}')" style="background:none; border:none; color:var(--danger); cursor:pointer; font-size:0.75rem; font-family:var(--font-mono);">REMOVE</button>
          </div>
        </div>`;
    })
    .join("");
}

function initSharedChrome() {
  const menuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => mobileMenu.classList.toggle("open"));
  }

  document.getElementById("open-cart-btn")?.addEventListener("click", openCartDrawer);
  document.getElementById("close-cart-btn")?.addEventListener("click", closeCartDrawer);
  document.getElementById("cart-backdrop")?.addEventListener("click", closeCartDrawer);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCartDrawer();
  });

  renderCartUI();
}

document.addEventListener("DOMContentLoaded", initSharedChrome);