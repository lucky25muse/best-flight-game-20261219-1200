// Every tuning number, colour and layout measure of SKYWARD in one place. The whole game is drawn on
// a fixed 1280 x 720 stage and scaled to whatever window it opens in, so no rule below depends on
// the screen size.

export const STAGE = { width: 1280, height: 720 };

export const PHYS = {
  planeX: 372,          // fixed screen x of the glider
  climbRate: 330,       // px/s upward while holding climb
  diveRate: 360,        // px/s downward while holding dive
  verticalDamp: 6.5,    // how fast vertical velocity settles at level flight
  baseSpeed: 300,       // world scroll speed, px/s
  maxSpeed: 560,
  boostSpeed: 640,      // scroll speed while boosting
  speedLerp: 2.4,
  fuelMax: 100,
  idleDrain: 2.6,       // fuel/s in level flight
  boostDrain: 26,       // extra fuel/s while boosting
  groundY: 616,         // the sea line; hitting it is a crash
  ceilingY: 58,
  rollLerp: 6,
};

export const RULES = {
  goalDistance: 6400,   // cross this many px of world to complete the course
  ringScore: 120,
  ringRadius: 74,
  ringReach: 3400,      // world-x spacing feel handled in world.js
  pickupRadius: 20,
  birdRadius: 18,
  hitbox: 16,
  fuelPickup: 24,
};

export const HUD = {
  pad: 34,
  barW: 190,
  barH: 12,
};

export const BUTTONS = {
  mute: { x: 1224, y: 20, w: 34, h: 34 },
};

export const PALETTE = {
  skyTop: '#0d1b3e',
  skyMid: '#3a2b63',
  skyGlow: '#c65a4e',
  sun: '#ffd27a',
  sunHalo: 'rgba(255, 190, 120, 0.55)',
  ridgeFar: '#2a2a52',
  ridgeMid: '#22284a',
  ridgeNear: '#161a34',
  seaTop: '#182a4d',
  seaDeep: '#0b1730',
  seaGlint: '#4a6fa5',
  cloud: 'rgba(255, 224, 210, 0.18)',
  cloudEdge: 'rgba(255, 236, 214, 0.42)',
  planeBody: '#eaf2ff',
  planeAccent: '#ff8358',
  planeDark: '#8aa0c8',
  planeShadow: 'rgba(6, 10, 24, 0.45)',
  ring: '#ffd257',
  ringGlow: 'rgba(255, 205, 90, 0.55)',
  ringPassed: '#66e0a3',
  bird: '#0b1224',
  birdWing: '#27324e',
  fuel: '#63e0c0',
  fuelGlow: 'rgba(99, 224, 192, 0.5)',
  hudInk: '#eaf1ff',
  hudDim: '#8ea0c6',
  hudAccent: '#ffd257',
  hudPanel: 'rgba(9, 15, 32, 0.42)',
  hudEdge: 'rgba(160, 190, 255, 0.22)',
  good: '#66e0a3',
  bad: '#ff6b6b',
  titleInk: '#f4f8ff',
  titleSub: '#aebbe0',
};

export const FONT = {
  display: '"Trebuchet MS", "Segoe UI", system-ui, sans-serif',
  sans: 'system-ui, "Segoe UI", Tahoma, sans-serif',
  mono: '"Consolas", "SFMono-Regular", ui-monospace, monospace',
};

export const BEST_KEY = 'skyward.bestScore';
