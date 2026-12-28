// Shared device presets and the minimum object size model of the Minimum Object Size calculator
// (on-device-applications/field-evaluation.md) and the Mounting Simulator (simulation/mounting-simulator.md).
// Exposed as window.SickObjectSizeModel; load before object-size-calculator.js and mounting-simulator.js.
(() => {
  const RAD = Math.PI / 180;

  // picoScan150 Dynamic Sensing Profiles and their typical scanning ranges at
  // 10 klx: [10 % remission, 90 % remission, reflector] in m.
  const pico = (profiles, ranges) =>
    profiles.map((index) => ({ ...PICO_PROFILES[index - 1], range: ranges[index - 1] }));
  // hz: scan frequency of the profile (picoScan150 operating instructions, Dynamic Sensing Profiles).
  const PICO_PROFILES = [
    { label: "Profile 1: 15 Hz, 0.5°", h: 0.5, hz: 15 },
    { label: "Profile 2: 15 Hz, 0.333°", h: 1 / 3, hz: 15 },
    { label: "Profile 3: 20 Hz, 0.1°", h: 0.1, hz: 20 },
    { label: "Profile 4: 20 Hz, 0.25°", h: 0.25, hz: 20 },
    { label: "Profile 5: 25 Hz, 0.25°", h: 0.25, hz: 25 },
    { label: "Profile 6: 30 Hz, 0.1°", h: 0.1, hz: 30 },
    { label: "Profile 7: 40 Hz, 0.25°", h: 0.25, hz: 40 },
    { label: "Profile 8: 50 Hz, 0.25°", h: 0.25, hz: 50 },
    { label: "Profile 9: 15 Hz, 0.05°", h: 0.05, hz: 15 },
    { label: "Profile 10: 40 Hz, 0.125°", h: 0.125, hz: 40 },
    { label: "Profile 11: 15 Hz, 1°", h: 1, hz: 15 },
  ];
  const PICO_PRIME = [
    [34, 51, 60], [34, 51, 60], [23, 38, 45], [29, 51, 60], [28, 51, 60], [21, 26, 30],
    [25, 47, 60], [23, 44, 55], [21, 21, 25], [21, 26, 30], [34, 51, 60],
  ];
  const PICO_PRO = [
    [40, 75, 60], [40, 75, 60], [27, 45, 45], [34, 65, 60], [33, 62, 60], [25, 30, 30],
    [29, 55, 60], [27, 52, 55], [25, 25, 25], [24, 30, 30], [40, 75, 60],
  ];
  const PICO_CORE = Array(11).fill([12, 25, 25]);
  // picoScan100 horizontal aperture angle 276° (picoScan120 and picoScan150 operating instructions,
  // technical data; picoScan100/index.md). Working range starts at 0.05 m (same source).
  const PICO_FOV = 276;
  const PICO_NEAR_RANGE = 0.05;

  // Use each OI's convention: multiScan tables use tan, picoScan prints arctan,
  // and LRS4000 uses a linear angular-size relation.
  const MULTISCAN100_SIZE = { h: { offset: 0.425, min: 13 }, v: { offset: 0.425, min: 13 } };
  const multiScan100Configs = (vertical) => [
    { label: "0.125°, 2 high-resolution layers", h: 0.125, v: vertical },
    { label: "1°, 14 layers", h: 1, v: vertical },
    { label: "0.25°, 14 layers, interlaced, 5 Hz combined", h: 0.25, v: vertical, interlace: true },
    { label: "0.125°, 14 layers, interlaced, 2.5 Hz combined", h: 0.125, v: vertical, interlace: true },
  ];

  // LRS4000 aperture angle up to 360°; limited to 288° at 0.02°/12.5 Hz and 0.04°/25 Hz (LRS4000 operating
  // instructions 8026337/1VNC/2026-04-30, technical data, footnote 1). Working range 0.2 m ... 300 m (same source).
  const lrsFov = (hz, h) => ((hz === 12.5 && h === 0.02) || (hz === 25 && h === 0.04) ? 288 : 360);

  const DEVICES = {
    LRS4000: {
      label: "LRS4000",
      // Single spot 0.4 mrad × 2.6 mrad; HDDM+ adds the angular resolution.
      divergence: { h: 0.4, v: 2.6, addResolution: true, exit: 7 },
      size: { h: { linear: true, offset: 0, min: 0 }, v: { spotMrad: 2.6, exit: 7 } },
      workingRange: 300,
      nearRange: 0.2,
      fov: 360,
      configs: [
        ...[0.02, 0.04, 0.06, 0.1, 0.12].map((h) => ({ label: `Normal, 12.5 Hz, ${h}°`, h, hz: 12.5, fov: lrsFov(12.5, h), range: [55, 130, null] })),
        ...[0.04, 0.08, 0.12, 0.2, 0.24].map((h) => ({ label: `Normal, 25 Hz, ${h}°`, h, hz: 25, fov: lrsFov(25, h), range: [55, 130, null] })),
        ...[0.04, 0.08, 0.12, 0.24].map((h) => ({ label: `Extended range, 12.5 Hz, ${h}°`, h, hz: 12.5, fov: 360, range: [100, 250, null] })),
        ...[0.08, 0.16, 0.24, 0.48].map((h) => ({ label: `Extended range, 25 Hz, ${h}°`, h, hz: 25, fov: 360, range: [100, 250, null] })),
      ],
    },
    multiScan136: {
      label: "multiScan136",
      divergence: { h: 7.5, v: 5.3, addResolution: false, exit: 13 },
      size: MULTISCAN100_SIZE,
      workingRange: 60,
      range: [12, 30, null],
      configs: multiScan100Configs(5),
    },
    multiScan165: {
      label: "multiScan165",
      divergence: { h: 7.5, v: 5.3, addResolution: false, exit: 13 },
      size: MULTISCAN100_SIZE,
      workingRange: 62,
      range: [25, 62, null],
      configs: [
        { label: "0.5°, 20 Hz", h: 0.5, v: 2.5 },
        { label: "0.25°, interlaced, 10 Hz combined", h: 0.25, v: 2.5, interlace: true },
        { label: "0.125°, interlaced, 5 Hz combined", h: 0.125, v: 2.5, interlace: true },
      ],
    },
    multiScan166: {
      label: "multiScan166",
      divergence: { h: 7.5, v: 5.3, addResolution: false, exit: 13 },
      size: MULTISCAN100_SIZE,
      workingRange: 62,
      range: [25, 62, null],
      configs: multiScan100Configs(5),
    },
    // picoScan120 operating instructions 8029547/1Y0P/2026-08-17, technical data: 20 Hz, 0.10°,
    // working range 0.05 m ... 30 m, scanning range at > 99 % detection probability and 10 klx 18 m (10 %)
    // and 30 m (90 % remission), reflector detection working range 0.3 m ... 30 m, laser divergence
    // typ. 0.27° / 4.8 mrad, spot 8 mm at the optics cover; minimum object size formula with arctan, ≥ 2 mm.
    picoScan120: {
      label: "picoScan120",
      divergence: { h: 4.8, v: 4.8, addResolution: false, exit: 8 },
      size: { h: { arctan: true, offset: 0.27, min: 2 }, v: null },
      workingRange: 30,
      nearRange: PICO_NEAR_RANGE,
      fov: PICO_FOV,
      configs: [{ label: "20 Hz, 0.1°", h: 0.1, hz: 20, range: [18, 30, 30] }],
    },
    picoScan150Core: {
      label: "picoScan150 Core",
      divergence: { h: 4.8, v: 4.8, addResolution: false, exit: 8 },
      size: { h: { arctan: true, offset: 0.27, min: 2 }, v: null },
      workingRange: 25,
      nearRange: PICO_NEAR_RANGE,
      fov: PICO_FOV,
      configs: pico([2, 5, 11], PICO_CORE),
    },
    picoScan150Prime: {
      label: "picoScan150 Prime",
      divergence: { h: 4.8, v: 4.8, addResolution: false, exit: 8 },
      size: { h: { arctan: true, offset: 0.27, min: 2 }, v: null },
      workingRange: 60,
      nearRange: PICO_NEAR_RANGE,
      fov: PICO_FOV,
      configs: pico([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], PICO_PRIME),
    },
    picoScan150Pro: {
      label: "picoScan150 Pro",
      divergence: { h: 4.8, v: 4.8, addResolution: false, exit: 8 },
      size: { h: { arctan: true, offset: 0.27, min: 2 }, v: null },
      workingRange: 120,
      nearRange: PICO_NEAR_RANGE,
      fov: PICO_FOV,
      configs: pico([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], PICO_PRO),
    },
  };

  // Minimum object size [mm] at a range [m] for one axis.
  const minimumSize = (model, rangeM, resolutionDeg, steps = 1) => {
    if (model.spotMrad) {
      return model.exit + model.spotMrad * rangeM;
    }
    const angle = (steps * resolutionDeg + model.offset) * RAD;
    const slope = model.linear ? angle : model.arctan ? Math.atan(angle) : Math.tan(angle);
    return Math.max(model.min, 1000 * rangeM * slope);
  };

  const customSizeModel = (spotMm, divergenceHMrad, divergenceVMrad) => {
    const axis = (divergenceMrad) => ({
      offset: divergenceMrad * 180 / (Math.PI * 1000),
      min: spotMm,
    });
    return { h: axis(divergenceHMrad), v: axis(divergenceVMrad) };
  };

  // Longest range [m] at which the object still reaches the minimum object size.
  const geometricRange = (model, sizeMm, resolutionDeg, steps = 1) => {
    if (model.spotMrad) {
      return sizeMm > model.exit ? (sizeMm - model.exit) / model.spotMrad : 0;
    }
    if (sizeMm < model.min) {
      return 0;
    }
    const angle = (steps * resolutionDeg + model.offset) * RAD;
    const slope = model.linear ? angle : model.arctan ? Math.atan(angle) : Math.tan(angle);
    return sizeMm / 1000 / slope;
  };

  // Typical scanning range [m] for the target, or the working range if not specified.
  const scanningRange = (deviceKey, config, target) => {
    const device = DEVICES[deviceKey];
    const specified = ((config && config.range) || device.range || [])[target];
    return Number.isFinite(specified)
      ? { range: specified, specified: true }
      : { range: device.workingRange, specified: false };
  };

  // Overlapping LRS4000 modes use the minimum object size of the next coarser step.
  const effectiveResolution = (deviceKey, config, resolution) =>
    deviceKey === "LRS4000" && config && config.label.startsWith("Normal")
      ? Math.max(resolution, config.label.includes("12.5 Hz") ? 0.04 : 0.08)
      : resolution;

  const horizontalDivergence = (deviceKey, config, resolution) => {
    const divergence = DEVICES[deviceKey].divergence;
    if (deviceKey === "LRS4000" && (!config || config.label.startsWith("Extended"))) {
      return NaN;
    }
    const spotResolution = effectiveResolution(deviceKey, config, resolution);
    return divergence.h + (divergence.addResolution ? spotResolution * Math.PI * 1000 / 180 : 0);
  };

  const api = {
    DEVICES, minimumSize, customSizeModel, geometricRange, scanningRange, effectiveResolution, horizontalDivergence,
  };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
    return;
  }
  window.SickObjectSizeModel = api;
})();
