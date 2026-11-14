#!/usr/bin/env python3
"""
PPFD & Photobiological Lighting Model for Indoor Plants
=======================================================
First-principles electro-optical and radiometric calculator estimating
PPFD (Photosynthetic Photon Flux Density), DLI (Daily Light Integral),
illuminance (Lux), and operating costs from commercial LED parameters.

Author: Daniele M Di Nosse
"""

import math
import argparse
from typing import Dict, Any, Optional

# -----------------------------------------------------------------------------
# Plant Light Requirements (PPFD in µmol m⁻² s⁻¹)
# -----------------------------------------------------------------------------
PLANT_PROFILES = {
    "monstera": {
        "name": "Monstera deliciosa / Borsigiana",
        "min": 80, "opt_min": 120, "opt_max": 250, "max": 350,
        "dli_opt": "6 - 12"
    },
    "pothos": {
        "name": "Pothos / Epipremnum aureum",
        "min": 40, "opt_min": 70, "opt_max": 160, "max": 220,
        "dli_opt": "4 - 8"
    },
    "philodendron": {
        "name": "Philodendron (Birkin, Micans, etc.)",
        "min": 60, "opt_min": 90, "opt_max": 180, "max": 260,
        "dli_opt": "5 - 9"
    },
    "strelitzia": {
        "name": "Strelitzia (Bird of Paradise)",
        "min": 150, "opt_min": 250, "opt_max": 550, "max": 750,
        "dli_opt": "12 - 20"
    },
    "anthurium": {
        "name": "Anthurium (andraeanum / clarinervium)",
        "min": 60, "opt_min": 90, "opt_max": 200, "max": 280,
        "dli_opt": "5 - 10"
    },
    "begonia": {
        "name": "Begonia (maculata / rex)",
        "min": 50, "opt_min": 80, "opt_max": 180, "max": 250,
        "dli_opt": "4 - 8"
    },
    "ficus": {
        "name": "Ficus elastica / Ficus lyrata",
        "min": 140, "opt_min": 200, "opt_max": 420, "max": 550,
        "dli_opt": "10 - 18"
    },
    "calathea": {
        "name": "Calathea / Maranta (Bright Shade)",
        "min": 35, "opt_min": 60, "opt_max": 110, "max": 150,
        "dli_opt": "3 - 5"
    },
    "sansevieria": {
        "name": "Sansevieria / Snake Plant / ZZ Plant",
        "min": 25, "opt_min": 45, "opt_max": 100, "max": 180,
        "dli_opt": "2 - 5"
    },
    "succulents": {
        "name": "Succulents / Cacti",
        "min": 250, "opt_min": 350, "opt_max": 650, "max": 900,
        "dli_opt": "14 - 25"
    },
    "herbs": {
        "name": "Culinary Herbs / Indoor Garden",
        "min": 180, "opt_min": 260, "opt_max": 500, "max": 700,
        "dli_opt": "12 - 22"
    }
}

# -----------------------------------------------------------------------------
# Commercial LED Presets
# -----------------------------------------------------------------------------
LAMP_PRESETS = {
    "doc35": {
        "name": "35W E27 120° Model",
        "power_w": 35.0,
        "efficacy_lm_w": 100.0,
        "beam_angle_deg": 120.0,
        "optical_eff": 1.0,
        "k_conv": 0.0150
    },
    "sansi36": {
        "name": "Sansi 36W Grow Bulb (60° TIR Lenses)",
        "power_w": 36.0,
        "efficacy_lm_w": 75.0,
        "beam_angle_deg": 60.0,
        "optical_eff": 0.41,
        "k_conv": 0.0190
    },
    "bulb15": {
        "name": "Home LED 15W (120° Diffuse)",
        "power_w": 15.0,
        "efficacy_lm_w": 95.0,
        "beam_angle_deg": 120.0,
        "optical_eff": 1.0,
        "k_conv": 0.0150
    },
    "spot8": {
        "name": "GU10 Spot 8W (38° Parabolic Reflector)",
        "power_w": 8.0,
        "efficacy_lm_w": 90.0,
        "beam_angle_deg": 38.0,
        "optical_eff": 0.65,
        "k_conv": 0.0150
    },
    "board65": {
        "name": "Quantum Board 65W (Samsung LM301H)",
        "power_w": 65.0,
        "efficacy_lm_w": 195.0,
        "beam_angle_deg": 120.0,
        "optical_eff": 0.95,
        "k_conv": 0.0190
    },
    "strip20": {
        "name": "LED Grow Strip 20W (120°)",
        "power_w": 20.0,
        "efficacy_lm_w": 100.0,
        "beam_angle_deg": 120.0,
        "optical_eff": 0.90,
        "k_conv": 0.0160
    }
}

