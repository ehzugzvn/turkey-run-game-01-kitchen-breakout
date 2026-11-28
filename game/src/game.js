// game.js — the state machine and the world: title / play / paused / caught /
// escaped. It owns the score, distance, lives, combo, spawns and collisions;
// the renderer only paints the state it hands over.
import { STEP, LIVES, ESCAPE_DISTANCE_M, HAZARDS, COMBO } from './config.js';
import { createRandom, range } from './random.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { makeOven, makeKnife, makePot, makeCorn, makeHaystack, stepHazards, hitsTurkey, takesCorn, nearHaystack } from './hazards.js';
import { stageFor, hasEscaped } from './stages.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_CAUGHT, SCREEN_ESCAPED } from './render.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;

export function createWorld(seed) {
  const random = createRandom(seed);
  const turkey = createTurkey();
  const farmer = createFarmer();
  const state = {
    turkey: turkey.state,
    farmer: farmer.state,
    hazards: [],
    popups: [],
    score: 0,
    distanceM: 0,
    lives: LIVES,
    combo: 0,
    comboTimer: 0,
    stageIndex: 0,
    stageBanner: 0,
    scroll: 0,
    time: 0,
    dashReady: true,
    farmerState: 'CHASING!',
    spawnTimer: 0.8,
    potTimer: 4,
    lastSpawn: '',
    muted: false,
  };

  function addPopup(text, x, y, color, big) {
    state.popups.push({ text, x, y, color: color || '#ffd23e', big: !!big, life: 1.1 });
    if (state.popups.length > 8) state.popups.shift();
  }

  function reset() {
    turkey.reset();
    farmer.reset();
    state.hazards = [];
    state.popups = [];
    state.score = 0;
    state.distanceM = 0;
    state.lives = LIVES;
    state.combo = 0;
    state.comboTimer = 0;
    state.stageIndex = 0;
    state.stageBanner = 2.2;
    state.scroll = 0;
    state.spawnTimer = 0.8;
    state.potTimer = 4;
    state.lastSpawn = '';
    state.dashReady = true;
    state.farmerState = 'CHASING!';
  }

  function spawn() {
    const stage = stageFor(state.distanceM);
    const roll = random();
    const x = 1400;
    // Never stack a knife right behind an oven: the player needs one clear
    // answer per hazard, so an oven is always followed by corn, never a knife.
    const kind = (state.lastSpawn === 'oven' && roll >= 0.34 && roll < 0.62) ? 'corn' : null;
    if (kind === 'corn' || roll >= 0.74) {
      state.hazards.push(makeCorn(x, 480));
      state.hazards.push(makeCorn(x + 50, 440));
      state.lastSpawn = 'corn';
    } else if (roll < 0.34) {
      state.hazards.push(makeOven(x));
      state.lastSpawn = 'oven';
    } else if (roll < 0.62) {
      state.hazards.push(makeKnife(x));
      state.lastSpawn = 'knife';
    } else {
      state.hazards.push(makeHaystack(x));
      state.lastSpawn = 'haystack';
    }
    if (state.distanceM > 150 && random() < 0.4) state.hazards.push(makeCorn(x + 120, 500));
    state.spawnTimer = stage.spawnGap * range(random, 0.85, 1.25);
  }

  function hurt(source) {
    if (state.turkey.invulnerable > 0 || state.turkey.hidden) return 0;
    state.lives -= 1;
    state.combo = 0;
    state.turkey.invulnerable = 1.6;
    state.farmer.x = Math.min(state.farmer.x + 70, state.turkey.x - 40);
    addPopup('OUCH!', state.turkey.x + 40, state.turkey.y - 20, '#ff6b5e', true);
    if (state.lives <= 0) return EVENT_OVER;
    return EVENT_HIT;
  }

  /** One fixed step of play. Returns an event bitmask. */
  function step(dt, actions) {
    state.time += dt;
    const stage = stageFor(state.distanceM);
    const speed = stage.speed;
    state.distanceM += (speed * dt) / 20;
    state.scroll += speed * dt;
    state.dashReady = state.turkey.dashReady;
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 0;
    }
    if (state.stageBanner > 0) state.stageBanner -= dt;
    const newStage = stageFor(state.distanceM);
    if (newStage.id !== state.stageIndex) {
      state.stageIndex = newStage.id;
      state.stageBanner = 2.2;
      addPopup(newStage.label, 640, 240, '#ffd23e', true);
    }
    // Spawns.
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) spawn();
    state.potTimer -= dt;
    if (state.potTimer <= 0 && state.distanceM > 120) {
      state.hazards.push(makePot(1250, state.turkey.x + 40));
      state.potTimer = range(random, 4.5, 7);
    }
    const hayNear = nearHaystack(state.hazards, state.turkey);
    turkey.step(dt, actions.duck, hayNear);
    farmer.step(dt, state.turkey, state.turkey.hidden, speed);
    state.farmerState = state.farmer.state;
    state.hazards = stepHazards(state.hazards, dt, speed);
    // Popups drift up and fade.
    for (const p of state.popups) { p.y -= 34 * dt; p.life -= dt; }
    state.popups = state.popups.filter((p) => p.life > 0);
    // Collisions.
    let events = 0;
    for (const h of state.hazards) {
      if (h.kind === 'corn' && !h.taken && takesCorn(h, state.turkey)) {
        h.taken = true;
        state.combo = Math.min(state.combo + 1, COMBO.max);
        state.comboTimer = COMBO.window;
        const pts = HAZARDS.cornPoints * state.combo;
        state.score += pts;
        addPopup(`+${pts}`, h.x, h.y - 10, '#ffd23e', false);
        events |= 8; // corn event
      } else if ((h.kind === 'oven' || h.kind === 'knife' || h.kind === 'pot') && !h.passed) {
        if (hitsTurkey(h, state.turkey, turkey.hitHeight())) {
          h.passed = true;
          events |= hurt(h.kind);
        } else if (h.x + h.width < state.turkey.x && !h.passed) {
          h.passed = true;
          state.score += HAZARDS.nearMissPoints;
          addPopup('NEAR MISS! +25', state.turkey.x + 40, state.turkey.y - 30, '#4cd964', false);
          events |= 16; // near-miss event
        }
      }
    }
    if (farmer.touches(state.turkey, state.turkey.hidden)) {
      const ev = hurt('farmer');
      events |= ev;
      if (ev & EVENT_HIT) state.farmer.x = state.turkey.x - 260;
    }
    if (hasEscaped(state.distanceM)) events |= EVENT_ESCAPED;
    return events;
  }

  return { state, reset, step, addPopup, turkey, farmer };
}

