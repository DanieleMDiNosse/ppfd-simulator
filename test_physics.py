"""Independent checks of the lighting model and its browser implementation."""
import json
import math
from pathlib import Path
import subprocess
import sys
from typing import Any
import unittest

from ppfd_model import LAMP_PRESETS, calculate_photometrics as calc


def preset(key):
    return {k: v for k, v in LAMP_PRESETS[key].items() if k != 'name'}


class Photometry(unittest.TestCase):
    def test_horizontal_lambertian(self):
        for r in (0, .15, -.30, .45, .90):
            value = calc(offset_r_m=r)
            self.assertAlmostEqual(value['lux'], 3500 / math.pi * .30**2 / (.30**2 + r*r)**2)
            self.assertAlmostEqual(value['dli'], value['lux'] * .015 * 12 * .0036)

    def test_half_intensity_and_forward_flux(self):
        for angle in (20, 38, 60, 120, 160):
            args: dict[str, Any] = dict(beam_angle_deg=angle, optical_eff=.7, target_plane='normal')
            def intensity(a):
                return calc(**args, distance_z_m=math.cos(a), offset_r_m=math.sin(a))['lux']
            with self.subTest(angle=angle):
                self.assertAlmostEqual(intensity(math.radians(angle/2)) / intensity(0), .5)
                step = math.pi / 2 / 3000
                integral = sum(intensity(a)*math.sin(a) for a in ((i+.5)*step for i in range(3000)))
                self.assertAlmostEqual(2*math.pi*integral*step/3500, .7, delta=2e-6)

    def test_additional_examples(self):
        for key, layout, z, ppfd in [('bulb9', 'point', .18, 137.05),
                                     ('spot20', 'point', .35, 238.14),
                                     ('board32', 'panel', .35, 168.82),
                                     ('board100', 'panel', .55, 267.35),
                                     ('strip10', 'strip', .15, 93.83)]:
            with self.subTest(key=key):
                self.assertIn(key, LAMP_PRESETS)
                result = calc(**preset(key), distance_z_m=z)
                self.assertEqual(result['geometry'], layout)
                self.assertAlmostEqual(result['ppfd'], ppfd, places=2)

    def test_sansi_reference(self):
        for key, flux, center in [('sansi10', 16.8, 97.91), ('sansi36', 65.6, 265.58)]:
            args = preset(key)
            row = calc(**args, distance_z_m=.3048)
            self.assertAlmostEqual(row['lumen_total']*args['k_conv'], flux)
            self.assertAlmostEqual(row['ppfd'], center, places=6)

    def test_extended_emitters(self):
        for key, nx, ny in [('board65', 12, 12), ('strip20', 24, 1)]:
            args = preset(key)
            z, r = .10, .12
            row = calc(**args, distance_z_m=z, offset_r_m=r)
            samples = [((i-(nx-1)/2)*.025, (j-(ny-1)/2)*.025) for i in range(nx) for j in range(ny)]
            expected = sum(z*z/(z*z+(r-x)**2+y*y)**2 for x, y in samples)/len(samples)
            self.assertAlmostEqual(row['lux'], expected * row['lumen_total']/math.pi)
            self.assertLess(calc(**args, distance_z_m=z)['lux'], row['lumen_total']/math.pi/z**2)
            self.assertAlmostEqual(calc(**args, distance_z_m=100)['lux']*100**2/row['candela'], 1, delta=1e-5)

    def test_domain(self):
        for k, v in [('power_w', -1), ('power_w', math.inf), ('beam_angle_deg', 0),
                     ('beam_angle_deg', 180), ('k_conv', math.nan), ('optical_eff', 1.1),
                     ('distance_z_m', 0), ('offset_r_m', math.inf), ('target_plane', 'other'),
                     ('photoperiod_hours', 25), ('efficacy_lm_w', -1), ('kwh_cost_eur', -1)]:
            with self.subTest(key=k, value=v), self.assertRaises(ValueError):
                invalid: dict[str, Any] = {k: v}
                calc(**invalid)
        self.assertEqual(calc(photoperiod_hours=0)['dli'], 0)
        self.assertEqual(calc(power_w=0)['lux'], 0)

    def test_command_line(self):
        bad = subprocess.run([sys.executable, 'ppfd_model.py', '--beam', '0'], capture_output=True, text=True)
        self.assertEqual(bad.returncode, 2)
        self.assertNotIn('Traceback', bad.stderr)
        for hours, verdict in [(4, 'below'), (12, 'within'), (20, 'above')]:
            text = subprocess.check_output([sys.executable, 'ppfd_model.py', '--hours', str(hours)], text=True)
            self.assertIn('DLI: '+verdict, text)
            self.assertNotIn('Vigorous Growth', text)

    def test_rounding_at_boundary(self):
        text = subprocess.check_output([sys.executable, 'ppfd_model.py', '--preset', 'strip20',
                                        '--distance', '.18'], text=True)
        self.assertIn('DLI: below', text)
        self.assertIn('<6 mol', text)

    def test_web_model(self):
        self.assertTrue(Path('physics.js').exists(), 'Browser needs a shared field evaluator')
        code = '''const {model, presets} = require('./physics.js');
        const rows = [];
        for (const [key, params] of Object.entries(presets)) {
          for (const plane of ['horizontal','normal']) {
            const light = model(params, plane);
            for (const [z,r] of [[5,0],[30,30],[25,40],[30.48,0],[120,-60],[8,12]])
              rows.push([key, plane, z,r, light.ppfd(z,r),light.lux(z,r)]);
          }
        }
        console.log(JSON.stringify(rows));'''
        rows = json.loads(subprocess.check_output(['node', '-e', code], text=True))
        self.assertEqual({row[0] for row in rows}, set(LAMP_PRESETS))
        self.assertEqual(len(rows), len(LAMP_PRESETS)*2*6)
        for key, plane, z, r, ppfd, lux in rows:
            ref = calc(**preset(key), target_plane=plane, distance_z_m=z/100, offset_r_m=r/100)
            self.assertAlmostEqual(ref['ppfd'], ppfd, places=7)
            self.assertAlmostEqual(ref['lux'], lux, places=6)

    def test_entry_points(self):
        for a,b in [('index.html','led-ppfd.html'),('i18n.js','playground-i18n.js')]:
            self.assertEqual(Path(a).read_bytes(), Path(b).read_bytes())
        text = Path('index.html').read_text()
        for claim in ['3–5%', 'perfectly validating', 'Math.pow(1.0 - delta', 'Optimal Vigorous Growth']:
            self.assertNotIn(claim, text, msg=claim)


if __name__ == '__main__':
    unittest.main()