# -----------------------------------------------------------------------------
# Core Physics Engine
# -----------------------------------------------------------------------------
def calculate_photometrics(
    power_w: float = 35.0,
    distance_z_m: float = 0.30,
    offset_r_m: float = 0.0,
    efficacy_lm_w: float = 100.0,
    beam_angle_deg: float = 120.0,
    optical_eff: float = 1.0,
    k_conv: float = 0.0150,
    photoperiod_hours: float = 12.0,
    kwh_cost_eur: float = 0.28,
    target_plane: str = "horizontal"  # "horizontal" or "normal"
) -> Dict[str, Any]:
    """
    Computes electro-optical, photometric, radiometric, and electrical metrics
    from first principles.
    """
    # 1. Total luminous flux (Lumens)
    phi_v = power_w * efficacy_lm_w

    # 2. Conical solid angle (Steradians)
    theta_rad = math.radians(beam_angle_deg)
    omega = 2.0 * math.pi * (1.0 - math.cos(theta_rad / 2.0))

    # 3. Peak on-axis luminous intensity (Candela)
    i_v = (phi_v / omega) * optical_eff

    # 4. Geometry and ray length
    z = max(0.01, distance_z_m)
    r = abs(offset_r_m)
    d = math.sqrt(z * z + r * r)
    cos_alpha = z / d
    alpha_deg = math.degrees(math.acos(cos_alpha))

    # Check if target is inside the emission cone
    half_beam_deg = beam_angle_deg / 2.0
    inside_cone = alpha_deg <= half_beam_deg
    beam_factor = 1.0
    if alpha_deg > half_beam_deg:
        delta_deg = alpha_deg - half_beam_deg
        # Smooth quadratic drop over 10 degrees outside the beam angle
        beam_factor = max(0.0, 1.0 - delta_deg / 10.0) ** 2.0

    # 5. Illuminance (Lux)
    # Inverse square law with planar projection
    effective_intensity = i_v * beam_factor
    direct_lux = effective_intensity / (d * d)
    if target_plane == "horizontal":
        lux = direct_lux * cos_alpha
    else:
        lux = direct_lux

    # 6. PPFD (µmol m⁻² s⁻¹)
    ppfd = lux * k_conv

    # 7. DLI (Daily Light Integral in mol m⁻² day⁻¹)
    # DLI = PPFD * (hours * 3600) * 1e-6
    dli = ppfd * photoperiod_hours * 3600.0 * 1e-6

    # 8. Electricity consumption and monthly cost
    kwh_per_month = power_w * photoperiod_hours * 30.5 / 1000.0
    cost_per_month = kwh_per_month * kwh_cost_eur

    # 9. Lighted spot footprint at distance z
    beam_radius_at_z = z * math.tan(math.radians(half_beam_deg))
    beam_area_at_z = math.pi * (beam_radius_at_z ** 2)

    return {
        "power_w": power_w,
        "distance_z_cm": z * 100.0,
        "offset_r_cm": r * 100.0,
        "total_distance_d_cm": d * 100.0,
        "alpha_deg": alpha_deg,
        "inside_cone": inside_cone,
        "lumen_total": phi_v,
        "solid_angle_sr": omega,
        "candela": i_v,
        "lux": lux,
        "ppfd": ppfd,
        "dli": dli,
        "kwh_per_month": kwh_per_month,
        "cost_eur_per_month": cost_per_month,
        "beam_radius_cm": beam_radius_at_z * 100.0,
        "beam_area_m2": beam_area_at_z,
        "target_plane": target_plane
    }

def evaluate_plant_compatibility(ppfd: float, plant_key: str) -> Dict[str, Any]:
    """Evaluates whether the calculated PPFD is suitable for a given plant."""
    if plant_key not in PLANT_PROFILES:
        return {"status": "Unknown", "color": "white"}
    prof = PLANT_PROFILES[plant_key]
    if ppfd < prof["min"]:
        verdict = "❄️ Too Low (Etiolation / Decline Risk)"
    elif ppfd < prof["opt_min"]:
        verdict = "🌱 Low / Maintenance (Slow Growth)"
    elif ppfd <= prof["opt_max"]:
        verdict = "🌿 Optimal Vigorous Growth"
    elif ppfd <= prof["max"]:
        verdict = "⚡ High (Requires abundant water & nutrients)"
    else:
        verdict = "🔥 Excessive (Risk of Scorch & Photoinhibition)"
    return {
        "plant": prof["name"],
        "target_opt": f"{prof['opt_min']} - {prof['opt_max']} µmol m⁻² s⁻¹",
        "verdict": verdict
    }

