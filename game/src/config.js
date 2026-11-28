// Gobble Dash — tuning, palette and stage definitions.
// One place for every number the rest of the game reads, so balancing the
// run never means hunting through drawing code.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600; // top edge of the ground strip
export const TURKEY_X = 300; // the turkey stays here; the world scrolls

export const PALETTE = {
  skyTop: '#f7b733',
  skyMid: '#fcb56b',
  skyLow: '#f78d4e',
  sun: '#fff3b0',
  hillFar: '#c98a4b',
  hillNear: '#a86f3c',
  ground: '#8a5a2b',
  groundTop: '#b07a3e',
  grass: '#7fae4c',
  barnRed: '#b3402f',
  barnRoof: '#7c2d20',
  kitchenWall: '#e8d9b8',
  kitchenFloor: '#b98d5f',
  tile: '#d9c49a',
  oven: '#3d3d4d',
  ovenGlow: '#ff7a1a',
  hudBg: 'rgba(40, 20, 8, 0.55)',
  hudText: '#fff6e0',
  accent: '#ffd23f',
  danger: '#ff4d2e',
  leaf: '#5d8a3c',
};

export const STAGES = [
  {
    key: 'farmyard',
    name: 'THE FARMYARD',
    sub: 'Stage 1 — outrun the farmer',
    skyTop: '#f7b733',
    skyMid: '#fcb56b',
    skyLow: '#f78d4e',
    ground: '#8a5a2b',
    groundTop: '#b07a3e',
    far: '#c98a4b',
    near: '#a86f3c',
    speed: 0,
  },
  {
    key: 'barn',
    name: 'THE BARN',
    sub: 'Stage 2 — crates, hay and pitchforks',
    skyTop: '#e08a3c',
    skyMid: '#d96f3a',
    skyLow: '#b4502e',
    ground: '#6e4520',
    groundTop: '#96683a',
    far: '#8a5a30',
    near: '#6b4423',
    speed: 45,
  },
  {
    key: 'kitchen',
    name: 'THE KITCHEN',
    sub: 'Stage 3 — ovens and carving knives!',
    skyTop: '#7a4a2e',
    skyMid: '#93592f',
    skyLow: '#a86432',
    ground: '#5d3a22',
    groundTop: '#8a6136',
    far: '#6b4423',
    near: '#54341c',
    speed: 90,
  },
];

// Distance (metres) where each stage starts; the forest gate sits at the end.
export const STAGE_STARTS = [0, 400, 800];
export const ESCAPE_DISTANCE = 1200;

export const TUNE = {
  baseSpeed: 380, // px/s at the start of a run
  speedPerMetre: 0.22, // extra px/s per metre travelled
  maxSpeed: 720,
  gravity: 2600, // px/s^2
  jumpVelocity: 980, // px/s, tap jump
  jumpHoldBoost: 340, // extra px/s while Space is held rising
  jumpHoldTime: 0.16, // seconds the hold boost applies
  slideTime: 0.55, // seconds a slide lasts
  dashTime: 0.35,
  dashMultiplier: 1.65,
  dashCooldown: 3.0,
  hideTime: 2.6,
  hideCooldown: 6.0,
  farmerGapStart: 175, // px behind the turkey
  farmerGapMax: 280,
  farmerCatchGap: 26, // gap at or below this means caught
  farmerGainPerSecond: 7, // gap grows while running clean
  farmerLossOnHit: 55, // gap lost when the turkey stumbles
  farmerLossPerSecondNear: 0, // reserved: extra pressure when close
  cornGap: 6,
  featherGap: 16,
  dashGap: 30,
  hideGap: 130,
  maxHearts: 3,
  spawnGapMin: 460, // px between obstacles, shrinks slightly with speed
  spawnGapMax: 820,
  cornScore: 10,
  featherScore: 50,
  metreScore: 1,
};

export function stageFor(distance) {
  if (distance >= STAGE_STARTS[2]) return 2;
  if (distance >= STAGE_STARTS[1]) return 1;
  return 0;
}

export function runSpeed(distance, stage) {
  const s = TUNE.baseSpeed + distance * TUNE.speedPerMetre + STAGES[stage].speed;
  return Math.min(s, TUNE.maxSpeed);
}