/** Create the screen state machine around a world, an input reader and audio. */
export function createGame(world, input, audio) {
  let screen = SCREEN_TITLE;
  let best = 0;
  try { best = Number.parseInt(window.localStorage.getItem('kitchen-breakout.best') ?? '0', 10) || 0; } catch { best = 0; }

  function saveBest() {
    if (world.state.score > best) {
      best = world.state.score;
      try { window.localStorage.setItem('kitchen-breakout.best', String(best)); } catch { /* storage off */ }
    }
  }

  function startGame() {
    world.reset();
    screen = SCREEN_PLAY;
    audio.confirm();
  }

  function endCaught() {
    screen = SCREEN_CAUGHT;
    saveBest();
    audio.caught();
  }

  function endEscaped() {
    screen = SCREEN_ESCAPED;
    saveBest();
    audio.escape();
  }

  return {
    get screen() { return screen; },
    set screen(s) { screen = s; },
    get best() { return best; },
    startGame,
    endCaught,
    endEscaped,
    /** Handle one frame of actions; returns nothing, mutates screen. */
    handleActions() {
      const actions = input.takeActions();
      if (actions & 32) world.state.muted = audio.toggleMute();
      if (screen === SCREEN_TITLE && (actions & 8)) { audio.unlock(); startGame(); return; }
      if (screen === SCREEN_CAUGHT && (actions & 64)) { startGame(); return; }
      if (screen === SCREEN_ESCAPED && (actions & 64)) { startGame(); return; }
      if (screen === SCREEN_PLAY) {
        if (actions & 16) { screen = SCREEN_PAUSED; return; }
        if (actions & 1 && world.turkey.jump()) audio.jump();
        if (actions & 4 && world.turkey.dash()) audio.dash();
      } else if (screen === SCREEN_PAUSED && (actions & 16)) {
        screen = SCREEN_PLAY;
      }
      return;
    },
    /** Advance the world one fixed step while playing; returns events. */
    stepPlay() {
      const actions = { duck: input.duckHeld() };
      const events = world.step(STEP, actions);
      if (events & 8) audio.corn();
      if (events & 16) audio.nearMiss();
      if (events & EVENT_OVER) endCaught();
      else if (events & EVENT_ESCAPED) endEscaped();
      return events;
    },
  };
}
