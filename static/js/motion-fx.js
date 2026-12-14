import {
  animate,
  inView,
  scroll,
  stagger,
} from "https://cdn.jsdelivr.net/npm/motion@latest/+esm";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let isFlipping = false;

/* Top neon-volt scroll progress bar */
function initScrollBar() {
  if (reduceMotion) return;
  const bar = document.createElement("div");
  Object.assign(bar.style, {
    position: "fixed",
    top: "0",
    left: "0",
    right: "0",
    height: "3px",
    background: "var(--volt, #d4ff00)",
    transformOrigin: "left",
    transform: "scaleX(0)",
    zIndex: "999",
    pointerEvents: "none",
  });
  document.body.appendChild(bar);
  scroll(animate(bar, { scaleX: [0, 1] }, { ease: "linear" }));
}

/* Home page hero cascade */
function initHeroEntrance() {
  if (reduceMotion) return;
  const heroItems = document.querySelectorAll(
    ".hero .eyebrow, .hero h1, .hero p, .hero-cta, .hero-metrics"
  );
  if (heroItems.length) {
    animate(
      heroItems,
      { opacity: [0, 1], y: [20, 0] },
      { delay: stagger(0.07), duration: 0.5, ease: [0.22, 1, 0.36, 1] }
    );
  }

  const visualCard = document.querySelector(".hero-visual-card");
  if (visualCard) {
    animate(
      visualCard,
      { opacity: [0, 1], y: [24, 0], scale: [0.97, 1] },
      { delay: 0.18, type: "spring", stiffness: 220, damping: 22 }
    );
  }
}

/* Stagger product cards whenever MongoDB renders them */
function animateProductCards(container) {
  if (reduceMotion || !container) return;
  const cards = Array.from(container.querySelectorAll(".product-card"));
  if (!cards.length) return;

  animate(
    cards,
    { opacity: [0, 1], y: [22, 0] },
    { delay: stagger(0.06), duration: 0.45, ease: [0.22, 1, 0.36, 1] }
  ).finished.then(() => {
    cards.forEach((c) => {
      c.style.transform = "";
    });
  });
}

function watchProductGrids() {
  document.querySelectorAll("#featured-grid, #shop-grid").forEach((grid) => {
    animateProductCards(grid);
    const observer = new MutationObserver(() => animateProductCards(grid));
    observer.observe(grid, { childList: true });
  });
}

