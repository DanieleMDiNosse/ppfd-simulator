#!/usr/bin/env python3
"""
PPFD & Photobiological Lighting Model for Indoor Plants
=======================================================
Direct-light model for point sources and regular arrays estimating
PPFD (Photosynthetic Photon Flux Density), DLI (Daily Light Integral),
illuminance (Lux), and operating costs from commercial LED parameters.

Author: Daniele M Di Nosse
"""

import math
import argparse
from typing import Dict, Any, Optional

# -----------------------------------------------------------------------------
# Illustrative guide bands (PPFD in µmol m⁻² s⁻¹)
# -----------------------------------------------------------------------------
PLANT_PROFILES: Dict[str, Dict[str, Any]] = {
    "monstera": {
        "name": "Monstera deliciosa / Borsigiana",
        "min": 80, "opt_min": 120, "opt_max": 250, "max": 350,
        "dli_opt": (6, 12)
    },
    "pothos": {
        "name": "Pothos / Epipremnum aureum",
        "min": 40, "opt_min": 70, "opt_max": 160, "max": 220,
        "dli_opt": (4, 8)
    },
    "philodendron": {
        "name": "Philodendron (Birkin, Micans, etc.)",
        "min": 60, "opt_min": 90, "opt_max": 180, "max": 260,
        "dli_opt": (5, 9)
    },
    "strelitzia": {
        "name": "Strelitzia (Bird of Paradise)",
        "min": 150, "opt_min": 250, "opt_max": 550, "max": 750,
        "dli_opt": (12, 20)
    },
    "anthurium": {
        "name": "Anthurium (andraeanum / clarinervium)",
        "min": 60, "opt_min": 90, "opt_max": 200, "max": 280,
        "dli_opt": (5, 10)
    },
    "begonia": {
        "name": "Begonia (maculata / rex)",
        "min": 50, "opt_min": 80, "opt_max": 180, "max": 250,
        "dli_opt": (4, 8)
    },
    "ficus": {
        "name": "Ficus elastica / Ficus lyrata",
        "min": 140, "opt_min": 200, "opt_max": 420, "max": 550,
        "dli_opt": (10, 18)
    },
    "calathea": {
        "name": "Calathea / Maranta (Bright Shade)",
        "min": 35, "opt_min": 60, "opt_max": 110, "max": 150,
        "dli_opt": (3, 5)
    },
    "sansevieria": {
        "name": "Sansevieria / Snake Plant / ZZ Plant",
        "min": 25, "opt_min": 45, "opt_max": 100, "max": 180,
        "dli_opt": (2, 5)
    },
    "succulents": {
        "name": "Succulents / Cacti",
        "min": 250, "opt_min": 350, "opt_max": 650, "max": 900,
        "dli_opt": (14, 25)
    },
    "herbs": {
        "name": "Culinary Herbs / Indoor Garden",
        "min": 180, "opt_min": 260, "opt_max": 500, "max": 700,
        "dli_opt": (12, 22)
    }
}

# -----------------------------------------------------------------------------
# Commercial LED Presets
# -----------------------------------------------------------------------------
def _sansi(watts, efficacy, ppf, center, bulb):
    # Fit one normalized lobe; neither the beam width nor lumens are measured here.
    exponent = 2 * math.pi * center * .3048**2 / ppf - 1
    return dict(name=f'SANSI {bulb} {watts}W (effective beam)', power_w=watts,
                efficacy_lm_w=efficacy, optical_eff=1., k_conv=ppf / (watts * efficacy),
                beam_angle_deg=2 * math.degrees(math.acos(.5**(1 / exponent))))


