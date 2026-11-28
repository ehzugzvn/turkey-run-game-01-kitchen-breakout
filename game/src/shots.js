// shots.js — deterministic ?shot= states for the screenshots. Each shot stages one
// scene with a fixed seed, paints it twice and sets window.__shotReady, so the
// screenshot harness can capture the exact same frame every run.
import { makeOven, makeKnife, makePot, makeCorn, makeHaystack } from './hazards.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_CAUGHT, SCREEN_ESCAPED } from './render.js';

/** Stage one named scene on the world. Returns { screen, best }. */
export function stageShot(name, world) {
  const s = world.state;
  world.reset();
  if (name === 'title') {
    s.stageIndex = 2;
    s.distanceM = 420;
    s.turkey.x = 1060;
    s.farmer.x = 110;
    s.farmer.state = 'CHASING!';
    return { screen: SCREEN_TITLE, best: 1240 };
  }
  if (name === 'caught') {
    s.stageIndex = 2;
    s.distanceM = 512;
    s.score = 1840;
    s.lives = 0;
    s.farmer.x = 170;
    s.farmer.state = 'CORNERED!';
    s.farmer.armReach = 46;
    s.hazards = [makeOven(980), makeHaystack(120)];
    return { screen: SCREEN_CAUGHT, best: 1840 };
  }
  if (name === 'escaped') {
    s.stageIndex = 0;
    s.distanceM = 600;
    s.score = 3250;
    s.lives = 2;
    s.turkey.x = 760;
    s.farmer.x = 110;
    s.farmer.state = 'SEARCHING…';
    s.hazards = [makeCorn(900, 480), makeCorn(950, 440), makeCorn(1000, 480)];
    return { screen: SCREEN_ESCAPED, best: 3250 };
  }
  // play: the dense cover frame. Stage 3 kitchen, turkey mid-leap, farmer lunging,
  // oven + knife + pot telegraph + haystack + corn + popups + full HUD. The stage
  // banner is off here so it cannot collide with the popups.
  s.stageIndex = 2;
  s.stageBanner = 0;
  s.distanceM = 487;
  s.score = 2150;
  s.lives = 3;
  s.combo = 5;
  s.comboTimer = 2.0;
  s.dashReady = true;
  s.farmerState = 'LUNGING!';
  s.turkey.y = 360;
  s.turkey.vy = -320;
  s.turkey.grounded = false;
  s.turkey.flap = 0.3;
  s.turkey.dashing = true;
  s.farmer.x = 200;
  s.farmer.state = 'LUNGING!';
  s.farmer.armReach = 46;
  s.farmer.lungeTimer = 0.3;
  const pot = makePot(820, 760);
  pot.telegraph = 0.5;
  s.hazards = [
    makeHaystack(20),
    makeOven(880),
    makeKnife(600),
    pot,
    makeCorn(560, 420),
    makeCorn(610, 380),
    makeCorn(1075, 500),
  ];
  s.hazards[2].swing = 0.5;
  s.hazards[2].swinging = true;
  s.popups = [
    { text: '+50', x: 600, y: 340, color: '#ffd23e', big: false, life: 1.0 },
    { text: 'COMBO x5', x: 470, y: 170, color: '#ffd23e', big: true, life: 1.0 },
    { text: 'NEAR MISS!', x: 1020, y: 170, color: '#4cd964', big: true, life: 1.0 },
    { text: '[DODGE THE OVEN!]', x: 965, y: 320, color: '#ff6b5e', big: true, life: 1.0 },
  ];
  return { screen: SCREEN_PLAY, best: 2150 };
}