# -----------------------------------------------------------------------------
# CLI Interface
# -----------------------------------------------------------------------------
def main():
    parser = argparse.ArgumentParser(
        description="PPFD & Photobiological Plant Lighting Calculator"
    )
    parser.add_argument("--preset", choices=list(LAMP_PRESETS.keys()), help="Commercial lamp preset")
    parser.add_argument("--plant", choices=list(PLANT_PROFILES.keys()), default="monstera", help="Plant species target")
    parser.add_argument("-w", "--power", type=float, help="Electrical power in Watts (P_el)")
    parser.add_argument("-z", "--distance", type=float, default=0.30, help="Vertical distance z in meters (default: 0.30m / 30cm)")
    parser.add_argument("-r", "--offset", type=float, default=0.0, help="Lateral offset r in meters (default: 0.0m)")
    parser.add_argument("--efficacy", type=float, help="Luminous efficacy in lm/W (default: 100)")
    parser.add_argument("--beam", type=float, help="Beam angle in degrees (default: 120)")
    parser.add_argument("--opt-eff", type=float, help="Optical confinement efficiency (0.1 to 1.0, default: 1.0)")
    parser.add_argument("--kconv", type=float, help="Conversion factor Lux to PPFD (default: 0.0150)")
    parser.add_argument("--hours", type=float, default=12.0, help="Photoperiod hours/day (default: 12h)")
    parser.add_argument("--kwh-price", type=float, default=0.28, help="Electricity price in €/kWh (default: 0.28)")
    parser.add_argument("--plane", choices=["horizontal", "normal"], default="horizontal", help="Target surface orientation")

    args = parser.parse_args()

    # Load defaults or preset
    p_power = 35.0
    p_eff = 100.0
    p_beam = 120.0
    p_opteff = 1.0
    p_kconv = 0.0150

    if args.preset:
        pre = LAMP_PRESETS[args.preset]
        p_power = pre["power_w"]
        p_eff = pre["efficacy_lm_w"]
        p_beam = pre["beam_angle_deg"]
        p_opteff = pre["optical_eff"]
        p_kconv = pre["k_conv"]

    if args.power is not None: p_power = args.power
    if args.efficacy is not None: p_eff = args.efficacy
    if args.beam is not None: p_beam = args.beam
    if args.opt_eff is not None: p_opteff = args.opt_eff
    if args.kconv is not None: p_kconv = args.kconv

    res = calculate_photometrics(
        power_w=p_power,
        distance_z_m=args.distance,
        offset_r_m=args.offset,
        efficacy_lm_w=p_eff,
        beam_angle_deg=p_beam,
        optical_eff=p_opteff,
        k_conv=p_kconv,
        photoperiod_hours=args.hours,
        kwh_cost_eur=args.kwh_price,
        target_plane=args.plane
    )

    compat = evaluate_plant_compatibility(res["ppfd"], args.plant)

    print("=" * 64)
    print("🌱 PPFD & Photobiological Plant Lighting Calculator")
    print("=" * 64)
    print(f" Lamp Config        : {p_power:.1f}W | {p_eff:.0f} lm/W | beam={p_beam:.0f}° (opt_eff={p_opteff*100:.0f}%)")
    print(f" Target Position    : z = {res['distance_z_cm']:.1f} cm, r = {res['offset_r_cm']:.1f} cm (d = {res['total_distance_d_cm']:.1f} cm, angle = {res['alpha_deg']:.1f}°)")
    print(f" Plane Mode         : {res['target_plane'].capitalize()}")
    print("-" * 64)
    print(f" 🌟 PPFD             : {res['ppfd']:.2f} µmol m⁻² s⁻¹")
    print(f" ☀️ Daily DLI       : {res['dli']:.2f} mol m⁻² day⁻¹ ({args.hours:.1f}h photoperiod)")
    print(f" 💡 Illuminance      : {res['lux']:.1f} Lux")
    print(f" 🔆 Total Flux       : {res['lumen_total']:.0f} Lumens")
    print(f" 🔦 Peak Intensity   : {res['candela']:.1f} Candela (cd)")
    print(f" 📐 Solid Angle      : {res['solid_angle_sr']:.3f} sr")
    print(f" ⚡ Energy Cost      : {res['kwh_per_month']:.1f} kWh/mo (~{res['cost_eur_per_month']:.2f} €/mo @ {args.hours:.1f}h/day)")
    print("-" * 64)
    print(f" 🌿 Plant Profile    : {compat['plant']}")
    print(f"    Target Optimal   : {compat['target_opt']}")
    print(f"    Verdict          : {compat['verdict']}")
    print("=" * 64)

if __name__ == "__main__":
    main()