/* Scroll-triggered reveals for sections and studio panels */
function initScrollReveals() {
  if (reduceMotion) return;
  const targets = document.querySelectorAll(
    ".section-head, .bulk-panel, .subscribe-box, .panel-card, .box"
  );
  if (!targets.length) return;

  inView(targets, (target) => {
    const el = target instanceof Element ? target : target.target;
    animate(
      el,
      { opacity: [0, 1], y: [18, 0] },
      { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
    ).finished.then(() => {
      el.style.transform = "";
    });
  });
}

/* Shared animation helpers called by app.js and studio.js */
window.MotionFX = {
  popCart() {
    if (reduceMotion) return;
    const badges = document.querySelectorAll("[data-cart-count]");
    if (!badges.length) return;
    badges.forEach((b) => {
      b.style.display = "inline-block";
    });
    animate(
      badges,
      { scale: [1.45, 1] },
      { type: "spring", stiffness: 420, damping: 14 }
    );
  },

  popJersey() {
    if (reduceMotion) return;
    const svg = document.querySelector("#jersey-svg-stage svg");
    if (!svg) return;
    animate(
      svg,
      { scale: [0.94, 1] },
      { type: "spring", stiffness: 380, damping: 16 }
    );
  },

  async flipJersey(onMidpoint) {
    const svg = document.querySelector("#jersey-svg-stage svg");
    if (reduceMotion || !svg || isFlipping) {
      onMidpoint();
      return;
    }

    isFlipping = true;
    try {
      await animate(
        svg,
        { rotateY: [0, 90], opacity: [1, 0.25] },
        { duration: 0.14, ease: "easeIn" }
      ).finished;

      onMidpoint();

      const nextSvg = document.querySelector("#jersey-svg-stage svg");
      if (nextSvg) {
        await animate(
          nextSvg,
          { rotateY: [-90, 0], opacity: [0.25, 1] },
          { type: "spring", stiffness: 260, damping: 18 }
        ).finished;
      }
    } finally {
      isFlipping = false;
    }
  },

  animatePrice(el, fromVal, toVal) {
    if (!el) return;
    if (reduceMotion || fromVal === toVal) {
      el.textContent = "₹" + Number(toVal || 0).toLocaleString("en-IN");
      return;
    }
    animate(fromVal, toVal, {
      duration: 0.38,
      ease: "easeOut",
      onUpdate: (latest) => {
        el.textContent = "₹" + Math.round(latest).toLocaleString("en-IN");
      },
    });
  },
};

initScrollBar();
initHeroEntrance();
watchProductGrids();
/* === Step 1: Auto-Morphing Laser-Scan Hero Jersey === */
const HERO_KITS = [
  {
    code: "KIT-01",
    team: "DESPU SPIKERS",
    number: "07",
    pattern: "chevron",
    label: "CHEVRON // VOLT",
    primary: "#14213d",
    secondary: "#d4ff00",
    text: "#ffffff",
  },
  {
    code: "KIT-02",
    team: "COURT ELITE",
    number: "10",
    pattern: "diagonal",
    label: "DIAGONAL // BLAZE",
    primary: "#121518",
    secondary: "#ff4d00",
    text: "#ffffff",
  },
  {
    code: "KIT-03",
    team: "METRO PRO",
    number: "01",
    pattern: "stripes",
    label: "STRIPES // CRIMSON",
    primary: "#7f1d1d",
    secondary: "#facc15",
    text: "#ffffff",
  },
  {
    code: "KIT-04",
    team: "APEX SQUAD",
    number: "14",
    pattern: "split",
    label: "SPLIT // CYAN",
    primary: "#0f172a",
    secondary: "#00e5ff",
    text: "#ffffff",
  },
];

function buildHeroJerseySVG(kit) {
  const path =
    "M82 34 L104 34 Q130 56 156 34 L178 34 L228 84 L204 118 L186 102 L186 232 H74 L74 102 L56 118 L32 84 Z";

  const patterns = {
    chevron: `
      <polygon points="40,126 130,158 220,126 220,144 130,176 40,144" fill="${kit.secondary}" />
      <polygon points="40,152 130,184 220,152 220,160 130,192 40,160" fill="${kit.secondary}" opacity="0.65" />`,
    diagonal: `<polygon points="50,30 98,30 220,235 172,235" fill="${kit.secondary}" opacity="0.9" />`,
    stripes: `
      <rect x="86" y="20" width="16" height="220" fill="${kit.secondary}" opacity="0.85" />
      <rect x="122" y="20" width="16" height="220" fill="${kit.secondary}" opacity="0.85" />
      <rect x="158" y="20" width="16" height="220" fill="${kit.secondary}" opacity="0.85" />`,
    split: `<rect x="130" y="20" width="120" height="220" fill="${kit.secondary}" opacity="0.9" />`,
  };

  return `
    <svg viewBox="0 0 260 256" width="235" height="232" role="img" aria-label="${kit.team} Jersey Preview">
      <defs>
        <clipPath id="hero-jersey-clip">
          <path d="${path}" />
        </clipPath>
      </defs>
      <path d="${path}" fill="${kit.primary}" />
      <g clip-path="url(#hero-jersey-clip)">
        ${patterns[kit.pattern] || ""}
        <rect x="72" y="224" width="116" height="8" fill="${kit.secondary}" opacity="0.85" />
      </g>
      <polyline points="104,34 130,68 156,34" fill="none" stroke="${kit.secondary}" stroke-width="6" stroke-linejoin="round" />
      <path d="${path}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2.5" stroke-linejoin="round" />
      <text x="130" y="96" text-anchor="middle" fill="${kit.text}" font-family="Barlow Condensed, sans-serif" font-weight="800" font-size="16" letter-spacing="1.5">${kit.team}</text>
      <text x="130" y="148" text-anchor="middle" fill="${kit.text}" font-family="Barlow Condensed, sans-serif" font-weight="800" font-size="52">${kit.number}</text>
      <text x="130" y="216" text-anchor="middle" fill="${kit.text}" opacity="0.78" font-family="JetBrains Mono, monospace" font-size="7" letter-spacing="1">PRO DRY-FIT</text>
    </svg>`;
}

function initHeroLaserJersey() {
  const stage = document.querySelector(".hero-svg-stage");
  const card = document.querySelector(".hero-visual-card");
  if (!stage || !card) return;

  let kitIndex = 0;
  let scanning = false;

  stage.innerHTML = `
    <div class="hero-spotlight"></div>
    <div class="laser-beam"></div>
    <div class="hero-jersey-wrap">${buildHeroJerseySVG(HERO_KITS[0])}</div>
    <div class="hero-kit-hud">
      <span class="hud-active">${HERO_KITS[0].code} // ${HERO_KITS[0].label}</span>
      <span>CLICK TO SCAN</span>
    </div>
  `;

  const beam = stage.querySelector(".laser-beam");
  const wrap = stage.querySelector(".hero-jersey-wrap");
  const hudLabel = stage.querySelector(".hud-active");

  function triggerScan() {
    if (scanning) return;
    scanning = true;

    beam.classList.remove("scanning");
    void beam.offsetWidth;
    beam.classList.add("scanning");

    // Swap jersey right as the laser passes the center
    setTimeout(() => {
      kitIndex = (kitIndex + 1) % HERO_KITS.length;
      const next = HERO_KITS[kitIndex];
      wrap.innerHTML = buildHeroJerseySVG(next);
      hudLabel.textContent = `${next.code} // ${next.label}`;
    }, 300);

    setTimeout(() => {
      scanning = false;
    }, 700);
  }

  // Click to scan immediately
  stage.addEventListener("click", triggerScan);

  // Auto-scan every 3.5 seconds (pauses when tab is hidden)
  if (!reduceMotion) {
    setInterval(() => {
      if (!document.hidden) triggerScan();
    }, 3500);
  }

  // 3D mouse tilt + neon spotlight follow
  if (!reduceMotion) {
    card.addEventListener("mousemove", (e) => {
      const rect = stage.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rx = ((y / rect.height) - 0.5) * -18;
      const ry = ((x / rect.width) - 0.5) * 18;

      stage.style.setProperty("--mx", `${x}px`);
      stage.style.setProperty("--my", `${y}px`);
      wrap.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) scale(1.04)`;
    });

    card.addEventListener("mouseleave", () => {
      wrap.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
    });
  }
}
initHeroLaserJersey();
/* === Step 2: Interactive Neon-Spotlight Hero Grid === */
function initHeroTacticalGrid() {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  const bg = document.createElement("div");
  bg.className = "hero-tactical-bg";
  bg.innerHTML = `
    <div class="hero-grid-base"></div>
    <div class="hero-cursor-aura"></div>
    <div class="hero-grid-glow"></div>
  `;
  hero.prepend(bg);

  if (reduceMotion) return;

  let rafId = null;

  hero.addEventListener("mousemove", (e) => {
    const rect = hero.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      bg.style.setProperty("--hx", `${x}px`);
      bg.style.setProperty("--hy", `${y}px`);
      bg.classList.add("is-active");
    });
  });

  hero.addEventListener("mouseleave", () => {
    bg.classList.remove("is-active");
  });
}

initHeroTacticalGrid();
/* === Step 3: Scroll-Reactive Kinetic Volt Ribbon === */
function initKineticRibbon() {
  const hero = document.querySelector(".hero");
  if (!hero || document.querySelector(".kinetic-ribbon")) return;

  const items = [
    { tag: "LIVE", text: "CUSTOM SQUAD KITS" },
    { tag: "155 GSM", text: "PRO DRY-FIT SUBLIMATION" },
    { tag: "15% OFF", text: "12+ BULK TEAM PRICING" },
    { tag: "0 DUPES", text: "ROSTER NUMBER GUARD" },
    { tag: "CSV", text: "1-CLICK VENDOR PRINT SHEET" },
    { tag: "STUDIO", text: "REAL-TIME FRONT & BACK VIEW" },
  ];

  const groupMarkup = items
    .concat(items)
    .map(
      (item) => `
        <span class="kinetic-item">
          <span class="kinetic-pill">${item.tag}</span>
          <span>${item.text}</span>
          <span class="kinetic-sep">//</span>
        </span>`
    )
    .join("");

  const ribbon = document.createElement("div");
  ribbon.className = "kinetic-ribbon";
  ribbon.setAttribute("aria-label", "COURT/KIT Highlights");
  ribbon.innerHTML = `
    <div class="kinetic-track">
      <div class="kinetic-group">${groupMarkup}</div>
      <div class="kinetic-group" aria-hidden="true">${groupMarkup}</div>
    </div>
  `;

  hero.insertAdjacentElement("afterend", ribbon);

  if (reduceMotion) return;

  const track = ribbon.querySelector(".kinetic-track");
  const firstGroup = ribbon.querySelector(".kinetic-group");

  let x = 0;
  let lastScrollY = window.scrollY;
  let scrollBoost = 0;
  let isHovered = false;
  let hoverFactor = 1;
  let lastTime = performance.now();
  const baseSpeed = 68; // pixels per second

  ribbon.addEventListener("mouseenter", () => {
    isHovered = true;
  });

  ribbon.addEventListener("mouseleave", () => {
    isHovered = false;
  });

  window.addEventListener(
    "scroll",
    () => {
      const currentY = window.scrollY;
      const dy = currentY - lastScrollY;
      lastScrollY = currentY;
      scrollBoost = Math.max(-750, Math.min(750, scrollBoost + dy * 7));
    },
    { passive: true }
  );

  function tick(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    // Smoothly decay scroll boost back to steady drift
    scrollBoost *= Math.pow(0.9, dt * 60);
    if (Math.abs(scrollBoost) < 0.5) scrollBoost = 0;

    // Smooth slowdown on hover
    const targetHover = isHovered ? 0.18 : 1;
    hoverFactor += (targetHover - hoverFactor) * Math.min(1, dt * 10);

    const loopWidth = firstGroup.offsetWidth;
    if (loopWidth > 0) {
      x += (baseSpeed + scrollBoost) * hoverFactor * dt;
      x = ((x % loopWidth) + loopWidth) % loopWidth;
      track.style.transform = `translate3d(${-x}px, 0, 0)`;
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

initKineticRibbon();
/* === Step 4: 3D Spotlight Product Cards & Fly-to-Bag === */
function initSpotlightCards() {
  if (reduceMotion) return;

  let activeCard = null;

  function clearActiveCard() {
    if (!activeCard) return;
    activeCard.classList.remove("is-tilting");
    activeCard.style.transform = "";
    activeCard = null;
  }

  document.addEventListener("mousemove", (e) => {
    const card = e.target.closest(".product-card");
    if (activeCard && activeCard !== card) {
      clearActiveCard();
    }
    if (!card) return;

    activeCard = card;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rx = (y / rect.height - 0.5) * -12;
    const ry = (x / rect.width - 0.5) * 12;

    card.style.setProperty("--cx", `${x}px`);
    card.style.setProperty("--cy", `${y}px`);
    card.classList.add("is-tilting");
    card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-6px)`;
  });

  document.addEventListener("mouseleave", clearActiveCard);
  window.addEventListener("scroll", clearActiveCard, { passive: true });
}

function initFlyToBag() {
  if (reduceMotion) return;

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".product-card button");
    if (!btn) return;

    const isAddBtn =
      btn.hasAttribute("data-add-cart") ||
      btn.hasAttribute("data-add") ||
      /add|bag|cart/i.test(btn.textContent || "");
    if (!isAddBtn) return;

    const card = btn.closest(".product-card");
    const media = card?.querySelector(".product-photo, .product-media svg");
    const bagBtn =
      document.querySelector(".nav-actions .icon-btn") ||
      document.querySelector("[data-cart-count]")?.closest("button") ||
      document.querySelector("[data-cart-count]");

    if (!media || !bagBtn) return;

    const startRect = media.getBoundingClientRect();
    const endRect = bagBtn.getBoundingClientRect();

    // Create a crisp flying thumbnail
    const size = Math.min(110, Math.max(76, startRect.width * 0.55));
    const ghost = document.createElement("div");
    ghost.className = "fly-ghost";
    ghost.style.width = `${size}px`;
    ghost.style.height = `${size}px`;
    ghost.appendChild(media.cloneNode(true));
    document.body.appendChild(ghost);

    const startX = startRect.left + startRect.width / 2;
    const startY = startRect.top + startRect.height / 2;
    const endX = endRect.left + endRect.width / 2;
    const endY = endRect.top + endRect.height / 2;

    // Arc control point lifted upward so the flight curves cleanly
    const ctrlX = (startX + endX) / 2;
    const ctrlY = Math.min(startY, endY) - Math.min(180, Math.max(95, Math.abs(endX - startX) * 0.25));

    const duration = 620;
    const startTime = performance.now();

    function step(now) {
      const raw = Math.min(1, (now - startTime) / duration);
      // Cubic ease-in-out
      const t = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;

      const inv = 1 - t;
      const x = inv * inv * startX + 2 * inv * t * ctrlX + t * t * endX;
      const y = inv * inv * startY + 2 * inv * t * ctrlY + t * t * endY;
      const scale = 1 - t * 0.74;
      const rot = t * 18;
      const opacity = raw > 0.82 ? Math.max(0, 1 - (raw - 0.82) / 0.18) : 1;

      ghost.style.transform = `translate3d(${x - size / 2}px, ${y - size / 2}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
      ghost.style.opacity = opacity.toFixed(2);

      if (raw < 1) {
        requestAnimationFrame(step);
      } else {
        ghost.remove();
        bagBtn.classList.remove("bag-impact");
        void bagBtn.offsetWidth;
        bagBtn.classList.add("bag-impact");
        window.MotionFX?.popCart();
      }
    }

    requestAnimationFrame(step);
  });
}

initSpotlightCards();
initFlyToBag();
/* === Bonus A: Homepage 0.8s Drop Curtain Intro === */
function initDropCurtain() {
  if (reduceMotion || !document.querySelector(".hero")) return;

  // Optional: uncomment the next 2 lines later if you only want this once per browser tab session
  // if (sessionStorage.getItem("ck_intro_seen")) return;
  // sessionStorage.setItem("ck_intro_seen", "1");

  const curtain = document.createElement("div");
  curtain.className = "drop-curtain";
  curtain.innerHTML = `
    <div class="curtain-panel curtain-top"></div>
    <div class="curtain-panel curtain-bottom"></div>
    <div class="curtain-slash"></div>
    <div class="curtain-brand">COURT <span>/</span> KIT</div>
  `;
  document.body.appendChild(curtain);

  setTimeout(() => {
    curtain.classList.add("is-open");
  }, 1550);

  setTimeout(() => {
    curtain.remove();
  }, 2020);
}

/* === Bonus B: Jersey Studio Laser Scan Sweep === */
function attachStudioLaserScan() {
  if (!window.MotionFX) return;

  window.MotionFX.scanStudioJersey = function (tagText = "SPEC SYNCED") {
    if (reduceMotion) return;
    const stage = document.getElementById("jersey-svg-stage");
    if (!stage) return;

    stage.querySelectorAll(".studio-laser-beam, .studio-scan-tag").forEach((el) => el.remove());

    const beam = document.createElement("div");
    beam.className = "studio-laser-beam";

    const tag = document.createElement("div");
    tag.className = "studio-scan-tag";
    tag.textContent = tagText;

    stage.classList.add("is-scanning");
    stage.appendChild(beam);
    stage.appendChild(tag);

    setTimeout(() => {
      beam.remove();
      stage.classList.remove("is-scanning");
    }, 580);

    setTimeout(() => {
      tag.remove();
    }, 860);
  };

  // Wire laser scan into existing popJersey() calls automatically
  const basePopJersey = window.MotionFX.popJersey;
  window.MotionFX.popJersey = function () {
    basePopJersey();
    window.MotionFX.scanStudioJersey("SPEC SYNCED");
  };
}

initDropCurtain();
attachStudioLaserScan();
initScrollReveals();