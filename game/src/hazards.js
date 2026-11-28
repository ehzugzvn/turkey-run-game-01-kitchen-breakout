// hazards.js — the three headline hazards plus corn and haystacks. Each hazard is a
// plain object with an x, a kind, and the numbers its collision needs; spawning is
// the world's job, updating and hitting is here.
import { HAZARDS, FIELD } from './config.js';

export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_POT = 'pot';
export const KIND_CORN = 'corn';
export const KIND_HAY = 'haystack';

/** A glowing oven with an open door and flames: jump the gap over it. */
export function makeOven(x) {
  return { kind: KIND_OVEN, x, width: HAZARDS.ovenWidth, height: HAZARDS.ovenHeight, passed: false, flame: 0 };
}

/** A big silver carving knife mid-swing: duck under it. */
export function makeKnife(x) {
  return { kind: KIND_KNIFE, x, width: HAZARDS.knifeWidth, height: HAZARDS.knifeHeight, passed: false, swing: 0, swinging: false };
}

/** A thrown pot: a telegraph ring marks where it lands, then it arcs in. */
export function makePot(x, targetX) {
  return { kind: KIND_POT, x, targetX, y: -40, vy: 0, t: 0, telegraph: HAZARDS.potTelegraph, landed: false, passed: false };
}

/** A corn cob pickup: +50 points, feeds the combo multiplier. */
export function makeCorn(x, y) {
  return { kind: KIND_CORN, x, y, size: HAZARDS.cornSize, taken: false, bob: 0 };
}

/** A haystack: hold Down near one to hide from the farmer. */
export function makeHaystack(x) {
  return { kind: KIND_HAY, x, width: 110, height: 92, passed: false };
}

/** Move every hazard left at the world speed; pots arc toward their target. */
export function stepHazards(hazards, dt, speed) {
  for (const h of hazards) {
    if (h.kind === KIND_POT) {
      if (h.telegraph > 0) {
        h.telegraph -= dt;
      } else if (!h.landed) {
        h.t += dt;
        h.x -= speed * 0.35 * dt;
        h.vy += 1500 * dt;
        h.y += h.vy * dt;
        if (h.y >= FIELD.groundY - HAZARDS.potRadius * 2) {
          h.y = FIELD.groundY - HAZARDS.potRadius * 2;
          h.landed = true;
        }
      }
      continue;
    }
    h.x -= speed * dt;
    if (h.kind === KIND_OVEN) h.flame += dt * 9;
    if (h.kind === KIND_KNIFE) {
      h.swing += dt * 3.2;
      h.swinging = h.x < 760 && h.x > 240;
    }
    if (h.kind === KIND_CORN) h.bob += dt * 4;
  }
  return hazards.filter((h) => h.x > -260 && !h.taken);
}

/** True when the turkey's box overlaps this hazard's danger zone. */
export function hitsTurkey(h, turkey, hitHeight) {
  const top = turkey.y + (turkey.height - hitHeight);
  const bottom = turkey.y + turkey.height;
  const left = turkey.x + 10;
  const right = turkey.x + turkey.width - 8;
  if (h.kind === KIND_OVEN) {
    // The oven is a floor gap: only the turkey's feet matter, and only while low.
    return right > h.x + 18 && left < h.x + h.width - 18 && bottom > FIELD.groundY - h.height + 26;
  }
  if (h.kind === KIND_KNIFE) {
    // The blade sweeps at head height: ducking (or jumping over it) clears it.
    const bladeTop = FIELD.groundY - 132;
    const bladeBottom = bladeTop + 46;
    return right > h.x + 10 && left < h.x + h.width - 10 && top < bladeBottom && bottom > bladeTop;
  }
  if (h.kind === KIND_POT) {
    if (h.telegraph > 0 || !h.landed) return false;
    const cx = h.x + HAZARDS.potRadius;
    const cy = h.y + HAZARDS.potRadius;
    return cx > left && cx < right && cy > top && cy < bottom + 10;
  }
  return false;
}

/** True when the turkey overlaps a corn pickup. */
export function takesCorn(h, turkey) {
  const cx = h.x + h.size / 2;
  const cy = h.y + h.size / 2;
  return cx > turkey.x && cx < turkey.x + turkey.width
    && cy > turkey.y - 10 && cy < turkey.y + turkey.height;
}

/** True when the turkey is close enough to a haystack to hide in it. */
export function nearHaystack(hazards, turkey) {
  return hazards.some((h) => h.kind === KIND_HAY && Math.abs((h.x + h.width / 2) - (turkey.x + turkey.width / 2)) < 130);
}
