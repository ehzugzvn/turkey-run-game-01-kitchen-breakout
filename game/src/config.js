// config.js — every tuning number and colour for Kitchen Breakout in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  x: 430,
  width: 110,
  height: 130,
  jumpVelocity: -1000,
  gravity: 2400,
  dashSpeed: 1150,
  dashTime: 0.22,
  dashCooldown: 1.6,
  invulnerable: 1.6,
};

export const FARMER = {
  width: 104,
  height: 190,
  chaseGap: 210,
  lungeSpeed: 620,
  lungeTime: 0.5,
  searchTime: 2.2,
  cornerTime: 1.4,
};

export const LIVES = 3;

/** Metres from the farmyard gate to the woods; the escape meter counts down from this. */
export const ESCAPE_DISTANCE_M = 600;

/** Stage table: farmyard -> barn -> kitchen. Speed and spawn density rise per stage. */
export const STAGES = [
  {
    id: 0, name: 'FARMYARD', fromM: 0, toM: 200, speed: 340, spawnGap: 1.45,
    sky: '#7ec8e3', skyTop: '#4aa8d8', ground: '#8a6b3d', groundTop: '#c9a35c',
    accent: '#f2a541', wall: '#e8b04b', label: 'STAGE 1 — FARMYARD',
  },
  {
    id: 1, name: 'BARN', fromM: 200, toM: 400, speed: 420, spawnGap: 1.1,
    sky: '#c98d4b', skyTop: '#8a5a2b', ground: '#6b4a26', groundTop: '#9c743d',
    accent: '#e07840', wall: '#a5672f', label: 'STAGE 2 — BARN',
  },
  {
    id: 2, name: 'KITCHEN', fromM: 400, toM: 600, speed: 500, spawnGap: 0.8,
    sky: '#2e8f8a', skyTop: '#1f6a66', ground: '#5c3a2e', groundTop: '#8a5a44',
    accent: '#ff7a1a', wall: '#3fa39e', label: 'STAGE 3 — KITCHEN',
  },
];

export const HAZARDS = {
  ovenWidth: 140,
  ovenHeight: 100,
  knifeWidth: 260,
  knifeHeight: 34,
  potRadius: 22,
  potTelegraph: 0.9,
  cornSize: 30,
  cornPoints: 50,
  nearMissPoints: 25,
};

export const COMBO = { window: 2.5, max: 8 };

export const PALETTE = {
  turkeyBody: '#8a4b2a',
  turkeyBelly: '#c98d5a',
  featherDark: '#6b3418',
  featherMid: '#b25a1e',
  featherLight: '#e8a33c',
  featherRed: '#d94f30',
  head: '#e8dcc8',
  wattle: '#e5534b',
  beak: '#f2a541',
  farmerSkin: '#e8b88a',
  farmerShirt: '#3f6fb5',
  farmerApron: '#d9382b',
  farmerHat: '#f2e3c6',
  ovenBody: '#3a3f4a',
  ovenGlow: '#ff7a1a',
  flame: '#ffb02e',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#5a3418',
  corn: '#f2c94c',
  hay: '#e8c85a',
  panel: '#20242e',
  panelEdge: '#f2a541',
  text: '#ffffff',
  muted: '#c8ccd4',
  danger: '#ff3b30',
  good: '#4cd964',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const BEST_KEY = 'kitchen-breakout.best';
