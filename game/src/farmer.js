// farmer.js — the FarmerAI: the chaser with visible states CHASE / SEARCH / LUNGE /
// CORNER. He trails the turkey, lunges when close, searches when the turkey hides,
// and corners it at the screen edge. His state is shown in the HUD label.
import { FARMER, FIELD } from './config.js';

export const FARMER_CHASE = 'CHASING!';
export const FARMER_SEARCH = 'SEARCHING…';
export const FARMER_LUNGE = 'LUNGING!';
export const FARMER_CORNER = 'CORNERED!';

export function createFarmer() {
  const farmer = {
    x: 120,
    y: FIELD.groundY - FARMER.height,
    width: FARMER.width,
    height: FARMER.height,
    state: FARMER_CHASE,
    stateTimer: 0,
    lungeTimer: 0,
    runCycle: 0,
    armReach: 0,
    caught: false,
  };

  return {
    state: farmer,

    reset() {
      farmer.x = 120;
      farmer.y = FIELD.groundY - FARMER.height;
      farmer.state = FARMER_CHASE;
      farmer.stateTimer = 0;
      farmer.lungeTimer = 0;
      farmer.runCycle = 0;
      farmer.armReach = 0;
      farmer.caught = false;
    },

    /** One fixed step. `turkey` is the turkey state, `turkeyHidden` hides the scent. */
    step(dt, turkey, turkeyHidden, speed) {
      farmer.runCycle += dt * 12;
      if (farmer.stateTimer > 0) farmer.stateTimer -= dt;
      const gap = turkey.x - farmer.x;
      if (farmer.state === FARMER_LUNGE) {
        farmer.lungeTimer -= dt;
        // A lunge is a burst of ground speed over the turkey's own: on screen he
        // closes at +280 px/s, and never runs past the turkey.
        farmer.x += 280 * dt;
        farmer.x = Math.min(farmer.x, turkey.x - 40);
        farmer.armReach = 46;
        if (farmer.lungeTimer <= 0) {
          farmer.state = FARMER_CHASE;
          farmer.armReach = 0;
          // He stumbles back after the lunge, giving the turkey breathing room.
          farmer.x = Math.max(60, farmer.x - 90);
        }
        return;
      }
      if (turkeyHidden) {
        if (farmer.state !== FARMER_SEARCH) {
          farmer.state = FARMER_SEARCH;
          farmer.stateTimer = FARMER.searchTime;
        }
        // Searching: he slows and drifts back while he looks around, then
        // gives up and resumes the chase.
        farmer.x -= speed * 0.15 * dt;
        farmer.x = Math.max(60, farmer.x);
        if (farmer.stateTimer <= 0) farmer.state = FARMER_CHASE;
        return;
      }
      if (farmer.state === FARMER_SEARCH) farmer.state = FARMER_CHASE;
      if (gap < 130 && farmer.stateTimer <= 0) {
        farmer.state = FARMER_LUNGE;
        farmer.lungeTimer = FARMER.lungeTime;
        farmer.stateTimer = 1.1;
        return;
      }
      if (gap < 60) {
        farmer.state = FARMER_CORNER;
        farmer.stateTimer = FARMER.cornerTime;
      }
      // Chase: his screen speed is his ground speed minus the turkey's (the
      // world scrolls at the turkey's speed), so he only closes when he truly
      // outruns the bird — a hit lets him close in instead.
      const ground = gap > FARMER.chaseGap ? speed * 1.06 : speed * 0.97;
      farmer.x += (ground - speed) * dt;
      farmer.x = Math.min(farmer.x, turkey.x - 40);
    },

    /** True when his outstretched hand overlaps the turkey (a catch). Jumping
     *  clears his hand zone; ducking into a lunge does not. */
    touches(turkey, turkeyHidden) {
      if (turkeyHidden) return false;
      const reach = farmer.x + farmer.width + farmer.armReach;
      const turkeyTop = turkey.y + (turkey.ducking ? 40 : 0);
      const turkeyBottom = turkey.y + turkey.height;
      const handTop = farmer.y + 90;
      const handBottom = farmer.y + 150;
      return reach >= turkey.x + 8 && farmer.x < turkey.x + turkey.width
        && handBottom > turkeyTop && handTop < turkeyBottom;
    },
  };
}