LAMP_PRESETS: Dict[str, Dict[str, Any]] = {
    "doc35": {
        "name": "35W E27 120° Model",
        "power_w": 35.0,
        "efficacy_lm_w": 100.0,
        "beam_angle_deg": 120.0,
        "optical_eff": 1.0,
        "k_conv": 0.0150
    },
    "sansi36": _sansi(36, 75, 65.6, 265.58, 'BR30'),
    "sansi10": _sansi(10, 90, 16.8, 97.91, 'PAR20'),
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
        "optical_eff": 1.0,
        "k_conv": 0.0150
    },
    "board65": {
        "name": "65W illustrative panel (30 × 30 cm)",
        "power_w": 65.0,
        "efficacy_lm_w": 195.0,
        "beam_angle_deg": 120.0,
        "geometry": "panel",
        "optical_eff": 1.0,
        "k_conv": 0.0190
    },
    "strip20": {
        "name": "LED Grow Strip 20W (120°)",
        "power_w": 20.0,
        "efficacy_lm_w": 100.0,
        "beam_angle_deg": 120.0,
        "geometry": "strip",
        "optical_eff": 1.0,
        "k_conv": 0.0160
    },
    "bulb9": dict(name="9W warm LED", power_w=9, efficacy_lm_w=100,
                  beam_angle_deg=120, optical_eff=1., k_conv=.0155),
    "spot20": dict(name="20W wide spot", power_w=20, efficacy_lm_w=105,
                   beam_angle_deg=60, optical_eff=1., k_conv=.015),
    "board32": dict(name="32W illustrative panel", power_w=32, efficacy_lm_w=140,
                    beam_angle_deg=120, optical_eff=1., k_conv=.018, geometry="panel"),
    "board100": dict(name="100W illustrative panel", power_w=100, efficacy_lm_w=155,
                     beam_angle_deg=120, optical_eff=1., k_conv=.018, geometry="panel"),
    "strip10": dict(name="10W illustrative strip", power_w=10, efficacy_lm_w=110,
                    beam_angle_deg=120, optical_eff=1., k_conv=.016, geometry="strip"),
}

