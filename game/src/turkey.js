// turkey.js — the TurkeyPlayer: the bird the player controls. Jump (Space/Up),
// duck (hold Down), dash (Shift, with cooldown) and hide in a haystack (hold Down
// near one). Physics are fixed-step; the renderer reads only this state.
import { PLAYER, FIELD } from './config.js';

export function createTurkey() {
  const turkey = {
    x: PLAYER.x,
    y: FIELD.groundY - PLAYER.height,
    width: PLAYER.width,
    height: PLAYER.height,
    vy: 0,
    grounded: true,
    ducking: false,
    dashing: false,
    dashTimer: 0,
    dashCooldown: 0,
    dashReady: true,
    hidden: false,
    invulnerable: 0,
    flap: 0,
    runCycle: 0,
    squash: 0,
    coyote: 0,
  };

  return {
    state: turkey,

    reset() {
      turkey.y = FIELD.groundY - PLAYER.height;
      turkey.vy = 0;
      turkey.grounded = true;
      turkey.ducking = false;
      turkey.dashing = false;
      turkey.dashTimer = 0;
      turkey.dashCooldown = 0;
      turkey.dashReady = true;
      turkey.hidden = false;
      turkey.invulnerable = 0;
      turkey.flap = 0;
      turkey.runCycle = 0;
    },

    jump() {
      // Coyote time: a jump pressed just after running off an edge still counts.
      if ((!turkey.grounded && turkey.coyote <= 0) || turkey.hidden) return false;
      turkey.vy = PLAYER.jumpVelocity;
      turkey.grounded = false;
      turkey.coyote = 0;
      turkey.flap = 0.35;
      turkey.squash = 0;
      return true;
    },

    dash() {
      if (turkey.dashCooldown > 0 || turkey.hidden) return false;
      turkey.dashing = true;
      turkey.dashTimer = PLAYER.dashTime;
      turkey.dashCooldown = PLAYER.dashCooldown;
      turkey.dashReady = false;
      turkey.invulnerable = Math.max(turkey.invulnerable, PLAYER.dashTime + 0.15);
      return true;
    },

    /** One fixed step. `duck` is held, `haystackNear` is set by the world. */
    step(dt, duck, haystackNear) {
      turkey.runCycle += dt * (turkey.grounded ? 11 : 4);
      if (turkey.flap > 0) turkey.flap -= dt;
      if (turkey.squash > 0) turkey.squash -= dt;
      if (turkey.invulnerable > 0) turkey.invulnerable -= dt;
      if (turkey.dashCooldown > 0) {
        turkey.dashCooldown -= dt;
        if (turkey.dashCooldown <= 0) turkey.dashReady = true;
      }
      if (turkey.dashing) {
        turkey.dashTimer -= dt;
        if (turkey.dashTimer <= 0) turkey.dashing = false;
      }
      turkey.ducking = duck && turkey.grounded;
      turkey.hidden = duck && haystackNear && turkey.grounded;
      if (turkey.grounded) turkey.coyote = 0.08;
      else turkey.coyote -= dt;
      if (!turkey.grounded) {
        turkey.vy += PLAYER.gravity * dt;
        turkey.y += turkey.vy * dt;
        if (turkey.y >= FIELD.groundY - PLAYER.height) {
          turkey.y = FIELD.groundY - PLAYER.height;
          turkey.vy = 0;
          turkey.grounded = true;
          turkey.squash = 0.12;
        }
      }
    },

    /** Current hitbox height: ducking halves it, hiding removes it entirely. */
    hitHeight() {
      if (turkey.hidden) return 0;
      return turkey.ducking ? PLAYER.height * 0.52 : PLAYER.height;
    },

    isAirborne() { return !turkey.grounded; },
  };
}
