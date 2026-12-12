// All browser views sample this same direct-light field. Public coordinates: cm.
const Lighting = (() => {
  const grids = {point: [1, 1], panel: [12, 12], strip: [24, 1]};

  function lamp(powerW, efficacyLmW, beamAngleDeg, kConv, targetZCm, geometry = 'point') {
    return {powerW, efficacyLmW, beamAngleDeg, kConv, targetZCm, geometry, forward: 1};
  }

  function sansi(watts, efficacy, ppf, center) {
    // Single effective lobe fitted to catalog PPF and on-axis PPFD at one foot.
    const m = 2 * Math.PI * center * .3048 ** 2 / ppf - 1;
    return lamp(watts, efficacy, 360 / Math.PI * Math.acos(.5 ** (1 / m)),
                ppf / (watts * efficacy), 30.48);
  }

  const presets = {
    doc35: lamp(35, 100, 120, .015, 30),
    sansi36: sansi(36, 75, 65.6, 265.58),
    sansi10: sansi(10, 90, 16.8, 97.91),
    bulb15: lamp(15, 95, 120, .015, 20),
    spot8: lamp(8, 90, 38, .015, 25),
    board65: lamp(65, 195, 120, .019, 45, 'panel'),
    strip20: lamp(20, 100, 120, .016, 18, 'strip'),
    // Illustrative examples, not measured product specifications.
    bulb9: lamp(9, 100, 120, .0155, 18),
    spot20: lamp(20, 105, 60, .015, 35),
    board32: lamp(32, 140, 120, .018, 35, 'panel'),
    board100: lamp(100, 155, 120, .018, 55, 'panel'),
    strip10: lamp(10, 110, 120, .016, 15, 'strip'),
  };

  function model({powerW, efficacyLmW, beamAngleDeg, kConv, forward, geometry}, plane) {
    if (![powerW, efficacyLmW, beamAngleDeg, kConv, forward].every(Number.isFinite) ||
        powerW < 0 || efficacyLmW <= 0 || kConv <= 0 || forward < 0 || forward > 1 ||
        beamAngleDeg <= 0 || beamAngleDeg >= 180 || !Object.hasOwn(grids, geometry) ||
        !['horizontal', 'normal'].includes(plane)) throw new RangeError('Invalid source or plane');
    const [nx, ny] = grids[geometry];
    const half = beamAngleDeg * Math.PI / 360;
    const m = beamAngleDeg === 120 ? 1 : Math.log(.5) / Math.log(Math.cos(half));
    const lumen = powerW * efficacyLmW;
    const candela = lumen * forward * (m + 1) / (2 * Math.PI);
    const omega = 2 * Math.PI * (1 - Math.cos(half));
    const scale = 10000 * candela / (nx * ny); // inverse squared cm to inverse squared m
    if (!Number.isFinite(scale) || !Number.isFinite(scale * kConv)) throw new RangeError('Invalid intensity');
    const horizontal = plane === 'horizontal';

    function lux(z, x = 0, y = 0) {
      if (!(z > 0) || !Number.isFinite(z) || !Number.isFinite(x) || !Number.isFinite(y)) {
        throw new RangeError('Invalid coordinates');
      }
      const d = horizontal ? 0 : Math.sqrt(z*z + x*x + y*y);
      let sum = 0;
      for (let i = 0; i < nx; i++) {
        const dx = x - (i - (nx - 1)/2) * 2.5;
        for (let j = 0; j < ny; j++) {
          const dy = y - (j - (ny - 1)/2) * 2.5;
          const path2 = z*z + dx*dx + dy*dy;
          if (horizontal && m === 1) {
            sum += z*z / (path2 * path2);
          } else {
            const path = Math.sqrt(path2);
            // One receiver normal points at the center, not at each individual emitter.
            const projection = horizontal ? z/path : Math.max(0, (z*z + x*dx + y*dy)/(d*path));
            sum += (z/path) ** m * projection / path2;
          }
        }
      }
      return sum * scale;
    }
    const ppfd = (z, x, y) => lux(z, x, y) * kConv;
    return {lux, ppfd, lumen, candela, omega, m, forwardPPF: lumen * forward * kConv};
  }

  return {model, presets};
})();
if (typeof module !== 'undefined') module.exports = Lighting;
