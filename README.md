# 🌱 PPFD & LED Grow Light Simulator

[![Bilingual](https://img.shields.io/badge/Language-EN%20%7C%20IT-22c55e.svg)](index.html)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero%20(Vanilla%20JS)-purple.svg)](index.html)

> **First-principles photobiological and photometric simulator** estimating **PPFD** (*Photosynthetic Photon Flux Density*), **DLI** (*Daily Light Integral*), illuminance (**Lux**), and energy consumption for indoor plants under commercial household and horticultural LED lights.

---

## 🌟 Overview

Most consumer and commercial LED lamps provide specs in **electrical power** (Watts) and **luminous flux / illuminance** (Lumens / Lux). However, Lux and Lumens are weighted by the human photopic luminous efficiency curve $V(\lambda)$, which peaks at 555 nm (green-yellow light) and undervalues blue and red photons essential for plant photosynthesis.

This simulator translates commercial electro-optical specifications into true plant photobiological metrics from **first principles** (analytical conical geometry, inverse square law, optical lens confinement, and radiometric spectral transduction factors).

### Key Features

* **3 Interactive Visualization Modes:**
  * 💡 **Cone Section (2D):** Ray-traced conical beam profile with a draggable plant pot and digital quantum sensor. Change distance $z$ and lateral offset $r$ interactively.
  * 🗺️ **Radial Shelf Heatmap (Top View):** 2D isolux/iso-PPFD surface distribution on a standard 120 × 120 cm plant shelf, showing concentric PPFD falloff.
  * 📈 **PPFD(d) Curve:** Continuous decay curve plotting $\text{PPFD}(z)$ against distance, featuring marked plant tolerance thresholds (shade, optimal, and burn risks).
* **🌿 Plant Species Profiles:**
  * Real-time biological verdict for 11+ indoor plant categories:
    * *Monstera deliciosa / Borsigiana* (100 – 250 µmol m⁻² s⁻¹)
    * *Pothos / Epipremnum aureum* (60 – 160 µmol m⁻² s⁻¹)
    * *Philodendron (Birkin, Micans, etc.)* (80 – 180 µmol m⁻² s⁻¹)
    * *Strelitzia / Bird of Paradise* (250 – 550 µmol m⁻² s⁻¹)
    * *Anthurium (andraeanum / clarinervium)* (90 – 200 µmol m⁻² s⁻¹)
    * *Begonia (maculata / rex)* (80 – 180 µmol m⁻² s⁻¹)
    * *Ficus elastica / Ficus lyrata* (200 – 450 µmol m⁻² s⁻¹)
    * *Calathea / Maranta* (50 – 110 µmol m⁻² s⁻¹)
    * *Sansevieria / ZZ Plant* (35 – 90 µmol m⁻² s⁻¹)
    * *Succulents / Cacti* (350 – 650 µmol m⁻² s⁻¹)
    * *Culinary Herbs / Indoor Garden* (250 – 500 µmol m⁻² s⁻¹)
    * *Custom target range*
* **💡 Commercial Lamp Presets:**
  * Sansi 36W Grow Bulb (60° TIR lenses, $\eta_{\text{opt}} \approx 41\%$)
  * 35W E27 120° Diffuse Bulb (Model validation baseline)
  * Standard 15W Home LED bulb (120°)
  * 8W GU10 Spotlight (38° parabolic reflector)
  * 65W Quantum Board (Samsung LM301H, 180 lm/W)
  * 20W Horticultural LED Grow Strip (120°)
* **☀️ Daily Light Integral (DLI) & Cost Estimator:**
  * Calculates daily accumulated photon dose ($\text{mol m}^{-2}\text{day}^{-1}$) based on your custom photoperiod (hours/day).
  * Estimates monthly kWh consumption and running costs (€ / month).
* **🌐 Bilingual Support:**
  * Full, seamless support for **English** and **Italian** with persistent state and dynamic KaTeX equation rendering.

---

## 🚀 Quick Start

### 1. Web Application (Zero Build Step)

The simulator is built with vanilla JavaScript, modern CSS, HTML5 Canvas, and CDN-hosted KaTeX. No `npm install`, webpack, or build pipeline is required.

#### Option A: Direct Open
Simply double-click or open [`index.html`](index.html) in any modern web browser (Chrome, Firefox, Safari, Edge).

#### Option B: Local HTTP Server
Run with Python:
```bash
# Python 3
python3 -m http.server 8080
```
Then visit `http://localhost:8080` in your browser.

---

### 2. Standalone Python CLI Tool (`ppfd_model.py`)

A pure Python reference model is included for command-line calculations and script integrations.

#### Basic Usage
```bash
# Calculate metrics at 30 cm for default 35W lamp
python3 ppfd_model.py --distance 0.30

# Using commercial presets (e.g. Sansi 36W with 60° TIR lenses)
python3 ppfd_model.py --preset sansi36 --distance 0.35 --plant monstera

# High-efficiency Quantum Board with 16h photoperiod
python3 ppfd_model.py --preset board65 --distance 0.45 --hours 16 --plant ficus
```

#### Custom Parameters
```bash
python3 ppfd_model.py \
  --power 40 \
  --efficacy 120 \
  --beam 90 \
  --distance 0.25 \
  --offset 0.10 \
  --hours 14 \
  --plant strelitzia
```

#### Example Output:
```text
================================================================
🌱 PPFD & Photobiological Plant Lighting Calculator
================================================================
 Lamp Config        : 35.0W | 100 lm/W | beam=120° (opt_eff=100%)
 Target Position    : z = 30.0 cm, r = 0.0 cm (d = 30.0 cm, angle = 0.0°)
 Plane Mode         : Horizontal
----------------------------------------------------------------
 🌟 PPFD             : 185.68 µmol m⁻² s⁻¹
 ☀️ Daily DLI       : 8.02 mol m⁻² day⁻¹ (12.0h photoperiod)
 💡 Illuminance      : 12378.7 Lux
 🔆 Total Flux       : 3500 Lumens
 🔦 Peak Intensity   : 1114.1 Candela (cd)
 📐 Solid Angle      : 3.142 sr
 ⚡ Energy Cost      : 12.8 kWh/mo (~3.19 €/mo @ 12.0h/day)
----------------------------------------------------------------
 🌿 Plant Profile    : Monstera deliciosa / Borsigiana
    Target Optimal   : 100 - 250 µmol m⁻² s⁻¹
    Verdict          : 🌿 Optimal Vigorous Growth
================================================================
```

---

## 🔬 Mathematical & Physical Formulation

### 1. Watts to Luminous Flux
$$\Phi_v = P_{el} \cdot \eta_v \quad [\text{Lumens}]$$
where $P_{el}$ is the electrical power (W) and $\eta_v$ is luminous efficacy (lm/W).

### 2. Conical Solid Angle
$$\Omega = 2\pi \left(1 - \cos\frac{\theta}{2}\right) \quad [\text{Steradians}]$$
where $\theta$ is the beam divergence angle.

### 3. Axial Luminous Intensity
$$I_v = \frac{\Phi_v}{\Omega} \cdot \eta_{\text{opt}} \quad [\text{Candela, cd}]$$
where $\eta_{\text{opt}}$ accounts for lens optical confinement efficiency (FWHM vs ideal cone).

### 4. Target Distance and Illuminance
For vertical height $z$ and lateral offset $r$:
$$d = \sqrt{z^2 + r^2}, \quad \cos\alpha = \frac{z}{d}$$
On a horizontal surface (shelf), taking into account the geometric inclination angle of the receiving plane:
$$E_v = \frac{I_v(\alpha)}{d^2} \cdot \cos\alpha = \frac{I_v(\alpha) \cdot z}{d^3} \quad [\text{Lux}]$$
*(Note: $I_v(\alpha)$ follows the beam profile with a continuous edge cutoff outside the FWHM half-angle. For pure diffuse 120° emitters, on-axis values $r=0$ strictly match classical planar Lambertian emission).*

### 5. Spectral Transduction (Lux to PPFD)
$$\text{PPFD} = E_v \cdot K_{conv} \quad \left[\mu\text{mol m}^{-2}\text{s}^{-1}\right]$$
where $K_{conv} \equiv \frac{\text{PPF}}{\Phi_v}$ is the radiometric conversion ratio based on the spectral power distribution (SPD):
* **6500K (Cool White):** $K_{conv} \approx 0.0145$ (69.0 Lux per $\mu\text{mol m}^{-2}\text{s}^{-1}$)
* **4500K (Neutral White):** $K_{conv} \approx 0.0150$ (66.7 Lux per $\mu\text{mol m}^{-2}\text{s}^{-1}$)
* **3000K (Warm White):** $K_{conv} \approx 0.0155$ (64.5 Lux per $\mu\text{mol m}^{-2}\text{s}^{-1}$)
* **Horticultural R+B / LM301H:** $K_{conv} \approx 0.0185 - 0.0195$ (51 – 54 Lux per $\mu\text{mol m}^{-2}\text{s}^{-1}$)

### 6. Daily Light Integral (DLI)
$$\text{DLI} = \text{PPFD} \times (\text{hours} \times 3600) \times 10^{-6} \quad \left[\text{mol m}^{-2}\text{day}^{-1}\right]$$

### 7. Physical Assumptions & Scope
* **Far-Field Point-Source Approximation:** Accurate for distances $d \ge 5 \times \text{emitter diameter}$. For large planar panels (e.g. 65W Quantum Boards) at very short distances ($z < 20\text{ cm}$), the point-source model serves as an upper-bound peak estimate.
* **Secondary Optics Confinement:** Uses an effective confinement factor $\eta_{\text{opt}}$ to represent real-world FWHM beam energy retention vs. peripheral spill light.

---

## 📁 Repository Structure

```
ppfd-simulator/
├── index.html        # Main standalone interactive application
├── led-ppfd.html     # Direct link / alias entry point
├── i18n.js           # Bilingual localization engine (EN / IT)
├── ppfd_model.py     # Python CLI & analytical reference engine
├── .gitignore        # Standard ignore patterns
└── README.md         # Full project documentation & physical formulation
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
Feel free to use, modify, and integrate into horticultural or home automation projects.
