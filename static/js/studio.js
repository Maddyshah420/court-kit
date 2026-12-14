const FABRIC_PRICES = {
  standard_mesh: 699,
  pro_dryfit: 899,
  sublimated_elite: 1149,
};

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

const studioState = {
  view: "front", // "front" | "back"
  selectedIndex: 0,
  savedKit: null,
  kit: {
    team_name: "DESPU SPIKERS",
    sport: "volleyball",
    pattern: "chevron",
    sleeve_type: "half",
    collar_type: "v-neck",
    primary_color: "#14213d",
    secondary_color: "#d4ff00",
    text_color: "#ffffff",
    fabric_grade: "pro_dryfit",
    roster: [
      { player_name: "AARAV", jersey_number: 7, size: "M", role: "Captain" },
      { player_name: "ROHAN", jersey_number: 1, size: "L", role: "Libero" },
      { player_name: "SIDDHARTH", jersey_number: 10, size: "L", role: "Setter" },
      { player_name: "KABIR", jersey_number: 14, size: "XL", role: "Blocker" },
      { player_name: "PRANAV", jersey_number: 5, size: "M", role: "Spiker" },
      { player_name: "VEDANT", jersey_number: 12, size: "S", role: "Player" },
    ],
  },
};

let lastSquadTotal = null;

