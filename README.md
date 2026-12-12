# 🌱 PPFD & LED Grow Light Simulator

Estimate **photosynthetic photon flux density (PPFD)**, **daily light integral (DLI)**, illuminance and energy use from a light-emitting diode (LED) lamp. The simulator covers direct light in the 400–700 nm band. It estimates photons incident on a sensor, **not** photons absorbed by leaves, plant growth or injury.

Use it to compare positions and lamp configurations. It is not a calibrated meter. Sunlight, room reflections, shadows, canopy attenuation, temperature and time-dependent output are not modeled. No percentage accuracy is claimed for commercial products.

## Run the simulator

- **Browser, English or Italian:** open `index.html` directly or run `python3 -m http.server 8080 --bind 127.0.0.1` and visit `http://127.0.0.1:8080/`. There is no build step. Calculations work offline; typesetting the equations with KaTeX uses an external content delivery network.
- **Static hosting:** publish `index.html`, `physics.js` and `i18n.js` together in the same directory. Include `led-ppfd.html` for the alternative entry point and `playground-i18n.js` for the legacy localization path. A shared link needs a public base address to work on another device.
- **Python:** `ppfd_model.py` uses only the standard library. Coordinates are in **metres** in Python and **centimetres** in the browser. `--distance` is vertical height, not slant distance. Its command-line default is 0.30 m for every preset; the web presets set their own initial heights.

```sh
python3 ppfd_model.py --distance 0.30 --offset 0.30
python3 ppfd_model.py --preset sansi10 --distance 0.3048
python3 ppfd_model.py --preset sansi36 --distance 0.3048
python3 ppfd_model.py --preset board65 --distance 0.45 --hours 16 --plant ficus
python3 ppfd_model.py --power 35 --efficacy 100 --beam 120 --opt-eff 1 --kconv 0.015 --geometry point --plane horizontal
python3 ppfd_model.py --help
```

### Personal presets

**Create preset** opens a numeric editor initialized from the current setup. Start from any example or a saved configuration. Set the lamp, receiver position and orientation, hours and plant profile (including custom PPFD limits). The preview uses the same direct-light model as the simulator. Save to apply, or cancel to leave the simulation unchanged. Use **Edit** to update, rename or delete a personal preset. Built-in examples cannot be overwritten.

Personal presets are stored in this browser for this site, not in an account. Clearing site data removes them. With local files, storage can be separate for each file; when storage is unavailable, the app warns that changes last only for this page session. Share links carry the numerical setup and plant selection, never the saved name or the rest of the library. A recipient can save the shared setup under a new name. The Python tool includes the built-in examples, not browser storage.

### Reading the views

- **Section:** move the sensor vertically ($z$) or sideways ($r$). The cone, plant and particles are illustrations; the labeled contours sample PPFD. There is still light beyond the drawn cone.
- **Map:** a 120 × 120 cm square sampled every centimetre at the selected height. The marker slides along the central horizontal line. The circles mark distances, not equal illumination. A strip runs along the horizontal axis. Colors show fixed PPFD intervals, not plant suitability.
- **Curve:** the green line is on axis; the dashed line uses the selected lateral offset. Values above the displayed scale are clipped, not capped in the calculation. The shaded target is for instantaneous PPFD only.
- **Orientation:** horizontal models a shelf. Facing center rotates the receiver toward the center of the lamp **at each position**. That map does not represent a single flat tilted shelf.

The 11 plant profiles are illustrative comparison bands, not experimentally validated species requirements. The app compares PPFD and DLI separately using unrounded values, with inclusive endpoints. A value just below 6 that would round to 6.00 is shown as `<6`. Different schedules with equal DLI are not necessarily biologically equivalent.

The height button searches **on axis** from 5 to 120 cm in 0.5 cm steps. It keeps heights meeting both bands and chooses the PPFD nearest the midpoint of the feasible intensity interval. It resets the lateral offset to zero. A disabled button means no solution on that grid, not necessarily no solution between samples. A custom target constrains PPFD only.

## Optical model

### From power to a normalized angular distribution

Electrical power $P$ times luminous efficacy $\eta_v$ gives total luminous flux $\Phi_v=P\eta_v$ in lumens. The fraction $f$ going into the **entire forward hemisphere** sets $\Phi_f=f\Phi_v$. Do not apply a second loss factor if the specified flux already refers to the forward output.

The beam angle $\theta$ is the **full width at half maximum (FWHM)** of luminous intensity, not a hard cutoff or the width of the half-illuminance region on a shelf. For $0<\theta<180^\circ$ and forward emission angle $0\leq\alpha\leq\pi/2$:

$$
m=\frac{\ln(1/2)}{\ln(\cos(\theta/2))},\qquad
I_v(\alpha)=\frac{(m+1)\Phi_f}{2\pi}\cos^m\alpha.
$$

Thus $2\pi\int_0^{\pi/2}I_v(\alpha)\sin\alpha\,d\alpha=\Phi_f$. The geometric solid angle $2\pi(1-\cos(\theta/2))$ describes the cone only. Its share of forward flux is $1-\cos^{m+1}(\theta/2)$, or 75% for a 120° Lambertian emitter.

