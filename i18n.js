// ============================================================================
// PPFD Simulator - Dedicated Internationalization (i18n) Engine
// Bilingual support: English <-> Italian (Auto-detection & Persistence)
// ============================================================================

(function () {
  const getAppLang = () => {
    const urlLang = new URLSearchParams(window.location.search).get("lang");
    if (urlLang === "it" || urlLang === "en") return urlLang;
    const stored = localStorage.getItem("ppfd-lang") || localStorage.getItem("site-lang");
    if (stored === "it" || stored === "en") return stored;
    if (navigator.language && navigator.language.toLowerCase().startsWith("it")) return "it";
    return "en";
  };

  // Compatibility with existing inline scripts
  window.getPlaygroundLang = getAppLang;
  window.getAppLang = getAppLang;

  const TRANSLATIONS = {
    en: {
      page_title: "PPFD & LED Grow Light | Photobiological Plant Lighting",
      hud_desc: "Photometric & radiometric photon flux model estimating PPFD from commercial household and grow LEDs for indoor plants.",
      view_cone: "💡 Cone Section",
      view_cone_title: "2D Conical Beam & Plant Section",
      view_heatmap: "🗺️ Radial Heatmap",
      view_heatmap_title: "Radial Shelf Heatmap (Top View)",
      view_chart: "📈 PPFD(d) Curve",
      view_chart_title: "Analytical PPFD vs Distance Curve",
      floating_hint: "🖱️ Drag plant or sensor to change height z and lateral distance r",
      theory_title: "Photometric and Radiometric Analysis",
      theory_btn: "📖 Theory & Model",
      share_btn: "🔗 Share Setup",
      share_btn_title: "Copy shareable link with current parameters",
      particles_btn: "✨ Particles: ",
      lbl_custom_min: "Optimal Min (µmol)",
      lbl_custom_max: "Optimal Max (µmol)",

      hero_label: "Photon Flux Density (PPFD)",

      sec_plant: "Indoor Plant Species",
      sec_presets: "Commercial Lamp Presets",
      sec_electro: "Electro-Optical Source Parameters",
      sec_geometry: "Placement & Geometry",
      sec_spectrum: "Spectrum & Radiometric Conversion",
      sec_photoperiod: "Photoperiod & Daily DLI",
      sec_metrics: "Real-Time Calculated Metrics",
      sec_visual: "Visual Options",

      plant_monstera: "Monstera deliciosa / Borsigiana (120 - 250 µmol m⁻² s⁻¹)",
      plant_pothos: "Pothos / Epipremnum aureum (70 - 160 µmol m⁻² s⁻¹)",
      plant_philodendron: "Philodendron (Birkin, Micans, etc.) (90 - 180 µmol m⁻² s⁻¹)",
      plant_strelitzia: "Bird of Paradise / Strelitzia (250 - 550 µmol m⁻² s⁻¹)",
      plant_anthurium: "Anthurium (andraeanum / clarinervium) (90 - 200 µmol m⁻² s⁻¹)",
      plant_begonia: "Begonia (maculata / rex) (80 - 180 µmol m⁻² s⁻¹)",
      plant_ficus: "Ficus elastica / Ficus lyrata (200 - 420 µmol m⁻² s⁻¹)",
      plant_calathea: "Calathea / Maranta (Bright Shade) (60 - 110 µmol m⁻² s⁻¹)",
      plant_sansevieria: "Snake Plant / ZZ Plant (45 - 100 µmol m⁻² s⁻¹)",
      plant_succulents: "Succulents / Cacti (350 - 650 µmol m⁻² s⁻¹)",
      plant_herbs: "Culinary Herbs / Indoor Garden (260 - 500 µmol m⁻² s⁻¹)",
      plant_custom: "Custom (Manual Target)",

      preset_doc35: "💡 35W E27 120° (Model)",
      preset_sansi36: "🎯 Sansi 36W (60° TIR)",
      preset_bulb15: "🏠 Home LED 15W (120°)",
      preset_spot8: "🔦 GU10 Spot 8W (38°)",
      preset_board65: "☀️ Quantum 65W (LM301H)",
      preset_strip20: "📏 Grow Strip 20W (120°)",

      lbl_power: "Electrical Power ($P_{el}$)",
      lbl_efficacy: "Luminous Efficacy ($\\eta_v$)",
      lbl_beam: "Beam Angle ($\\theta$)",
      lbl_z: "Vertical Distance ($z$)",
      lbl_r: "Lateral Offset ($r$)",
      lbl_target_surface: "Target Surface Plane",
      btn_plane_horiz: "🌿 Horizontal (cos α)",
      btn_plane_normal: "🎯 Direct Normal",
      lbl_kconv: "Conversion Factor ($K_{conv}$)",
      spec_3000k: "3000K Warm",
      spec_4500k: "4500K Neutral",
      spec_horti: "Horticultural R+B",
      lbl_hours: "Photoperiod (Hours / Day)",

      metric_dli: "☀️ Daily DLI",
      metric_lux: "💡 Illuminance",
      metric_lumen: "🔆 Total Flux",
      metric_candela: "🔦 On-Axis Intensity",
      metric_omega: "📐 Solid Angle",
      metric_cost: "⚡ Energy Cost",

      lbl_opt_eff: "Beam Confinement / Lens ($\\eta_{\\text{opt}}$)",
      lbl_opt_eff_min: "41% (Sansi FWHM Lenses)",
      lbl_opt_eff_max: "100% (Ideal Cone)",
      view_mode_aria: "View Mode",
      theory_btn_title: "Scientific explanation and KaTeX formulas",
      particles_btn_title: "Toggle photon particles",
      gauge_low_title: "Low",
      gauge_opt_title: "Optimal",
      gauge_high_title: "High / Leaf Scorch",
      close_aria: "Close",

      btn_isophotes: "⭕ Iso-PPFD Lines",
      btn_guides: "📐 Rulers & Dimensions",
      hud_toggle: "⚙️ Parameters",
      hud_close: "Close",
      theory_close: "Close"
    },
    it: {
      page_title: "PPFD & Illuminazione Piante LED | Calcolatore Fotobiologico",
      hud_desc: "Modello fotometrico e radiometrico per la stima del flusso fotonico fotosintetico di LED commerciali per piante da interno.",
      view_cone: "💡 Sezione Cono",
      view_cone_title: "Sezione 2D Fascio Conico & Pianta",
      view_heatmap: "🗺️ Mappa Radiale",
      view_heatmap_title: "Mappa Radiale Mensola (Vista dall'Alto)",
      view_chart: "📈 Curva PPFD(d)",
      view_chart_title: "Curva Analitica PPFD vs Distanza",
      floating_hint: "🖱️ Trascina la pianta o il sensore per cambiare altezza z e distanza laterale r",
      theory_title: "Analisi Fotometrica e Radiometrica",
      theory_btn: "📖 Teoria & Modello",
      share_btn: "🔗 Condividi",
      share_btn_title: "Copia link con la configurazione attuale",
      particles_btn: "✨ Particelle: ",
      lbl_custom_min: "Min Ottimale (µmol)",
      lbl_custom_max: "Max Ottimale (µmol)",

      hero_label: "Densità Flusso Fotonico (PPFD)",

      sec_plant: "Specie di Pianta da Interno",
      sec_presets: "Preset Lampadine Commerciali",
      sec_electro: "Parametri Elettro-Ottici Sorgente",
      sec_geometry: "Posizionamento & Geometria",
      sec_spectrum: "Spettro & Conversione Radiometrica",
      sec_photoperiod: "Fotoperiodo & DLI Giornaliero",
      sec_metrics: "Metriche Calcolate in Tempo Reale",
      sec_visual: "Opzioni Grafiche",

      plant_monstera: "Monstera deliciosa / Borsigiana (120 - 250 µmol m⁻² s⁻¹)",
      plant_pothos: "Pothos / Epipremnum aureum (70 - 160 µmol m⁻² s⁻¹)",
      plant_philodendron: "Philodendron (Birkin, Micans, etc.) (90 - 180 µmol m⁻² s⁻¹)",
      plant_strelitzia: "Strelitzia (Uccello del Paradiso) (250 - 550 µmol m⁻² s⁻¹)",
      plant_anthurium: "Anthurium (andraeanum / clarinervium) (90 - 200 µmol m⁻² s⁻¹)",
      plant_begonia: "Begonia (maculata / rex) (80 - 180 µmol m⁻² s⁻¹)",
      plant_ficus: "Ficus elastica / Ficus lyrata (200 - 420 µmol m⁻² s⁻¹)",
      plant_calathea: "Calathea / Maranta (Ombra luminosa) (60 - 110 µmol m⁻² s⁻¹)",
      plant_sansevieria: "Sansevieria / Zamioculcas (ZZ) (45 - 100 µmol m⁻² s⁻¹)",
      plant_succulents: "Succulente / Piante Grasse / Cacti (350 - 650 µmol m⁻² s⁻¹)",
      plant_herbs: "Erbe Aromatiche / Orto Indoor (260 - 500 µmol m⁻² s⁻¹)",
      plant_custom: "Personalizzato (Manuale)",

      preset_doc35: "💡 35W E27 120° (Modello)",
      preset_sansi36: "🎯 Sansi 36W (60° TIR)",
      preset_bulb15: "🏠 LED Casa 15W (120°)",
      preset_spot8: "🔦 Spot GU10 8W (38°)",
      preset_board65: "☀️ Quantum 65W (LM301H)",
      preset_strip20: "📏 Barra LED 20W (120°)",

      lbl_power: "Potenza Elettrica ($P_{el}$)",
      lbl_efficacy: "Efficienza Luminosa ($\\eta_v$)",
      lbl_beam: "Angolo del Fascio ($\\theta$)",
      lbl_opt_eff: "Confinamento Fascio / Lente ($\\eta_{\\text{ott}}$)",
      lbl_opt_eff_min: "41% (Lenti Sansi FWHM)",
      lbl_opt_eff_max: "100% (Cono Ideale)",
      lbl_z: "Distanza Verticale ($z$)",
      lbl_r: "Offset Laterale ($r$)",
      lbl_target_surface: "Superficie Bersaglio",
      btn_plane_horiz: "🌿 Orizzontale (cos α)",
      btn_plane_normal: "🎯 Ortogonale Diretta",
      lbl_kconv: "Fattore di Conversione ($K_{conv}$)",
      spec_3000k: "3000K Caldo",
      spec_4500k: "4500K Neutro",
      spec_horti: "Orticolo R+B",
      lbl_hours: "Ore di Luce / Giorno",

      metric_dli: "☀️ DLI Giornaliero",
      metric_lux: "💡 Illuminamento",
      metric_lumen: "🔆 Flusso Totale",
      metric_candela: "🔦 Intensità Asse",
      metric_omega: "📐 Angolo Solido",
      metric_cost: "⚡ Costo Energia",

      view_mode_aria: "Modalità Vista",
      theory_btn_title: "Spiegazione scientifica e formule KaTeX",
      particles_btn_title: "Attiva/Disattiva particelle fotoniche",
      gauge_low_title: "Basso",
      gauge_opt_title: "Ottimale",
      gauge_high_title: "Alto / Bruciatura",
      close_aria: "Chiudi",

      btn_isophotes: "⭕ Linee Iso-PPFD",
      btn_guides: "📐 Righelli & Quote",
      hud_toggle: "⚙️ Parametri",
      hud_close: "Chiudi",
      theory_close: "Chiudi"
    }
  };

  const applyLang = (lang) => {
    const targetLang = lang === "it" ? "it" : "en";
    const t = TRANSLATIONS[targetLang];
    document.documentElement.lang = targetLang;
    localStorage.setItem("ppfd-lang", targetLang);

    if (t.page_title) document.title = t.page_title;

    const desc = document.querySelector("#hud-panel .hud-desc");
    if (desc && t.hud_desc) desc.textContent = t.hud_desc;

    const vCone = document.getElementById("view-cone");
    if (vCone && t.view_cone) {
      vCone.textContent = t.view_cone;
      if (t.view_cone_title) vCone.title = t.view_cone_title;
    }

    const vHeat = document.getElementById("view-heatmap");
    if (vHeat && t.view_heatmap) {
      vHeat.textContent = t.view_heatmap;
      if (t.view_heatmap_title) vHeat.title = t.view_heatmap_title;
    }

    const vChart = document.getElementById("view-chart");
    if (vChart && t.view_chart) {
      vChart.textContent = t.view_chart;
      if (t.view_chart_title) vChart.title = t.view_chart_title;
    }

    const fHint = document.getElementById("floating-hint");
    if (fHint && t.floating_hint) fHint.innerHTML = `<span>🖱️</span> ${t.floating_hint}`;

    const tTitle = document.getElementById("theory-modal-title") || document.querySelector("#theory-modal h2 span");
    if (tTitle && t.theory_title) tTitle.textContent = t.theory_title;

    const btnTheory = document.getElementById("btn-open-theory");
    if (btnTheory && t.theory_btn) btnTheory.textContent = t.theory_btn;

    const lblShare = document.getElementById("lbl-share-btn");
    if (lblShare && t.share_btn) lblShare.textContent = t.share_btn;
    const btnShare = document.getElementById("btn-share-url");
    if (btnShare && t.share_btn_title) btnShare.title = t.share_btn_title;

    const lblCMin = document.getElementById("lbl-custom-min");
    if (lblCMin && t.lbl_custom_min) lblCMin.textContent = t.lbl_custom_min;
    const lblCMax = document.getElementById("lbl-custom-max");
    if (lblCMax && t.lbl_custom_max) lblCMax.textContent = t.lbl_custom_max;

    const partPfx = document.getElementById("lbl-particles-prefix");
    if (partPfx && t.particles_btn) partPfx.textContent = t.particles_btn;

    const heroLbl = document.getElementById("lbl-hero-ppfd");
    if (heroLbl && t.hero_label) heroLbl.textContent = t.hero_label;

    const hudToggleBtn = document.getElementById("btn-toggle-hud");
    if (hudToggleBtn && t.hud_toggle) hudToggleBtn.textContent = t.hud_toggle;

    // Section labels
    const secIds = ["sec-plant", "sec-presets", "sec-electro", "sec-geometry", "sec-spectrum", "sec-photoperiod", "sec-metrics", "sec-visual"];
    secIds.forEach((id) => {
      const el = document.getElementById(id);
      const key = id.replace("-", "_");
      if (el && t[key]) el.textContent = t[key];
    });

    // Plant options
    const plantKeys = {
      monstera: "plant_monstera",
      pothos: "plant_pothos",
      philodendron: "plant_philodendron",
      strelitzia: "plant_strelitzia",
      anthurium: "plant_anthurium",
      begonia: "plant_begonia",
      ficus: "plant_ficus",
      calathea: "plant_calathea",
      sansevieria: "plant_sansevieria",
      succulents: "plant_succulents",
      herbs: "plant_herbs",
      custom: "plant_custom"
    };
    Object.keys(plantKeys).forEach((val) => {
      const opt = document.querySelector(`#select-plant option[value="${val}"]`);
      if (opt && t[plantKeys[val]]) opt.textContent = t[plantKeys[val]];
    });

    // Presets
    const presetKeys = ["doc35", "sansi36", "bulb15", "spot8", "board65", "strip20"];
    presetKeys.forEach((k) => {
      const el = document.getElementById(`preset-${k}`);
      if (el && t[`preset_${k}`]) el.textContent = t[`preset_${k}`];
    });

    // Controls
    const ctrlMap = {
      "lbl-power": "lbl_power",
      "lbl-efficacy": "lbl_efficacy",
      "lbl-beam": "lbl_beam",
      "lbl-opt-eff": "lbl_opt_eff",
      "lbl-opt-eff-min": "lbl_opt_eff_min",
      "lbl-opt-eff-max": "lbl_opt_eff_max",
      "lbl-z": "lbl_z",
      "lbl-r": "lbl_r",
      "lbl-target-surface": "lbl_target_surface",
      "btn-plane-horiz": "btn_plane_horiz",
      "btn-plane-normal": "btn_plane_normal",
      "lbl-kconv": "lbl_kconv",
      "spec-3000k": "spec_3000k",
      "spec-4500k": "spec_4500k",
      "spec-horti": "spec_horti",
      "lbl-hours": "lbl_hours",
      "btn-toggle-isophotes": "btn_isophotes",
      "btn-toggle-guides": "btn_guides"
    };
    Object.keys(ctrlMap).forEach((id) => {
      const el = document.getElementById(id);
      if (el && t[ctrlMap[id]]) el.textContent = t[ctrlMap[id]];
    });

    // Accessibility attributes
    const switcher = document.getElementById("view-switcher");
    if (switcher && t.view_mode_aria) switcher.setAttribute("aria-label", t.view_mode_aria);
    if (btnTheory && t.theory_btn_title) btnTheory.title = t.theory_btn_title;

    const btnParticles = document.getElementById("btn-toggle-particles");
    if (btnParticles && t.particles_btn_title) btnParticles.title = t.particles_btn_title;

    const segLow = document.getElementById("seg-low");
    if (segLow && t.gauge_low_title) segLow.title = t.gauge_low_title;
    const segOpt = document.getElementById("seg-opt");
    if (segOpt && t.gauge_opt_title) segOpt.title = t.gauge_opt_title;
    const segHigh = document.getElementById("seg-high");
    if (segHigh && t.gauge_high_title) segHigh.title = t.gauge_high_title;

    const sheetHandle = document.getElementById("sheet-handle");
    if (sheetHandle && t.close_aria) sheetHandle.title = t.close_aria;
    const sheetClose = document.getElementById("btn-sheet-close");
    if (sheetClose && t.close_aria) sheetClose.setAttribute("aria-label", t.close_aria);
    const modalClose = document.getElementById("btn-close-modal");
    if (modalClose && t.close_aria) modalClose.setAttribute("aria-label", t.close_aria);

    // Metrics
    const metricMap = {
      "lbl-metric-dli": "metric_dli",
      "lbl-metric-lux": "metric_lux",
      "lbl-metric-lumen": "metric_lumen",
      "lbl-metric-candela": "metric_candela",
      "lbl-metric-omega": "metric_omega",
      "lbl-metric-cost": "metric_cost"
    };
    Object.keys(metricMap).forEach((id) => {
      const el = document.getElementById(id);
      if (el && t[metricMap[id]]) el.textContent = t[metricMap[id]];
    });

    // Theory modal content toggle
    const thIt = document.getElementById("theory-content-it");
    const thEn = document.getElementById("theory-content-en");
    if (thIt && thEn) {
      if (targetLang === "en") {
        thIt.style.display = "none";
        thEn.style.display = "block";
        if (window.renderMathInElement) {
          window.renderMathInElement(thEn, {
            delimiters: [
              { left: "$$", right: "$$", display: true },
              { left: "$", right: "$", display: false }
            ]
          });
        }
      } else {
        thIt.style.display = "block";
        thEn.style.display = "none";
        if (window.renderMathInElement) {
          window.renderMathInElement(thIt, {
            delimiters: [
              { left: "$$", right: "$$", display: true },
              { left: "$", right: "$", display: false }
            ]
          });
        }
      }
    }

    // Re-render KaTeX in HUD panel
    if (window.renderMathInElement) {
      const hud = document.getElementById("hud-panel");
      if (hud) {
        window.renderMathInElement(hud, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false }
          ]
        });
      }
    }

    // Update floating language toggle display
    updateToggleUI(targetLang);

    // Recompute physics to refresh dynamic canvas/verdict texts
    if (typeof window.recomputePhysics === "function") {
      window.recomputePhysics();
    }
  };

  const updateToggleUI = (lang) => {
    const toggle = document.getElementById("pg-standalone-lang");
    if (!toggle) return;
    const en = toggle.querySelector(".pg-en");
    const it = toggle.querySelector(".pg-it");
    if (en && it) {
      en.style.color = lang === "en" ? "var(--a, #64ffda)" : "inherit";
      en.style.opacity = lang === "en" ? "1" : "0.5";
      it.style.color = lang === "it" ? "var(--a, #64ffda)" : "inherit";
      it.style.opacity = lang === "it" ? "1" : "0.5";
    }
  };

  const setupToggle = () => {
    let toggle = document.getElementById("pg-standalone-lang");
    if (!toggle) {
      const topNav = document.querySelector(".top-nav") || document.body;
      toggle = document.createElement("button");
      toggle.id = "pg-standalone-lang";
      toggle.className = "nav-btn pg-lang-btn";
      toggle.style.cssText = "cursor: pointer; font-size: 12px; font-weight: 700; border-radius: 9px; padding: 7px 11px; z-index: 9999;";
      toggle.innerHTML = '<span class="pg-en">EN</span> / <span class="pg-it">IT</span>';
      toggle.title = "Switch language / Cambia lingua";
      topNav.appendChild(toggle);
    }

    toggle.onclick = () => {
      const cur = getAppLang();
      const next = cur === "en" ? "it" : "en";
      applyLang(next);
    };
  };

  const init = () => {
    setupToggle();
    applyLang(getAppLang());
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.applyAppLang = applyLang;
  window.applyPlaygroundLang = applyLang;
})();
