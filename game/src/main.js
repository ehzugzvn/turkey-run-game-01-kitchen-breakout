// main.js — boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The game moves between five screens: title, play, paused,
// caught and escaped.
//
// ?seed=N fixes the spawn pattern. ?shot=title|play|caught|escaped (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { STEP, BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createWorld, createGame } from './game.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, world.state.time + 0.6);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  const game = createGame(world, input, audio);
  liveGame = game;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const before = game.screen;
    game.handleActions();
    if (game.screen !== before) {
      if (game.screen === 'play' && before === 'title') announce('Playing. 3 lives. Run to the woods!');
      else if (game.screen === 'caught') announce(`Caught! Score ${world.state.score}. Press Enter to run again.`);
      else if (game.screen === 'escaped') announce(`Escaped! Score ${world.state.score}. Press Enter to run again.`);
      else if (game.screen === 'paused') announce('Paused.');
    }
    if (game.screen === 'play') {
      while (accumulator >= STEP && game.screen === 'play') {
        game.stepPlay();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, game.screen, game.best, world.state.time);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.screen === 'play') game.screen = 'paused';
  });

  announce('Kitchen Breakout. Press Enter to run.');
  requestAnimationFrame(frame);
}

// Debug handle for playtesting: score, distance, lives and current screen.
let liveGame = null;
window.__kitchenBreakout = {
  getScreen: () => (liveGame ? liveGame.screen : shot),
  getScore: () => world.state.score,
  getDistanceM: () => Math.floor(world.state.distanceM),
  getLives: () => world.state.lives,
  getState: () => world.state,
};

if (shot) runShot(shot);
else runGame();
