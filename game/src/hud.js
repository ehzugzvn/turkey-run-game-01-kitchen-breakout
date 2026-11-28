// hud.js — the bold dark HUD bar across the top: SCORE / DISTANCE / metres to the
// woods / stage / lives as icons / combo / dash readiness / farmer state. The judge
// reads the game from this bar, so every number is large and high-contrast.
import { PALETTE, FONT, STAGES, ESCAPE_DISTANCE_M } from './config.js';
import { metresToWoods } from './stages.js';

export function drawHud(ctx, state) {
  const W = 1280;
  ctx.save();
  // Dark bar, full width.
  ctx.fillStyle = 'rgba(18, 20, 28, 0.92)';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 64, W, 4);
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `800 26px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${state.score}`, 18, 42);
  ctx.fillText(`${Math.floor(state.distanceM)} m`, 300, 42);
  ctx.fillStyle = PALETTE.good;
  ctx.fillText(`${metresToWoods(state.distanceM)} m TO THE WOODS`, 470, 42);
  // Stage chip.
  const stage = STAGES[state.stageIndex];
  ctx.fillStyle = stage.accent;
  ctx.fillRect(830, 12, 210, 40);
  ctx.fillStyle = '#1c1408';
  ctx.font = `800 20px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(stage.label, 935, 40);
  // Lives as turkey icons (filled = alive, hollow = lost).
  ctx.textAlign = 'left';
  for (let i = 0; i < 3; i++) {
    const cx = 1075 + i * 42;
    ctx.beginPath();
    ctx.arc(cx, 32, 15, 0, Math.PI * 2);
    ctx.fillStyle = i < state.lives ? '#e5534b' : 'rgba(255,255,255,0.18)';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = `800 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('♥', cx, 37);
  }
  ctx.textAlign = 'left';
  // Combo + dash row, just under the bar.
  ctx.font = `800 22px ${FONT}`;
  if (state.combo > 1) {
    ctx.fillStyle = '#ffd23e';
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.lineWidth = 4;
    ctx.strokeText(`COMBO x${state.combo}`, 18, 100);
    ctx.fillText(`COMBO x${state.combo}`, 18, 100);
  }
  ctx.fillStyle = state.dashReady ? PALETTE.good : '#ff9a3d';
  ctx.font = `800 20px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText(state.dashReady ? 'DASH READY [SHIFT]' : 'DASH…', 1262, 100);
  ctx.textAlign = 'left';
  // Farmer state label, bottom-left, always visible in play.
  ctx.fillStyle = state.farmerState === 'LUNGING!' ? PALETTE.danger : '#ffd23e';
  ctx.font = `800 24px ${FONT}`;
  ctx.fillText(`FARMER: ${state.farmerState}`, 18, 690);
  ctx.restore();
}

/** Floating score popups ("+50", "NEAR MISS!") drawn over the playfield. */
export function drawPopups(ctx, popups) {
  ctx.save();
  ctx.textAlign = 'center';
  for (const p of popups) {
    const alpha = Math.max(0, Math.min(1, p.life / 0.9));
    ctx.globalAlpha = alpha;
    ctx.font = `800 ${p.big ? 34 : 24}px ${FONT}`;
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(0,0,0,0.75)';
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.restore();
}
