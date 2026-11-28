// input.js — keyboard + touch input for Kitchen Breakout. Keys are read as a
// bitmask of actions each frame, so the game loop never inspects key events
// directly and a held key never double-fires an action.
export const ACTION_JUMP = 1;
export const ACTION_DUCK = 2;
export const ACTION_DASH = 4;
export const ACTION_CONFIRM = 8;
export const ACTION_PAUSE = 16;
export const ACTION_MUTE = 32;
export const ACTION_RESTART = 64;

const KEY_ACTIONS = {
  Space: ACTION_JUMP | ACTION_CONFIRM,
  ArrowUp: ACTION_JUMP | ACTION_CONFIRM,
  KeyW: ACTION_JUMP,
  KeyJ: ACTION_JUMP,
  ArrowDown: ACTION_DUCK,
  KeyS: ACTION_DUCK,
  ShiftLeft: ACTION_DASH,
  ShiftRight: ACTION_DASH,
  KeyX: ACTION_DASH,
  KeyK: ACTION_DASH,
  Enter: ACTION_CONFIRM | ACTION_RESTART,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  KeyM: ACTION_MUTE,
  KeyR: ACTION_RESTART,
};

/** Create the input reader for a canvas. Returns takeActions() and duckHeld(). */
export function createInput(canvas) {
  let queued = 0;
  const held = new Set();

  function press(code) {
    const action = KEY_ACTIONS[code];
    if (action === undefined) return;
    if (!held.has(code)) queued |= action;
    held.add(code);
  }

  function release(code) {
    held.delete(code);
  }

  window.addEventListener('keydown', (event) => {
    if (KEY_ACTIONS[event.code] !== undefined) {
      event.preventDefault();
      press(event.code);
    }
  });
  window.addEventListener('keyup', (event) => release(event.code));
  window.addEventListener('blur', () => held.clear());

  // Touch: tap left half to jump, right half to dash, swipe down (hold) to duck.
  let touchStartY = 0;
  canvas.addEventListener('touchstart', (event) => {
    event.preventDefault();
    const touch = event.changedTouches[0];
    touchStartY = touch.clientY;
    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    if (x < rect.width * 0.55) queued |= ACTION_JUMP | ACTION_CONFIRM;
    else queued |= ACTION_DASH;
  }, { passive: false });
  canvas.addEventListener('touchmove', (event) => {
    event.preventDefault();
    const touch = event.changedTouches[0];
    if (touch.clientY - touchStartY > 40) held.add('TouchDuck');
  }, { passive: false });
  canvas.addEventListener('touchend', (event) => {
    event.preventDefault();
    held.delete('TouchDuck');
  }, { passive: false });

  // Mouse click starts the game and jumps, like Space.
  canvas.addEventListener('mousedown', (event) => {
    event.preventDefault();
    queued |= ACTION_JUMP | ACTION_CONFIRM;
  });

  return {
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
    duckHeld() {
      return held.has('ArrowDown') || held.has('KeyS') || held.has('TouchDuck');
    },
  };
}