# -----------------------------------------------------------------------------
# Core Physics Engine
# -----------------------------------------------------------------------------
# Illustrative layouts: equal emitters on a 25 mm pitch, centered in each cell.
GRIDS = {"point": (1, 1), "panel": (12, 12), "strip": (24, 1)}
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
    target_plane: str = "horizontal",
    geometry: str = "point",
) -> Dict[str, Any]:
    """Direct component at (r, 0, z); 'normal' faces the array center.

    optical_eff is the fraction emitted into the entire forward hemisphere.
    The beam angle is the full width at half peak intensity, not a cutoff.
    """
    numbers = (power_w, distance_z_m, offset_r_m, efficacy_lm_w, beam_angle_deg,
               optical_eff, k_conv, photoperiod_hours, kwh_cost_eur)
    if not all(type(v) in (float, int) and math.isfinite(v) for v in numbers):
        raise ValueError("All numeric inputs must be finite real numbers")
    if power_w < 0 or efficacy_lm_w <= 0 or k_conv <= 0 or kwh_cost_eur < 0:
        raise ValueError("Power and price must be nonnegative; efficacy and conversion positive")
    if not 0 <= optical_eff <= 1 or not 0 <= photoperiod_hours <= 24:
        raise ValueError("Forward fraction must be in [0,1] and hours in [0,24]")
    if distance_z_m <= 0 or not 0 < beam_angle_deg < 180:
        raise ValueError("Require positive height and 0 < beam angle < 180 degrees")
    if target_plane not in ('horizontal', 'normal') or geometry not in GRIDS:
        raise ValueError("Unknown target plane or source geometry")

    phi_v = power_w * efficacy_lm_w
    half_beam_deg = beam_angle_deg / 2
    half_angle = math.radians(half_beam_deg)
    omega = 4 * math.pi * math.sin(half_angle / 2)**2
    if not omega or math.cos(half_angle) == 1:
        raise ValueError("Beam too narrow to resolve")
    exponent = math.log(.5) / math.log(math.cos(half_angle))
    i_v = phi_v * optical_eff * (exponent + 1) / (2 * math.pi)
    z, r = distance_z_m, abs(offset_r_m)
    d = math.hypot(z, r)
    alpha_deg = math.degrees(math.atan2(r, z))
    inside_cone = alpha_deg <= half_beam_deg
    nx, ny = GRIDS[geometry]
    lux = 0.
    for i in range(nx):
        dx = r - (i - (nx - 1) / 2) * .025
        for j in range(ny):
            dy = (j - (ny - 1) / 2) * .025
            path = math.hypot(z, dx, dy)
            emission = z / path
            # A single receiver normal for all rays, clipped at its back side.
            incidence = emission if target_plane == 'horizontal' else max(
                0., (r / d) * (dx / path) + (z / d) * emission)
            lux += (i_v / (nx * ny)) * emission**exponent * incidence / path / path
    # 6. PPFD (µmol m⁻² s⁻¹)
    ppfd = lux * k_conv

    # 7. DLI (Daily Light Integral in mol m⁻² day⁻¹)
    # DLI = PPFD * (hours * 3600) * 1e-6
    dli = ppfd * photoperiod_hours * 3600.0 * 1e-6

    # 8. Electricity consumption and monthly cost
    kwh_per_month = power_w * photoperiod_hours * 30.5 / 1000.0
    cost_per_month = kwh_per_month * kwh_cost_eur

    # Geometric half-intensity cone from the center, not a cut-off or array footprint.
    beam_radius_at_z = z * math.tan(math.radians(half_beam_deg))
    beam_area_at_z = math.pi * beam_radius_at_z * beam_radius_at_z
    if not all(map(math.isfinite, (d*100, i_v, lux, ppfd, dli, kwh_per_month,
                                   cost_per_month, beam_area_at_z))):
        raise ValueError("Inputs exceed the model's numerical range")

    return {
        "geometry": geometry,
        "forward_ppf": phi_v * optical_eff * k_conv,
        "beam_exponent": exponent,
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

def evaluate_plant_compatibility(ppfd: float, plant_key: str,
                                 dli: Optional[float] = None) -> Dict[str, Any]:
    """Compare to illustrative bands, without inferring plant growth."""
    if plant_key not in PLANT_PROFILES:
        return {"status": "Unknown", "color": "white"}
    prof = PLANT_PROFILES[plant_key]

    def compare(value, low, high):
        if not math.isfinite(value) or value < 0:
            raise ValueError("Light levels must be finite and nonnegative")
        return "below" if value < low else "above" if value > high else "within"

    verdict = "PPFD: " + compare(ppfd, prof['opt_min'], prof['opt_max'])
    if dli is not None:
        verdict += "; DLI: " + compare(dli, *prof['dli_opt'])
    return {
        "plant": prof["name"],
        "target_opt": f"{prof['opt_min']}–{prof['opt_max']} µmol m⁻² s⁻¹; "
                      f"{prof['dli_opt'][0]}–{prof['dli_opt'][1]} mol m⁻² day⁻¹",
        "verdict": verdict
    }

# -----------------------------------------------------------------------------
# CLI Interface
# -----------------------------------------------------------------------------
def _display_level(value, limits):
    """Keep a rounded value from contradicting its unrounded band comparison."""
    text = f"{value:.2f}"
    low, high = limits
    if value < low <= float(text):
        return f"<{low}"
    if value > high >= float(text):
        return f">{high}"
    return "<0.01" if value > 0 and float(text) == 0 else text


def main():
    parser = argparse.ArgumentParser(
        description="PPFD & Photobiological Plant Lighting Calculator"
    )
    parser.add_argument("--preset", choices=list(LAMP_PRESETS.keys()), help="Lamp example")
    parser.add_argument("--plant", choices=list(PLANT_PROFILES.keys()), default="monstera", help="Plant species target")
    parser.add_argument("-w", "--power", type=float, help="Electrical power in Watts (P_el)")
    parser.add_argument("-z", "--distance", type=float, default=0.30, help="Vertical distance z in meters (default: 0.30m / 30cm)")
    parser.add_argument("-r", "--offset", type=float, default=0.0, help="Lateral offset r in meters (default: 0.0m)")
    parser.add_argument("--efficacy", type=float, help="Luminous efficacy in lm/W (default: 100)")
    parser.add_argument("--beam", type=float, help="Beam angle in degrees (default: 120)")
    parser.add_argument("--opt-eff", type=float, help="Forward hemisphere fraction (0 to 1)")
    parser.add_argument("--geometry", choices=list(GRIDS), help="Source layout (pitch 25 mm)")
    parser.add_argument("--kconv", type=float, help="Conversion factor Lux to PPFD (default: 0.0150)")
    parser.add_argument("--hours", type=float, default=12.0, help="Photoperiod hours/day (default: 12h)")
    parser.add_argument("--kwh-price", type=float, default=0.28, help="Electricity price in €/kWh (default: 0.28)")
    parser.add_argument("--plane", choices=["horizontal", "normal"], default="horizontal", help="Target surface orientation")

    args = parser.parse_args()

    pre = LAMP_PRESETS[args.preset or 'doc35']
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

    try:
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
            target_plane=args.plane,
            geometry=args.geometry or pre.get('geometry', 'point'),
        )
    except (ValueError, OverflowError) as error:
        parser.error(str(error))
    compat = evaluate_plant_compatibility(res["ppfd"], args.plant, res["dli"])

    profile = PLANT_PROFILES[args.plant]
    ppfd_text = _display_level(res['ppfd'], (profile['opt_min'], profile['opt_max']))
    dli_text = _display_level(res['dli'], profile['dli_opt'])
    print("=" * 64)
    print("🌱 PPFD & Photobiological Plant Lighting Calculator")
    print("=" * 64)
    print(f" Lamp Config        : {p_power:.1f}W | {p_eff:.0f} lm/W | beam={p_beam:.2f}° (forward={p_opteff*100:.0f}%)")
    print(f" Target Position    : z = {res['distance_z_cm']:.2f} cm, r = {res['offset_r_cm']:.2f} cm (d = {res['total_distance_d_cm']:.2f} cm, angle = {res['alpha_deg']:.1f}°)")
    print(f" Plane / geometry   : {res['target_plane']} / {res['geometry']}")
    print(f" Forward PPF        : {res['forward_ppf']:.2f} µmol/s")
    print(" Direct estimate only; assumed spectrum/layout. Point approximation requires far field.")
    if args.preset in ('sansi36', 'sansi10'):
        print(" SANSI base preset: effective beam fitted to catalog PPF and center at 1 ft.")
    print("-" * 64)
    print(f" 🌟 PPFD             : {ppfd_text} µmol m⁻² s⁻¹")
    print(f" ☀️ DLI             : {dli_text} mol m⁻² day⁻¹ ({args.hours:.1f}h photoperiod)")
    print(f" 💡 Illuminance      : {res['lux']:.1f} Lux")
    print(f" 🔆 Total Flux       : {res['lumen_total']:.0f} Lumens")
    print(f" 🔦 Far-field peak   : {res['candela']:.1f} Candela (cd)")
    print(f" 📐 Beam solid angle : {res['solid_angle_sr']:.3f} sr")
    print(f" ⚡ Energy Cost      : {res['kwh_per_month']:.1f} kWh/mo (~{res['cost_eur_per_month']:.2f} €/mo @ {args.hours:.1f}h/day)")
    print("-" * 64)
    print(f" 🌿 Plant Profile    : {compat['plant']}")
    print(f"    Guide bands      : {compat['target_opt']}")
    print(f"    Band comparison  : {compat['verdict']}")
    print("=" * 64)

if __name__ == "__main__":
    main()