function escapeXml(str) {
  const map = {
    "&": "&" + "amp;",
    "<": "&" + "lt;",
    ">": "&" + "gt;",
    '"': "&" + "quot;",
  };
  return String(str || "").replace(/[&<>"]/g, (ch) => map[ch]);
}

function getDuplicateNumbers() {
  const counts = {};
  studioState.kit.roster.forEach((p) => {
    const n = Number(p.jersey_number);
    counts[n] = (counts[n] || 0) + 1;
  });
  return new Set(
    Object.keys(counts)
      .filter((k) => counts[k] > 1)
      .map(Number)
  );
}

function computePricing() {
  const k = studioState.kit;
  const count = k.roster.length;
  let base = FABRIC_PRICES[k.fabric_grade] || 899;
  if (k.sleeve_type === "full") base += 100;

  let discountRate = 0;
  if (count >= 12) discountRate = 0.15;
  else if (count >= 6) discountRate = 0.1;

  const effectiveUnit = Math.round(base * (1 - discountRate));
  const total = effectiveUnit * count;
  return { count, base, discountPct: Math.round(discountRate * 100), effectiveUnit, total };
}

function getJerseyPath(sleeveType) {
  if (sleeveType === "sleeveless") {
    return "M84 34 L104 34 Q130 56 156 34 L176 34 L190 92 L188 232 H72 L70 92 Z";
  }
  if (sleeveType === "full") {
    return "M82 34 L104 34 Q130 56 156 34 L178 34 L244 134 L220 150 L186 104 L186 232 H74 L74 104 L40 150 L16 134 Z";
  }
  return "M82 34 L104 34 Q130 56 156 34 L178 34 L228 84 L204 118 L186 102 L186 232 H74 L74 102 L56 118 L32 84 Z";
}

function getPatternSvg(pattern, secondary) {
  switch (pattern) {
    case "chevron":
      return `
        <polygon points="40,126 130,158 220,126 220,144 130,176 40,144" fill="${secondary}" />
        <polygon points="40,152 130,184 220,152 220,160 130,192 40,160" fill="${secondary}" opacity="0.65" />`;
    case "stripes":
      return `
        <rect x="86" y="20" width="16" height="220" fill="${secondary}" opacity="0.85" />
        <rect x="122" y="20" width="16" height="220" fill="${secondary}" opacity="0.85" />
        <rect x="158" y="20" width="16" height="220" fill="${secondary}" opacity="0.85" />`;
    case "split":
      return `<rect x="130" y="20" width="120" height="220" fill="${secondary}" opacity="0.9" />`;
    case "diagonal":
      return `<polygon points="50,30 98,30 220,235 172,235" fill="${secondary}" opacity="0.9" />`;
    default:
      return "";
  }
}

function getCollarSvg(collarType, secondary) {
  if (collarType === "round") {
    return `<path d="M104 34 Q130 62 156 34" fill="none" stroke="${secondary}" stroke-width="6" stroke-linecap="round"/>`;
  }
  if (collarType === "polo") {
    return `
      <polygon points="98,34 130,66 114,74 88,42" fill="${secondary}" />
      <polygon points="162,34 130,66 146,74 172,42" fill="${secondary}" />
      <line x1="130" y1="64" x2="130" y2="86" stroke="${secondary}" stroke-width="4" />`;
  }
  return `<polyline points="104,34 130,68 156,34" fill="none" stroke="${secondary}" stroke-width="6" stroke-linejoin="round"/>`;
}

function flipJerseyTo(nextView) {
  if (studioState.view === nextView) {
    renderJerseySVG();
    return;
  }

  const applyView = () => {
    studioState.view = nextView;
    document.getElementById("btn-view-front").classList.toggle("active", nextView === "front");
    document.getElementById("btn-view-back").classList.toggle("active", nextView === "back");
    renderJerseySVG();
  };

  if (window.MotionFX) {
    window.MotionFX.flipJersey(applyView);
  } else {
    applyView();
  }
}

function popJerseyStage() {
  window.MotionFX?.popJersey();
}

function renderJerseySVG() {
  const k = studioState.kit;
  const player =
    studioState.kit.roster[studioState.selectedIndex] ||
    studioState.kit.roster[0] || { player_name: "PLAYER", jersey_number: 7, size: "M" };

  const numText = String(player.jersey_number ?? 0).padStart(2, "0");
  const playerName = escapeXml((player.player_name || "PLAYER").toUpperCase());
  const teamName = escapeXml((k.team_name || "COURT/KIT").toUpperCase());
  const jerseyPath = getJerseyPath(k.sleeve_type);

  const fabricLabels = {
    standard_mesh: "STANDARD MESH",
    pro_dryfit: "PRO DRY-FIT",
    sublimated_elite: "SUBLIMATED ELITE",
  };
  const fabricText = fabricLabels[k.fabric_grade] || "PRO DRY-FIT";
  const roleText = escapeXml((player.role || "PLAYER").toUpperCase().slice(0, 10));

  const labelOverlay =
    studioState.view === "front"
      ? `
        <text x="130" y="96" text-anchor="middle" fill="${k.text_color}" font-family="Barlow Condensed, sans-serif" font-weight="800" font-size="16" letter-spacing="1.5">${teamName}</text>
        <text x="130" y="148" text-anchor="middle" fill="${k.text_color}" font-family="Barlow Condensed, sans-serif" font-weight="800" font-size="52">${numText}</text>
        <text x="130" y="216" text-anchor="middle" fill="${k.text_color}" opacity="0.78" font-family="JetBrains Mono, monospace" font-size="7" letter-spacing="1">${fabricText}</text>`
      : `
        <text x="130" y="92" text-anchor="middle" fill="${k.text_color}" font-family="Barlow Condensed, sans-serif" font-weight="800" font-size="22" letter-spacing="2">${playerName}</text>
        <text x="130" y="174" text-anchor="middle" fill="${k.text_color}" font-family="Barlow Condensed, sans-serif" font-weight="800" font-size="82">${numText}</text>
        <text x="130" y="216" text-anchor="middle" fill="${k.text_color}" opacity="0.78" font-family="JetBrains Mono, monospace" font-size="7" letter-spacing="0.8">SIZE ${player.size} • ${roleText}</text>`;

  document.getElementById("jersey-svg-stage").innerHTML = `
    <svg viewBox="0 0 260 256" width="275" height="270" role="img" aria-label="Custom Jersey ${studioState.view} view">
      <defs>
        <clipPath id="jersey-clip">
          <path d="${jerseyPath}" />
        </clipPath>
      </defs>
      <path d="${jerseyPath}" fill="${k.primary_color}" />
      <g clip-path="url(#jersey-clip)">
        ${getPatternSvg(k.pattern, k.secondary_color)}
        <rect x="72" y="224" width="116" height="8" fill="${k.secondary_color}" opacity="0.85" />
      </g>
      ${getCollarSvg(k.collar_type, k.secondary_color)}
      <path d="${jerseyPath}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2.5" stroke-linejoin="round" />
      ${labelOverlay}
    </svg>`;

  document.getElementById("preview-spec-tag").textContent =
    `${k.sport.toUpperCase()} // ${k.sleeve_type.toUpperCase()} SLEEVE`;
  document.getElementById("preview-player-label").textContent =
    `PREVIEWING: #${numText} ${player.player_name.toUpperCase()} (${player.size})`;
}

function renderPricingAndSizes() {
  const { count, base, discountPct, effectiveUnit, total } = computePricing();
  document.getElementById("sum-count").textContent = `${count} Player${count === 1 ? "" : "s"}`;
  document.getElementById("sum-base").textContent = formatINR(base);
  document.getElementById("sum-unit").textContent = formatINR(effectiveUnit);

  const totalEl = document.getElementById("sum-total");
  if (lastSquadTotal !== null && lastSquadTotal !== total && window.MotionFX) {
    window.MotionFX.animatePrice(totalEl, lastSquadTotal, total);
  } else {
    totalEl.textContent = formatINR(total);
  }
  lastSquadTotal = total;

  const discEl = document.getElementById("sum-discount");
  if (discountPct > 0) {
    discEl.textContent = `${discountPct}% OFF APPLIED`;
  } else {
    const needed = 6 - count;
    discEl.textContent = `ADD ${needed} MORE FOR 10% OFF`;
  }

  const sizeCounts = {};
  studioState.kit.roster.forEach((p) => {
    sizeCounts[p.size] = (sizeCounts[p.size] || 0) + 1;
  });

  document.getElementById("size-pills").innerHTML = SIZES.filter((s) => sizeCounts[s])
    .map((s) => `<span class="size-pill"><strong>${s}:</strong> ${sizeCounts[s]}</span>`)
    .join("");
}

function renderRosterTable() {
  const tbody = document.getElementById("roster-tbody");
  const dups = getDuplicateNumbers();

  tbody.innerHTML = studioState.kit.roster
    .map((p, idx) => {
      const isDup = dups.has(Number(p.jersey_number));
      const isPreview = idx === studioState.selectedIndex;
      return `
        <tr class="roster-row ${isPreview ? "previewing" : ""} ${isDup ? "dup-error" : ""}" data-idx="${idx}">
          <td>
            <input type="text" maxlength="24" data-field="player_name" value="${escapeXml(p.player_name)}" placeholder="Player Name" />
          </td>
          <td>
            <input type="number" min="0" max="99" data-field="jersey_number" value="${p.jersey_number}" />
          </td>
          <td>
            <select data-field="size">
              ${SIZES.map((s) => `<option value="${s}" ${p.size === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </td>
          <td>
            <input type="text" maxlength="16" data-field="role" value="${escapeXml(p.role || "Player")}" placeholder="Role" />
          </td>
          <td style="white-space:nowrap;">
            <button type="button" class="row-btn" data-action="preview">VIEW</button>
            <button type="button" class="row-btn remove" data-action="remove" ${studioState.kit.roster.length <= 1 ? "disabled" : ""}>✕</button>
          </td>
        </tr>`;
    })
    .join("");

  const alertBox = document.getElementById("roster-alert");
  if (dups.size > 0) {
    alertBox.textContent = `Duplicate jersey number(s) detected: ${Array.from(dups).join(", ")}. Every player on a squad needs a unique number.`;
    alertBox.classList.add("show");
  } else {
    alertBox.classList.remove("show");
  }

  renderPricingAndSizes();
  renderJerseySVG();
}

function syncControlsFromState() {
  const k = studioState.kit;
  document.getElementById("team-name").value = k.team_name;
  document.getElementById("sport-select").value = k.sport;
  document.getElementById("primary-color").value = k.primary_color;
  document.getElementById("secondary-color").value = k.secondary_color;
  document.getElementById("text-color").value = k.text_color;
  document.getElementById("primary-hex").textContent = k.primary_color.toUpperCase();
  document.getElementById("secondary-hex").textContent = k.secondary_color.toUpperCase();
  document.getElementById("text-hex").textContent = k.text_color.toUpperCase();

  ["sleeve_type", "collar_type", "pattern"].forEach((group) => {
    document.querySelectorAll(`[data-group="${group}"] .chip-btn`).forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.val === k[group]);
    });
  });

  document.querySelectorAll("#fabric-grid .fabric-card").forEach((card) => {
    card.classList.toggle("active", card.dataset.fabric === k.fabric_grade);
  });
}

function showSavedKitBanner(kitDoc) {
  studioState.savedKit = kitDoc;
  document.getElementById("saved-kit-id").textContent = kitDoc.kit_id;
  document.getElementById("download-csv-btn").href = `/api/kits/${kitDoc.kit_id}/export.csv`;
  document.getElementById("saved-kit-box").classList.add("show");

  const nextUrl = `${window.location.pathname}?kit=${encodeURIComponent(kitDoc.kit_id)}`;
  window.history.replaceState({}, "", nextUrl);
}

async function saveKitToMongo() {
  const dups = getDuplicateNumbers();
  if (dups.size > 0) {
    showToast("FIX DUPLICATE JERSEY NUMBERS FIRST");
    return;
  }

  const btn = document.getElementById("save-kit-btn");
  btn.disabled = true;
  btn.textContent = "Saving Squad Kit...";

  try {
    const payload = {
      ...studioState.kit,
      team_name: studioState.kit.team_name.trim() || "SQUAD",
      roster: studioState.kit.roster.map((p) => ({
        player_name: (p.player_name || "PLAYER").trim().slice(0, 24),
        jersey_number: Number(p.jersey_number),
        size: p.size,
        role: (p.role || "Player").trim() || "Player",
      })),
    };

    const res = await fetch("/api/kits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || "Could not save squad kit");
    }

    showSavedKitBanner(data.kit);
    window.MotionFX?.scanStudioJersey(`LOCKED // ${data.kit.kit_id}`);
    showToast(`SAVED KIT ${data.kit.kit_id}`);
  } catch (err) {
    showToast(err.message.toUpperCase());
  } finally {
    btn.disabled = false;
    btn.textContent = "Save Squad Kit →";
  }
}

async function loadKitById(kitId) {
  const cleanId = kitId.trim().toUpperCase();
  if (!cleanId) return;

  try {
    const res = await fetch(`/api/kits/${encodeURIComponent(cleanId)}`);
    if (!res.ok) {
      showToast(`KIT ${cleanId} NOT FOUND`);
      return;
    }
    const kit = await res.json();
    studioState.kit = {
      team_name: kit.team_name,
      sport: kit.sport,
      pattern: kit.pattern,
      sleeve_type: kit.sleeve_type,
      collar_type: kit.collar_type,
      primary_color: kit.primary_color,
      secondary_color: kit.secondary_color,
      text_color: kit.text_color,
      fabric_grade: kit.fabric_grade,
      roster: kit.roster,
    };
    studioState.selectedIndex = 0;
    syncControlsFromState();
    renderRosterTable();
    popJerseyStage();
    showSavedKitBanner(kit);
    showToast(`LOADED ${kit.kit_id}`);
  } catch {
    showToast("ERROR LOADING KIT");
  }
}

function bindStudioEvents() {
  // Front / Back view toggle (Motion spring 3D flip)
  document.getElementById("btn-view-front").addEventListener("click", () => {
    flipJerseyTo("front");
  });

  document.getElementById("btn-view-back").addEventListener("click", () => {
    flipJerseyTo("back");
  });

  // Identity inputs
  document.getElementById("team-name").addEventListener("input", (e) => {
    studioState.kit.team_name = e.target.value;
    renderJerseySVG();
  });

  document.getElementById("sport-select").addEventListener("change", (e) => {
    studioState.kit.sport = e.target.value;
    renderJerseySVG();
    popJerseyStage();
  });

  // Chip groups (sleeve, collar, pattern)
  document.querySelectorAll(".chip-group").forEach((groupEl) => {
    const field = groupEl.dataset.group;
    groupEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip-btn");
      if (!btn) return;
      studioState.kit[field] = btn.dataset.val;
      groupEl.querySelectorAll(".chip-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderPricingAndSizes();
      renderJerseySVG();
      popJerseyStage();
    });
  });

  // Color pickers
  [
    ["primary-color", "primary-hex", "primary_color"],
    ["secondary-color", "secondary-hex", "secondary_color"],
    ["text-color", "text-hex", "text_color"],
  ].forEach(([inputId, hexId, key]) => {
    document.getElementById(inputId).addEventListener("input", (e) => {
      studioState.kit[key] = e.target.value;
      document.getElementById(hexId).textContent = e.target.value.toUpperCase();
      renderJerseySVG();
    });
  });

  // Quick color presets
  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [p, s, t] = btn.dataset.preset.split(",");
      studioState.kit.primary_color = p;
      studioState.kit.secondary_color = s;
      studioState.kit.text_color = t;
      syncControlsFromState();
      renderJerseySVG();
      popJerseyStage();
    });
  });

  // Fabric grade cards
  document.getElementById("fabric-grid").addEventListener("click", (e) => {
    const card = e.target.closest(".fabric-card");
    if (!card) return;
    studioState.kit.fabric_grade = card.dataset.fabric;
    document.querySelectorAll("#fabric-grid .fabric-card").forEach((c) => c.classList.remove("active"));
    card.classList.add("active");
    renderPricingAndSizes();
    renderJerseySVG();
    popJerseyStage();
  });

  // Add player button
  document.getElementById("add-player-btn").addEventListener("click", () => {
    if (studioState.kit.roster.length >= 30) {
      showToast("MAX 30 PLAYERS PER SQUAD");
      return;
    }
    const used = new Set(studioState.kit.roster.map((p) => Number(p.jersey_number)));
    let nextNum = 1;
    while (used.has(nextNum) && nextNum < 99) nextNum++;

    studioState.kit.roster.push({
      player_name: `PLAYER ${studioState.kit.roster.length + 1}`,
      jersey_number: nextNum,
      size: "M",
      role: "Player",
    });
    studioState.selectedIndex = studioState.kit.roster.length - 1;
    renderRosterTable();
  });

  // Roster table input + row actions (event delegation)
  const tbody = document.getElementById("roster-tbody");
  tbody.addEventListener("input", (e) => {
    const row = e.target.closest("tr");
    if (!row) return;
    const idx = Number(row.dataset.idx);
    const field = e.target.dataset.field;
    if (!field) return;

    studioState.kit.roster[idx][field] =
      field === "jersey_number" ? Number(e.target.value) : e.target.value;
    studioState.selectedIndex = idx;

    // Re-check duplicates & live preview without losing input focus
    const dups = getDuplicateNumbers();
    document.querySelectorAll("#roster-tbody tr").forEach((tr) => {
      const rIdx = Number(tr.dataset.idx);
      const num = Number(studioState.kit.roster[rIdx].jersey_number);
      tr.classList.toggle("dup-error", dups.has(num));
      tr.classList.toggle("previewing", rIdx === idx);
    });

    const alertBox = document.getElementById("roster-alert");
    if (dups.size > 0) {
      alertBox.textContent = `Duplicate jersey number(s) detected: ${Array.from(dups).join(", ")}. Every player on a squad needs a unique number.`;
      alertBox.classList.add("show");
    } else {
      alertBox.classList.remove("show");
    }

    renderPricingAndSizes();
    renderJerseySVG();
  });

  tbody.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const row = e.target.closest("tr");
    const idx = Number(row.dataset.idx);
    const action = btn.dataset.action;

    if (action === "preview") {
      const wasBack = studioState.view === "back";
      studioState.selectedIndex = idx;
      renderRosterTable();
      if (wasBack) {
        popJerseyStage();
      } else {
        flipJerseyTo("back");
      }
    } else if (action === "remove" && studioState.kit.roster.length > 1) {
      studioState.kit.roster.splice(idx, 1);
      studioState.selectedIndex = Math.min(studioState.selectedIndex, studioState.kit.roster.length - 1);
      renderRosterTable();
    }
  });

  // Save kit & Load kit
  document.getElementById("save-kit-btn").addEventListener("click", saveKitToMongo);

  document.getElementById("load-kit-form").addEventListener("submit", (e) => {
    e.preventDefault();
    loadKitById(document.getElementById("load-kit-input").value);
  });

  // Saved kit banner actions
  document.getElementById("add-kit-to-bag-btn").addEventListener("click", () => {
    const kit = studioState.savedKit;
    if (!kit) return;
    CartStore.add({
      product_id: kit.kit_id,
      custom_kit_id: kit.kit_id,
      name: `${kit.team_name} Custom Kit (${kit.player_count} jerseys)`,
      variant: `${kit.sport.toUpperCase()} • ${kit.fabric_grade.replace("_", " ").toUpperCase()}`,
      unit_price: kit.effective_unit_price,
      line_total: kit.total_price,
      quantity: kit.player_count,
    });
    openCartDrawer();
  });

  document.getElementById("copy-share-btn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("SHAREABLE KIT LINK COPIED");
    } catch {
      showToast("COPY URL FROM ADDRESS BAR");
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  bindStudioEvents();
  syncControlsFromState();
  renderRosterTable();

  // Auto-load kit if opened via shareable URL (?kit=KIT-XXXXXX)
  const params = new URLSearchParams(window.location.search);
  const kitParam = params.get("kit");
  if (kitParam) {
    document.getElementById("load-kit-input").value = kitParam;
    loadKitById(kitParam);
  }
});