`--opt-eff` (Python `optical_eff`) and `opt` in version 2 links now mean $f$, not the old cone confinement. The app recalculates legacy links assuming full forward emission and recognizes the old SANSI, panel and strip settings. Old results are not preserved. Recheck custom optical settings before sharing a new link.

### Projection and geometry

For ray length $d$ in metres and incidence angle $\beta$ relative to the receiver normal, the illuminance in lux is

$$
E_v=\frac{I_v(\alpha)\max(0,\cos\beta)}{d^2}.
$$

For a point over a horizontal plane, $d^2=z^2+r^2$ and $\cos\alpha=\cos\beta=z/d$. At 120°, $m=1$ and $E_v=(\Phi_f/\pi)z^2/(z^2+r^2)^2$. For the 35 W example at 30 cm height, moving 30 cm sideways therefore reduces PPFD from 185.68 to 46.42 µmol m⁻² s⁻¹.

- `point`: use only when distance is large compared with the emitting area. Very short distances can yield unrealistically high peaks.
- `panel`: a nominal 30 × 30 cm area with 12 × 12 equal emitters.
- `strip`: a nominal 60 cm line with 24 equal emitters.

The arrays place one emitter at each cell center on a 2.5 cm pitch. Contributions are summed with individual distances and angles, one common receiver normal and equal shares of total flux. They are illustrative layouts, not measured fixtures. The peak intensity is a far-field quantity. Python's `inside_cone`, `beam_radius_cm` and `beam_area_m2` describe the geometric reference cone at the center, not the illuminated area of an array.

### From lux to photons and daily exposure

The factor $K$ converts lux to PPFD assuming a direction-independent spectrum. For a known photosynthetic photon flux (PPF) in µmol/s and luminous flux in lumens for the same output, use $K=\mathrm{PPF}/\Phi_v$. Neither wattage nor color temperature uniquely determines $K$. The spectrum buttons are examples.

$$
\mathrm{PPFD}=K E_v,\qquad \mathrm{DLI}=0.0036\,h\,\mathrm{PPFD}.
$$

Here $h$ is hours per day at constant output, PPFD is in µmol m⁻² s⁻¹ and DLI in mol m⁻² day⁻¹. Monthly energy is $30.5\,P h/1000$ in kWh. The browser assumes €0.28/kWh; Python accepts `--kwh-price`.

## Presets and checks

On-axis horizontal **model outputs** at the initial browser heights, full forward flux, 12 hours per day:

| Preset | Geometry | Height (cm) | PPFD (µmol m⁻² s⁻¹) | DLI (mol m⁻² day⁻¹) |
|---|---|---:|---:|---:|
| `doc35` | Point | 30 | 185.68 | 8.02 |
| `sansi36` | Point | 30.48 | 265.58 | 11.47 |
| `sansi10` | Point | 30.48 | 97.91 | 4.23 |
| `bulb15` | Point | 20 | 170.10 | 7.35 |
| `spot8` | Point | 25 | 367.78 | 15.89 |
| `board65` | Panel | 45 | 330.24 | 14.27 |
| `strip20` | Strip | 18 | 138.81 | <6 |
| `bulb9` | Point | 18 | 137.05 | 5.92 |
| `spot20` | Point | 35 | 238.14 | 10.29 |
| `board32` | Panel | 35 | 168.82 | 7.29 |
| `board100` | Panel | 55 | 267.35 | 11.55 |
| `strip10` | Strip | 15 | 93.83 | 4.05 |

SANSI lists PPF 16.8 µmol/s and PPFD 97.91 µmol m⁻² s⁻¹ at 1 ft for the PAR20 10 W [1]. For the BR30 36 W it lists 65.6 µmol/s and 265.58 µmol m⁻² s⁻¹ at 1 ft [2].

We assume the quoted point is on axis at $z_0=0.3048$ m and all PPF is forward. Fitting $m=2\pi z_0^2\,\mathrm{PPFD}_0/\mathrm{PPF}-1$ gives effective widths of 82.94° and 106.06°, respectively. These are **not measured beam angles**. The assumed 900 and 2700 lumens set the lux estimates and derived conversion factors. Agreement at the fitted point is not independent validation of the profile at other heights or offsets. Other presets are illustrative parameter sets.

For a real installation, check several heights and lateral offsets with a calibrated quantum sensor in the modeled orientation. Record the reference plane, lamp output setting and background light. Keep measurements used for fitting separate from those used to evaluate the model.

## Regression tests

Run from the repository root with Python 3 and Node.js. The browser test additionally needs Chrome or Chromium (`CHROME` overrides `google-chrome`). No driver package is needed.

```sh
python3 -B -m unittest -v
node test_browser.cjs
```

`test_physics.py` checks the analytical Lambertian profile, half-intensity angle, integrated forward flux, arrays, fitted points, input limits, command-line behavior, browser model parity and identical entry points. `test_browser.cjs` exercises the actual pages in headless Chrome with the network blocked, including color sampling, daily comparisons, height selection, link restoration and personal preset management. These tests check implementation, not real-lamp accuracy.

## Sources

[1] https://www.sansiled.com/products/par20-10w-led-grow-light-bulb — SANSI — PAR20 10 W
[2] https://www.sansiled.com/products/br30-36w-led-grow-light-bulb — SANSI — BR30 36 W

## License

MIT, as stated in the original project documentation.
