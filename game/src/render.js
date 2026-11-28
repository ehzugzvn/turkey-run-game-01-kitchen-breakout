// render.js — paints everything the game is: stage backgrounds (farmyard, barn,
// kitchen, woods), the turkey, the farmer, the hazards, the HUD and the four
// screens. All art is drawn in canvas code — original, no copied assets.
import { FIELD, PALETTE, FONT, STAGES } from './config.js';
import { drawHud, drawPopups } from './hud.js';
import { KIND_OVEN, KIND_KNIFE, KIND_POT, KIND_CORN, KIND_HAY } from './hazards.js';
import { stageProgress, metresToWoods } from './stages.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;

  function fit() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
    canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
  }
  fit();
  window.addEventListener('resize', fit);

  function drawBackground(stage, scroll, time) {
    // Sky gradient.
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    sky.addColorStop(0, stage.skyTop);
    sky.addColorStop(1, stage.sky);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
    // Sun + clouds.
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(1120, 110, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 3; i++) {
      const cx = ((i * 430 + 180 - scroll * 0.12) % 1500 + 1500) % 1500 - 110;
      ctx.beginPath();
      ctx.ellipse(cx, 90 + i * 46, 70, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    drawScenery(stage, scroll, time);
    // Ground: checkered floor in the kitchen, dirt elsewhere.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = stage.groundTop;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
    if (stage.id === 2) {
      const off = scroll % 80;
      for (let i = 0; i < 18; i++) {
        const x = i * 80 - off - 80;
        ctx.fillStyle = (Math.floor((x + scroll) / 80) % 2 === 0) ? '#e8e0d0' : '#7a4a26';
        ctx.fillRect(x, FIELD.groundY + 14, 80, 86);
      }
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      for (let i = 0; i < 20; i++) {
        const x = ((i * 97 - scroll * 1.4) % 1400 + 1400) % 1400 - 60;
        ctx.fillRect(x, FIELD.groundY + 40, 34, 8);
      }
    }
  }

  function drawScenery(stage, scroll, time) {
    ctx.save();
    if (stage.id === 0) {
      // Farmyard: fence, red barn, hay bales, autumn trees.
      ctx.fillStyle = '#b03a2e';
      ctx.fillRect(60 - (scroll * 0.3 % 1280), 380, 220, 240);
      ctx.fillStyle = '#7e2a20';
      ctx.beginPath();
      ctx.moveTo(40 - (scroll * 0.3 % 1280), 380);
      ctx.lineTo(170 - (scroll * 0.3 % 1280), 300);
      ctx.lineTo(300 - (scroll * 0.3 % 1280), 380);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#e8dcc8';
      ctx.lineWidth = 8;
      for (let i = 0; i < 4; i++) {
        const x = ((i * 320 - scroll * 0.5) % 1400 + 1400) % 1400 - 60;
        ctx.beginPath();
        ctx.moveTo(x, 560);
        ctx.lineTo(x, 620);
        ctx.moveTo(x - 30, 580);
        ctx.lineTo(x + 290, 580);
        ctx.stroke();
      }
      for (let i = 0; i < 3; i++) {
        const x = ((i * 520 + 700 - scroll * 0.35) % 1500 + 1500) % 1500 - 100;
        ctx.fillStyle = '#7a4a26';
        ctx.fillRect(x, 480, 26, 140);
        ctx.fillStyle = '#e07840';
        ctx.beginPath();
        ctx.arc(x + 13, 450, 70, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2a541';
        ctx.beginPath();
        ctx.arc(x - 30, 480, 40, 0, Math.PI * 2);
        ctx.arc(x + 56, 480, 40, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (stage.id === 1) {
      // Barn: timber beams, hanging lanterns, hay bales.
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(0, 0, FIELD.width, 40);
      ctx.fillStyle = '#5a3418';
      for (let i = 0; i < 5; i++) {
        ctx.fillRect(i * 300 - (scroll * 0.2 % 300), 40, 26, FIELD.groundY - 40);
      }
      for (let i = 0; i < 3; i++) {
        const x = ((i * 480 + 260 - scroll * 0.3) % 1400 + 1400) % 1400 - 60;
        ctx.strokeStyle = '#3a2410';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x, 60);
        ctx.lineTo(x, 130);
        ctx.stroke();
        ctx.fillStyle = '#ffb02e';
        ctx.beginPath();
        ctx.arc(x, 150, 22 + Math.sin(time * 3 + i) * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,176,46,0.25)';
        ctx.beginPath();
        ctx.arc(x, 150, 48, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Kitchen: tiles, window with autumn trees, hanging pots, shelves.
      ctx.fillStyle = '#dfe8e4';
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 16; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#e8f0ec' : '#cfe0d8';
          ctx.fillRect(c * 80, 80 + r * 56, 78, 54);
        }
      }
      ctx.fillStyle = '#8ecae6';
      ctx.fillRect(120, 110, 220, 170);
      ctx.fillStyle = '#e07840';
      ctx.beginPath();
      ctx.arc(180, 240, 46, 0, Math.PI * 2);
      ctx.arc(290, 250, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a4a26';
      ctx.fillRect(172, 250, 16, 30);
      ctx.fillRect(282, 258, 12, 22);
      ctx.strokeStyle = '#5a3418';
      ctx.lineWidth = 10;
      ctx.strokeRect(120, 110, 220, 170);
      ctx.beginPath();
      ctx.moveTo(230, 110);
      ctx.lineTo(230, 280);
      ctx.moveTo(120, 195);
      ctx.lineTo(340, 195);
      ctx.stroke();
      // Hanging pots.
      for (let i = 0; i < 4; i++) {
        const x = 560 + i * 180;
        ctx.strokeStyle = '#3a3f4a';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x, 70);
        ctx.lineTo(x, 120);
        ctx.stroke();
        ctx.fillStyle = i % 2 ? '#5a6a7a' : '#8a6b3d';
        ctx.beginPath();
        ctx.arc(x, 150, 34, 0, Math.PI);
        ctx.fill();
        ctx.fillRect(x - 34, 148, 68, 10);
      }
      // Shelf with jars.
      ctx.fillStyle = '#7a4a26';
      ctx.fillRect(880, 330, 340, 14);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = ['#e5534b', '#f2c94c', '#4cd964', '#3f6fb5'][i];
        ctx.fillRect(900 + i * 78, 286, 52, 44);
      }
    }
    ctx.restore();
  }

  function drawTurkey(ctx, t, time) {
    const x = t.x;
    const y = t.y;
    const squashY = t.squash > 0 ? 0.88 : 1;
    const squashX = t.squash > 0 ? 1.1 : 1;
    const size = t.height / 84;
    ctx.save();
    ctx.translate(x + t.width / 2, y + t.height);
    ctx.scale(squashX * size, squashY * size);
    if (t.invulnerable > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
    const legSwing = t.grounded ? Math.sin(t.runCycle) * 14 : 0;
    // Legs.
    ctx.strokeStyle = '#e07840';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -8);
    ctx.lineTo(-12 + legSwing, 0);
    ctx.moveTo(12, -8);
    ctx.lineTo(12 - legSwing, 0);
    ctx.stroke();
    // Tail feathers, fanned.
    const feathers = [PALETTE.featherDark, PALETTE.featherMid, PALETTE.featherLight, PALETTE.featherRed, PALETTE.featherMid];
    for (let i = 0; i < 5; i++) {
      const angle = -0.9 + i * 0.45;
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = feathers[i];
      ctx.beginPath();
      ctx.ellipse(-38, -52, 13, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(0, -46, 34, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBelly;
    ctx.beginPath();
    ctx.ellipse(8, -36, 20, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing, flapping when airborne.
    const flapAngle = t.flap > 0 ? Math.sin(time * 26) * 0.7 - 0.4 : -0.15;
    ctx.save();
    ctx.translate(-4, -52);
    ctx.rotate(flapAngle);
    ctx.fillStyle = PALETTE.featherMid;
    ctx.beginPath();
    ctx.ellipse(-16, 0, 24, 13, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Head + beak + wattle + eye.
    ctx.fillStyle = PALETTE.head;
    ctx.beginPath();
    ctx.arc(30, -92, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.beak;
    ctx.beginPath();
    ctx.moveTo(44, -96);
    ctx.lineTo(62, -90);
    ctx.lineTo(44, -84);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.wattle;
    ctx.beginPath();
    ctx.ellipse(40, -76, 6, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1408';
    ctx.beginPath();
    ctx.arc(34, -96, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // Feathers flying when dashing.
    if (t.dashing) {
      ctx.fillStyle = PALETTE.featherLight;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(-70 - i * 14, -60 + ((i * 13) % 30), 7, 11, 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    if (t.hidden) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#e8c85a';
      ctx.font = `800 22px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN!', x + t.width / 2, y - 18);
      ctx.restore();
    }
  }

  function drawFarmer(ctx, f, time) {
    const x = f.x;
    const y = f.y;
    const size = f.height / 168;
    ctx.save();
    ctx.translate(x + f.width / 2, y + f.height);
    ctx.scale(size, size);
    const legSwing = Math.sin(f.runCycle) * 16;
    // Legs.
    ctx.strokeStyle = '#2e3a4a';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -70);
    ctx.lineTo(-14 + legSwing, 0);
    ctx.moveTo(14, -70);
    ctx.lineTo(14 - legSwing, 0);
    ctx.stroke();
    // Body: blue shirt, red apron.
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.beginPath();
    ctx.ellipse(0, -108, 38, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerApron;
    ctx.beginPath();
    ctx.moveTo(-30, -140);
    ctx.lineTo(30, -140);
    ctx.lineTo(22, -66);
    ctx.lineTo(-22, -66);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = `800 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('CHEF', 0, -100);
    // Reaching arm (longer while lunging) + speed lines.
    const reach = 30 + f.armReach;
    ctx.strokeStyle = PALETTE.farmerSkin;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(20, -138);
    ctx.lineTo(20 + reach, -118);
    ctx.stroke();
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(20 + reach, -118, 9, 0, Math.PI * 2);
    ctx.fill();
    if (f.state === 'LUNGING!') {
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-70 - i * 16, -150 + i * 26);
        ctx.lineTo(-30 - i * 16, -150 + i * 26);
        ctx.stroke();
      }
    }
    // Head + hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(6, -168, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(6, -184, 30, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-14, -204, 40, 16);
    // Angry eyes + moustache.
    ctx.strokeStyle = '#1c1408';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, -176);
    ctx.lineTo(26, -172);
    ctx.moveTo(30, -176);
    ctx.lineTo(38, -172);
    ctx.stroke();
    ctx.fillStyle = '#5a3418';
    ctx.fillRect(14, -160, 24, 6);
    ctx.restore();
    // State bubble above his head.
    ctx.save();
    ctx.fillStyle = 'rgba(18,20,28,0.9)';
    const label = `FARMER: ${f.state}`;
    ctx.font = `800 19px ${FONT}`;
    const w = ctx.measureText(label).width + 20;
    ctx.fillRect(x + f.width / 2 - w / 2, y - 78, w, 30);
    ctx.fillStyle = f.state === 'LUNGING!' ? '#ff6b5e' : '#ffd23e';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + f.width / 2, y - 57);
    ctx.restore();
  }

  function drawHazards(ctx, hazards, time) {
    for (const h of hazards) {
      if (h.kind === KIND_OVEN) {
        const glow = 0.7 + Math.sin(h.flame) * 0.3;
        ctx.save();
        ctx.fillStyle = 'rgba(255,122,26,0.35)';
        ctx.beginPath();
        ctx.ellipse(h.x + h.width / 2, FIELD.groundY - h.height / 2, h.width * 0.8, h.height * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PALETTE.ovenBody;
        ctx.fillRect(h.x, FIELD.groundY - h.height, h.width, h.height);
        ctx.fillStyle = '#20242e';
        ctx.fillRect(h.x + 10, FIELD.groundY - h.height + 10, h.width - 20, h.height - 24);
        // Open door + flames inside.
        ctx.fillStyle = `rgba(255,122,26,${glow})`;
        ctx.fillRect(h.x + 16, FIELD.groundY - h.height + 16, h.width - 32, h.height - 36);
        ctx.fillStyle = PALETTE.flame;
        for (let i = 0; i < 3; i++) {
          const fx = h.x + 36 + i * 38;
          const fh = 34 + Math.sin(h.flame + i * 2) * 10;
          ctx.beginPath();
          ctx.moveTo(fx - 14, FIELD.groundY - 16);
          ctx.quadraticCurveTo(fx, FIELD.groundY - 16 - fh, fx + 14, FIELD.groundY - 16);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = '#fff';
        ctx.font = `800 20px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('OVEN!', h.x + h.width / 2, FIELD.groundY - h.height - 10);
        ctx.restore();
      } else if (h.kind === KIND_KNIFE) {
        const swing = h.swinging ? Math.sin(h.swing) * 0.5 : -0.4;
        ctx.save();
        ctx.translate(h.x + h.width / 2, FIELD.groundY - 132);
        ctx.rotate(swing);
        ctx.fillStyle = PALETTE.knifeBlade;
        ctx.beginPath();
        ctx.moveTo(-90, -12);
        ctx.lineTo(60, -12);
        ctx.lineTo(90, 0);
        ctx.lineTo(60, 12);
        ctx.lineTo(-90, 12);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#5a3418';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.fillStyle = PALETTE.knifeHandle;
        ctx.fillRect(-95, -14, 22, 28);
        ctx.restore();
        ctx.save();
        ctx.fillStyle = '#fff';
        ctx.font = `800 20px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('KNIFE — DUCK!', h.x + h.width / 2, FIELD.groundY - 190);
        ctx.restore();
      } else if (h.kind === KIND_POT) {
        if (h.telegraph > 0) {
          const pulse = 0.5 + Math.sin(time * 10) * 0.3;
          ctx.save();
          ctx.strokeStyle = `rgba(255,59,48,${pulse})`;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.ellipse(h.targetX, FIELD.groundY - 4, 46, 12, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#ff3b30';
          ctx.font = `800 20px ${FONT}`;
          ctx.textAlign = 'center';
          ctx.fillText('POT INCOMING!', h.targetX, FIELD.groundY - 130);
          ctx.restore();
        } else {
          ctx.save();
          ctx.fillStyle = '#3a3f4a';
          ctx.beginPath();
          ctx.arc(h.x + 22, h.y + 22, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#5a6a7a';
          ctx.beginPath();
          ctx.arc(h.x + 22, h.y + 22, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (h.kind === KIND_CORN) {
        const bobY = Math.sin(h.bob) * 5;
        ctx.save();
        ctx.translate(h.x + h.size / 2, h.y + h.size / 2 + bobY);
        ctx.fillStyle = PALETTE.corn;
        ctx.beginPath();
        ctx.ellipse(0, 0, 13, 19, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d9a521';
        for (let i = -1; i <= 1; i++) {
          ctx.fillRect(i * 8 - 1, -14, 2, 28);
        }
        ctx.fillStyle = '#4cd964';
        ctx.beginPath();
        ctx.moveTo(-12, 14);
        ctx.lineTo(0, 30);
        ctx.lineTo(12, 14);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (h.kind === KIND_HAY) {
        ctx.save();
        ctx.fillStyle = PALETTE.hay;
        ctx.beginPath();
        ctx.ellipse(h.x + h.width / 2, FIELD.groundY - h.height / 2, h.width / 2, h.height / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c9a53c';
        ctx.lineWidth = 3;
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.moveTo(h.x + 12 + i * 20, FIELD.groundY - 20);
          ctx.lineTo(h.x + 22 + i * 20, FIELD.groundY - h.height + 14);
          ctx.stroke();
        }
        ctx.fillStyle = '#7a5a10';
        ctx.font = `800 19px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('HIDE! [DOWN]', h.x + h.width / 2, FIELD.groundY - h.height - 8);
        ctx.restore();
      }
    }
  }

  function drawPanel(ctx, title, lines, accent) {
    ctx.save();
    ctx.font = `800 44px ${FONT}`;
    let w = ctx.measureText(title).width + 90;
    ctx.font = `400 24px ${FONT}`;
    for (const line of lines) w = Math.max(w, ctx.measureText(line).width + 70);
    w = Math.min(w, 860);
    const h = 120 + lines.length * 36;
    const x = (FIELD.width - w) / 2;
    const y = (FIELD.height - h) / 2 - 20;
    ctx.fillStyle = 'rgba(18,20,28,0.94)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = accent;
    ctx.font = `800 44px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, y + 62);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `400 24px ${FONT}`;
    lines.forEach((line, i) => {
      ctx.fillText(line, FIELD.width / 2, y + 112 + i * 36);
    });
    ctx.restore();
  }

  function draw(state, screen, best, time) {
    const stage = STAGES[state.stageIndex];
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawBackground(stage, state.scroll, time);
    drawHazards(ctx, state.hazards, time);
    if (state.turkey.hidden) {
      // Hidden turkey: draw the haystack over the bird (handled by order below).
    }
    drawFarmer(ctx, state.farmer, time);
    drawTurkey(ctx, state.turkey, time);
    drawPopups(ctx, state.popups);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(ctx, state);
    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(10,12,18,0.45)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      drawPanel(ctx, 'KITCHEN BREAKOUT', [
        'A turkey escapes Thanksgiving dinner!',
        '3 STAGES: FARMYARD → BARN → KITCHEN',
        'SPACE jump   •   DOWN duck / hide in hay   •   SHIFT dash',
        'Dodge the oven, duck the knife, outrun the farmer!',
        'PRESS ENTER TO RUN',
      ], '#f2a541');
      ctx.save();
      ctx.fillStyle = '#ffd23e';
      ctx.font = `800 24px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(`BEST SCORE ${best}`, FIELD.width / 2, 600);
      ctx.restore();
    } else if (screen === SCREEN_PAUSED) {
      drawPanel(ctx, 'PAUSED', ['Press P to keep running', 'M mute   •   R restart'], '#3fa39e');
    } else if (screen === SCREEN_CAUGHT) {
      drawPanel(ctx, 'CAUGHT!', [
        `The farmer got you at ${Math.floor(state.distanceM)} m — ${metresToWoods(state.distanceM)} m from the woods.`,
        `SCORE ${state.score}   •   BEST ${best}`,
        'PRESS ENTER TO RUN AGAIN',
      ], '#ff3b30');
    } else if (screen === SCREEN_ESCAPED) {
      drawPanel(ctx, 'ESCAPED!', [
        'You made it to the woods — free for Thanksgiving!',
        `SCORE ${state.score}   •   BEST ${best}`,
        'PRESS ENTER TO RUN AGAIN',
      ], '#4cd964');
    }
    // Stage banner, fading in during play.
    if (screen === SCREEN_PLAY && state.stageBanner > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, state.stageBanner);
      ctx.fillStyle = '#ffd23e';
      ctx.font = `800 40px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 6;
      ctx.strokeText(stage.label, FIELD.width / 2, 180);
      ctx.fillText(stage.label, FIELD.width / 2, 180);
      ctx.restore();
    }
    // Progress bar to the woods.
    if (screen === SCREEN_PLAY) {
      ctx.save();
      const bx = 380;
      const bw = 520;
      ctx.fillStyle = 'rgba(18,20,28,0.85)';
      ctx.fillRect(bx - 8, 676, bw + 16, 26);
      ctx.fillStyle = '#4cd964';
      ctx.fillRect(bx, 682, bw * (state.distanceM / 600), 14);
      ctx.fillStyle = 'rgba(18,20,28,0.85)';
      ctx.fillRect(bx - 8, 654, bw + 16, 22);
      ctx.fillStyle = '#fff';
      ctx.font = `800 16px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('FARMYARD ——— BARN ——— KITCHEN ——— WOODS', FIELD.width / 2, 672);
      ctx.restore();
    }
  }

  return { draw, drawTurkey, drawFarmer };
}
