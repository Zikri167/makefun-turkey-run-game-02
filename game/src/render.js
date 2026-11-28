// Gobble Dash — everything the player sees: the autumn farm, the barn,
// the kitchen, the obstacles, the pickups, the HUD and the title, caught
// and escaped screens. All art is drawn with canvas shapes, no image files.

import { VIEW_W, VIEW_H, GROUND_Y, PALETTE, STAGES, ESCAPE_DISTANCE } from './config.js';

function skyGradient(ctx, stage) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, stage.skyTop);
  g.addColorStop(0.55, stage.skyMid);
  g.addColorStop(1, stage.skyLow);
  return g;
}

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
    this.parallax = 0; // scrolls slower than the world, for depth
  }

  // ---- scenery ---------------------------------------------------------

  drawBackground(ctx, stage, distance, time) {
    const st = STAGES[stage];
    ctx.fillStyle = skyGradient(ctx, st);
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 4);

    // Sun with a slow pulse.
    const pulse = 1 + Math.sin(time * 1.2) * 0.03;
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(1080, 110, 52 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
    ctx.beginPath();
    ctx.arc(1080, 110, 78 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Drifting clouds.
    ctx.fillStyle = 'rgba(255, 246, 224, 0.85)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 360 - distance * 0.12) % (VIEW_W + 300) + VIEW_W + 300) % (VIEW_W + 300) - 150;
      const cy = 60 + i * 34;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 64, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 40, cy + 6, 44, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (stage === 2) {
      // Kitchen stage: tiled walls and a counter replace the farm entirely.
      this._drawKitchenWalls(ctx, distance);
      return;
    }

    // Far hills and a red barn on the horizon.
    ctx.fillStyle = st.far;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW_W; x += 80) {
      ctx.lineTo(x, GROUND_Y - 90 - Math.sin((x + distance * 0.3) * 0.008) * 40);
    }
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    this._drawBarn(ctx, 880 - ((distance * 0.25) % 1400), GROUND_Y - 110);

    // Near trees, scrolling a little faster.
    ctx.fillStyle = st.near;
    for (let i = 0; i < 6; i++) {
      const tx = ((i * 260 - distance * 0.5) % (VIEW_W + 260) + VIEW_W + 260) % (VIEW_W + 260) - 130;
      this._drawTree(ctx, tx, GROUND_Y, 0.8 + (i % 3) * 0.25, time + i);
    }
  }

  _drawBarn(ctx, x, baseY) {
    if (x < -220 || x > VIEW_W + 40) return;
    ctx.fillStyle = PALETTE.barnRed;
    ctx.fillRect(x, baseY, 170, 110);
    ctx.fillStyle = PALETTE.barnRoof;
    ctx.beginPath();
    ctx.moveTo(x - 12, baseY);
    ctx.lineTo(x + 85, baseY - 62);
    ctx.lineTo(x + 182, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath();
    ctx.moveTo(x + 85, baseY + 110);
    ctx.lineTo(x + 55, baseY + 66);
    ctx.lineTo(x + 115, baseY + 66);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7c2d20';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 62, baseY + 66, 46, 44);
  }

  _drawTree(ctx, x, baseY, s, time) {
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(x - 5 * s, baseY - 70 * s, 10 * s, 70 * s);
    const sway = Math.sin(time * 0.8) * 3;
    ctx.fillStyle = '#c96a1e';
    ctx.beginPath();
    ctx.arc(x + sway, baseY - 92 * s, 34 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8912d';
    ctx.beginPath();
    ctx.arc(x - 18 * s + sway, baseY - 74 * s, 22 * s, 0, Math.PI * 2);
    ctx.arc(x + 20 * s + sway, baseY - 76 * s, 24 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.arc(x + 8 * s, baseY - 104 * s, 8 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawKitchenWalls(ctx, distance) {
    // Kitchen stage: checkered tiles all the way down, a window with the
    // farm outside, a menu board, and a shelf of jars above the floor.
    ctx.fillStyle = '#e8d9b8';
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
    ctx.strokeStyle = 'rgba(120, 90, 50, 0.25)';
    ctx.lineWidth = 2;
    for (let x = 0; x < VIEW_W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, GROUND_Y);
      ctx.stroke();
    }
    for (let y = 0; y < GROUND_Y; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW_W, y);
      ctx.stroke();
    }
    // A window with the farm outside, so the escape still feels near.
    ctx.fillStyle = '#f7b733';
    ctx.fillRect(90, 50, 220, 150);
    ctx.fillStyle = '#7fae4c';
    ctx.fillRect(90, 160, 220, 40);
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 8;
    ctx.strokeRect(90, 50, 220, 150);
    ctx.beginPath();
    ctx.moveTo(200, 50);
    ctx.lineTo(200, 200);
    ctx.moveTo(90, 125);
    ctx.lineTo(310, 125);
    ctx.stroke();
    // The farmer's "THANKSGIVING DINNER" menu board, clear of the HUD.
    ctx.fillStyle = '#3d3d4d';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('TONIGHT: TURKEY DINNER', 660, 60);
    ctx.font = '18px Georgia, serif';
    ctx.fillText('— the farmer', 660, 88);
    // A shelf with jars and a hanging copper pan.
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(880, 250, 300, 12);
    ctx.fillStyle = '#c96a1e';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(920 + i * 62, 232, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#b56a2e';
    ctx.beginPath();
    ctx.arc(620, 300, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(616, 240, 8, 40);
  }

  drawGround(ctx, stage, distance) {
    const st = STAGES[stage];
    ctx.fillStyle = st.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = st.groundTop;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 14);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 5);
    // Scrolling ground texture: stones and grass tufts.
    for (let i = 0; i < 26; i++) {
      const gx = ((i * 97 - distance * 2.2) % (VIEW_W + 120) + VIEW_W + 120) % (VIEW_W + 120) - 60;
      ctx.fillStyle = i % 3 === 0 ? '#6e4520' : '#96683a';
      ctx.beginPath();
      ctx.ellipse(gx, GROUND_Y + 44 + (i % 4) * 16, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 18; i++) {
      const gx = ((i * 151 - distance * 2.2) % (VIEW_W + 160) + VIEW_W + 160) % (VIEW_W + 160) - 80;
      ctx.strokeStyle = PALETTE.grass;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(gx, GROUND_Y + 2);
      ctx.lineTo(gx - 4, GROUND_Y - 10);
      ctx.moveTo(gx + 4, GROUND_Y + 2);
      ctx.lineTo(gx + 8, GROUND_Y - 9);
      ctx.stroke();
    }
    // Progress to the forest gate, kept clear of the HUD pips.
    // distance here is scroll pixels (metres * 50), so convert back first.
    const progress = Math.min(1, distance / 50 / ESCAPE_DISTANCE);
    ctx.fillStyle = 'rgba(255, 246, 224, 0.55)';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('FOREST GATE ' + Math.round(progress * 100) + '%', 420, GROUND_Y + 100);
  }

  // ---- obstacles and pickups -------------------------------------------

  drawObstacle(ctx, ob, time) {
    const { kind, x, y, w, h } = ob;
    ctx.save();
    if (kind === 'fence') {
      ctx.fillStyle = '#7a4a21';
      ctx.fillRect(x, y + 8, 6, h - 8);
      ctx.fillRect(x + w - 6, y + 8, 6, h - 8);
      ctx.fillRect(x - 6, y + 12, w + 12, 10);
      ctx.fillRect(x - 6, y + 38, w + 12, 10);
      ctx.fillStyle = '#96683a';
      ctx.fillRect(x - 6, y + 12, w + 12, 4);
    } else if (kind === 'haybale') {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a87c1e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 8, h / 2 - 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 12);
      ctx.lineTo(x + w - 8, y + h - 12);
      ctx.moveTo(x + w - 8, y + 12);
      ctx.lineTo(x + 8, y + h - 12);
      ctx.stroke();
    } else if (kind === 'puddle') {
      ctx.fillStyle = '#5a8fc7';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.beginPath();
      ctx.ellipse(x + w / 2 - 18, y + h / 2 - 2, 26, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#40260f';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('MUD!', x + w / 2, y - 8);
    } else if (kind === 'pumpkin') {
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(ob.roll || 0);
      ctx.fillStyle = '#e8641b';
      ctx.beginPath();
      ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b34a10';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, w / 4, h / 2 - 2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#5d8a3c';
      ctx.fillRect(-3, -h / 2 - 8, 6, 12);
      ctx.restore();
    } else if (kind === 'crate') {
      ctx.fillStyle = '#a8763e';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = '#6e4520';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y + h);
      ctx.moveTo(x + w, y);
      ctx.lineTo(x, y + h);
      ctx.stroke();
    } else if (kind === 'pitchfork') {
      ctx.strokeStyle = '#8a6b3f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y + h);
      ctx.lineTo(x + w / 2, y + 18);
      ctx.stroke();
      ctx.strokeStyle = '#c8c8d0';
      ctx.lineWidth = 4;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(x + w / 2 + i * 9, y + 18);
        ctx.lineTo(x + w / 2 + i * 9, y);
        ctx.stroke();
      }
      ctx.fillStyle = '#ff4d2e';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('SHARP!', x + w / 2, y - 8);
    } else if (kind === 'oven') {
      // A big black oven with a glowing door and licking flames.
      ctx.fillStyle = PALETTE.oven;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 10);
      ctx.fill();
      const glow = 0.55 + Math.sin(ob.flame || 0) * 0.25;
      ctx.fillStyle = `rgba(255, 122, 26, ${glow})`;
      ctx.beginPath();
      ctx.roundRect(x + 14, y + 34, w - 28, 44, 6);
      ctx.fill();
      ctx.fillStyle = '#2a2a38';
      ctx.fillRect(x + 14, y + 14, w - 28, 10);
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.arc(x + 26, y + 19, 4, 0, Math.PI * 2);
      ctx.arc(x + w - 26, y + 19, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff4d2e';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', x + w / 2, y + 66);
      // Flame tongues on top.
      ctx.fillStyle = '#ff7a1a';
      for (let i = 0; i < 3; i++) {
        const fx = x + 20 + i * 28;
        const fh = 16 + Math.sin((ob.flame || 0) + i * 2) * 6;
        ctx.beginPath();
        ctx.moveTo(fx, y);
        ctx.quadraticCurveTo(fx + 7, y - fh, fx + 14, y);
        ctx.closePath();
        ctx.fill();
      }
    } else if (kind === 'knife') {
      // A carving knife hanging from a ceiling rail, swinging low.
      const swing = Math.sin(ob.swing || 0) * 0.5;
      // The rail it hangs from.
      ctx.fillStyle = '#3d3d4d';
      ctx.fillRect(x - 46, y - 14, w + 92, 8);
      ctx.save();
      ctx.translate(x + w / 2, y - 6);
      ctx.rotate(swing);
      ctx.strokeStyle = '#6b4423';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 26);
      ctx.stroke();
      // The blade.
      ctx.fillStyle = '#dfe3ea';
      ctx.beginPath();
      ctx.moveTo(-11, 26);
      ctx.lineTo(11, 26);
      ctx.lineTo(6, 118);
      ctx.lineTo(0, 136);
      ctx.lineTo(-6, 118);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#9aa0ad';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.lineTo(0, 128);
      ctx.stroke();
      // Wooden handle.
      ctx.fillStyle = '#5d3a1a';
      ctx.beginPath();
      ctx.roundRect(-8, 8, 16, 22, 5);
      ctx.fill();
      ctx.restore();
    } else if (kind === 'pot') {
      ctx.fillStyle = '#3d3d4d';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + 26, w / 2, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x + 4, y + 22, w - 8, h - 26);
      ctx.fillStyle = '#ff7a1a';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + 24, w / 2 - 12, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.arc(x + w / 2 - 12, y + 22, 4, 0, Math.PI * 2);
      ctx.arc(x + w / 2 + 14, y + 24, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawHaystack(ctx, h, time) {
    const { x, w } = h;
    const y = GROUND_Y - 96;
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.quadraticCurveTo(x + w / 2, y - 26, x + w, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a87c1e';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 14 + i * 18, GROUND_Y - 8);
      ctx.quadraticCurveTo(x + 20 + i * 18, y + 26, x + 30 + i * 18, y + 6);
      ctx.stroke();
    }
    if (!h.used) {
      ctx.fillStyle = '#40260f';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      const bounce = Math.sin(time * 4) * 3;
      ctx.fillText('HIDE [H]', x + w / 2, y - 12 + bounce);
    }
  }

  drawPickup(ctx, p, time) {
    const bobY = p.y + Math.sin(p.bob + time * 3) * 4;
    ctx.save();
    if (p.kind === 'corn') {
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.ellipse(p.x, bobY, 11, 15, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8a91c';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(p.x + i * 5, bobY - 6, 2, 0, Math.PI * 2);
        ctx.arc(p.x + i * 5, bobY + 2, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.kind === 'feather') {
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.ellipse(p.x, bobY, 8, 18, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e8c85a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x, bobY - 16);
      ctx.lineTo(p.x + 6, bobY + 16);
      ctx.stroke();
      ctx.fillStyle = '#ffd23f';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('+50', p.x, bobY - 24);
    } else if (p.kind === 'pepper') {
      ctx.fillStyle = '#e6391f';
      ctx.beginPath();
      ctx.ellipse(p.x, bobY, 9, 15, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5d8a3c';
      ctx.beginPath();
      ctx.ellipse(p.x + 6, bobY - 14, 6, 4, -0.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'pie') {
      ctx.fillStyle = '#e8b06a';
      ctx.beginPath();
      ctx.moveTo(p.x - 14, bobY + 8);
      ctx.lineTo(p.x + 14, bobY + 8);
      ctx.lineTo(p.x, bobY - 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.arc(p.x, bobY - 2, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---- HUD and banners -------------------------------------------------

  drawHUD(ctx, game) {
    const { score, distance, hearts, corn, dashReady, hideReady, farmerGap, stage } = game.hud();
    ctx.save();
    // Top bar.
    ctx.fillStyle = PALETTE.hudBg;
    ctx.beginPath();
    ctx.roundRect(16, 14, 560, 64, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudText;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('SCORE ' + Math.floor(score), 32, 40);
    ctx.font = '20px Georgia, serif';
    ctx.fillText('DIST ' + Math.floor(distance) + ' m', 32, 66);
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('CORN ' + corn, 300, 40);
    ctx.font = '20px Georgia, serif';
    ctx.fillText(STAGES[stage].name, 300, 66);

    // Hearts, top right, on a dark pill so they read on any background.
    ctx.fillStyle = PALETTE.hudBg;
    ctx.beginPath();
    ctx.roundRect(VIEW_W - 216, 14, 200, 64, 12);
    ctx.fill();
    // Hearts, top right, drawn as shapes so they never depend on fonts.
    for (let i = 0; i < 3; i++) {
      const hx = VIEW_W - 56 - i * 44;
      const hy = 44;
      ctx.fillStyle = i < hearts ? '#ff4d6d' : 'rgba(255, 246, 224, 0.35)';
      ctx.beginPath();
      ctx.moveTo(hx, hy + 10);
      ctx.bezierCurveTo(hx - 16, hy - 4, hx - 8, hy - 14, hx, hy - 5);
      ctx.bezierCurveTo(hx + 8, hy - 14, hx + 16, hy - 4, hx, hy + 10);
      ctx.fill();
    }
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = hearts > 1 ? PALETTE.hudText : PALETTE.danger;
    ctx.fillText(hearts > 1 ? 'TURKEY OK' : 'ONE HIT LEFT!', VIEW_W - 32, 78);

    // Farmer gap meter, bottom left: the run's real health bar.
    const gapFrac = Math.max(0, Math.min(1, farmerGap / 280));
    ctx.fillStyle = PALETTE.hudBg;
    ctx.beginPath();
    ctx.roundRect(16, VIEW_H - 58, 380, 42, 10);
    ctx.fill();
    ctx.fillStyle = '#40260f';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('FARMER', 28, VIEW_H - 32);
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.roundRect(104, VIEW_H - 46, 240, 16, 8);
    ctx.fill();
    ctx.fillStyle = gapFrac > 0.45 ? '#7fae4c' : gapFrac > 0.22 ? '#ffd23f' : '#ff4d2e';
    ctx.beginPath();
    ctx.roundRect(104, VIEW_H - 46, 240 * gapFrac, 16, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(gapFrac > 0.22 ? 'SAFE... FOR NOW' : 'HE IS RIGHT BEHIND YOU!', 104, VIEW_H - 52 + 34);

    // Cooldown pips, bottom right.
    ctx.textAlign = 'right';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillStyle = dashReady ? '#ffd23f' : 'rgba(255, 246, 224, 0.45)';
    ctx.fillText(dashReady ? 'DASH [SHIFT] READY' : 'DASH…', VIEW_W - 24, VIEW_H - 40);
    ctx.fillStyle = hideReady ? '#ffd23f' : 'rgba(255, 246, 224, 0.45)';
    ctx.fillText(hideReady ? 'HIDE [H] READY' : 'HIDE…', VIEW_W - 24, VIEW_H - 20);

    // Floating score texts.
    ctx.textAlign = 'center';
    for (const f of game.world.floaters) {
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.fillStyle = f.color;
      ctx.font = 'bold 22px Georgia, serif';
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  drawBanner(ctx, text, sub, time) {
    const pulse = 1 + Math.sin(time * 5) * 0.03;
    ctx.save();
    ctx.translate(VIEW_W / 2, 150);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = 'rgba(40, 20, 8, 0.6)';
    ctx.beginPath();
    ctx.roundRect(-330, -52, 660, 104, 16);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, 0, 6);
    if (sub) {
      ctx.fillStyle = '#fff6e0';
      ctx.font = '22px Georgia, serif';
      ctx.fillText(sub, 0, 38);
    }
    ctx.restore();
  }

  // ---- screens ---------------------------------------------------------

  drawTitle(ctx, best, time) {
    // Warm farm vista behind the title.
    const st = STAGES[0];
    ctx.fillStyle = skyGradient(ctx, st);
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(1080, 110, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = st.far;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW_W; x += 80) ctx.lineTo(x, GROUND_Y - 90 - Math.sin(x * 0.008) * 40);
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    this._drawBarn(ctx, 880, GROUND_Y - 110);
    this._drawTree(ctx, 120, GROUND_Y, 1.1, time);
    this._drawTree(ctx, 1160, GROUND_Y, 0.9, time + 2);
    ctx.fillStyle = st.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = st.groundTop;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 14);

    // The hero turkey, big at the left, bobbing proudly, clear of the card.
    ctx.save();
    ctx.translate(205, 478 + Math.sin(time * 2) * 6);
    ctx.scale(2.1, 2.1);
    this._drawHeroTurkey(ctx);
    ctx.restore();

    // The farmer lurking at the right edge, a dark silhouette with his
    // pitchfork, watching the turkey.
    ctx.save();
    ctx.fillStyle = 'rgba(64, 38, 15, 0.88)';
    ctx.fillRect(1130, 520, 16, 80);
    ctx.fillRect(1156, 520, 16, 80);
    ctx.beginPath();
    ctx.roundRect(1118, 440, 70, 86, 10);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(1153, 420, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(1153, 402, 38, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(1140, 380, 26, 16);
    ctx.strokeStyle = 'rgba(64, 38, 15, 0.88)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(1196, 530);
    ctx.lineTo(1216, 400);
    ctx.stroke();
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(1216 + i * 8, 400);
      ctx.lineTo(1220 + i * 8, 378);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(64, 38, 15, 0.25)';
    ctx.beginPath();
    ctx.ellipse(1150, 606, 80, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Title block.
    ctx.textAlign = 'center';
    ctx.fillStyle = '#40260f';
    ctx.font = 'bold 96px Georgia, serif';
    ctx.fillText('GOBBLE DASH', VIEW_W / 2, 148);
    ctx.fillStyle = '#fff6e0';
    ctx.font = 'bold 92px Georgia, serif';
    ctx.fillText('GOBBLE DASH', VIEW_W / 2, 144);
    ctx.fillStyle = '#7c2d20';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('★ THE GREAT TURKEY ESCAPE ★', VIEW_W / 2, 196);
    ctx.fillStyle = '#40260f';
    ctx.font = '24px Georgia, serif';
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', VIEW_W / 2, 238);
    ctx.fillText('Run the farmyard, slip through the barn, dodge the', VIEW_W / 2, 270);
    ctx.fillText('ovens and carving knives — and reach the forest gate!', VIEW_W / 2, 302);

    // Controls card.
    ctx.fillStyle = 'rgba(40, 20, 8, 0.62)';
    ctx.beginPath();
    ctx.roundRect(390, 330, 500, 150, 14);
    ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('SPACE / CLICK — jump (hold = higher)', 414, 366);
    ctx.fillText('↓ — slide under the carving knives', 414, 394);
    ctx.fillText('H — hide in a haystack when the farmer nears', 414, 422);
    ctx.fillText('SHIFT — chili dash      P — pause      M — mute', 414, 450);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 30px Georgia, serif';
    const blink = Math.floor(time * 2) % 2 === 0;
    if (blink) ctx.fillText('PRESS ENTER OR CLICK TO RUN', VIEW_W / 2, 530);
    ctx.fillStyle = '#fff6e0';
    ctx.font = '20px Georgia, serif';
    ctx.fillText(best > 0 ? 'Best escape so far: ' + Math.floor(best) + ' m — can you beat it?' : 'No escape yet. The forest gate is 1200 m away.', VIEW_W / 2, 566);
    ctx.fillStyle = 'rgba(255, 246, 224, 0.75)';
    ctx.font = '16px Georgia, serif';
    ctx.fillText('A complete original game: title, run, HUD, caught & escaped endings. Sound on!', VIEW_W / 2, 690);
  }

  _drawHeroTurkey(ctx) {
    // Same turkey as in play, drawn larger for the title screen.
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.42);
      ctx.fillStyle = i % 2 === 0 ? '#8a5a2b' : '#a86f3c';
      ctx.beginPath();
      ctx.ellipse(-26, -20, 9, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(2, 8, 34, 30, -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#96683a';
    ctx.beginPath();
    ctx.ellipse(6, 16, 26, 20, -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(28, -22, 10, 20, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a86f3c';
    ctx.beginPath();
    ctx.arc(32, -40, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5a623';
    ctx.beginPath();
    ctx.moveTo(42, -44);
    ctx.lineTo(58, -38);
    ctx.lineTo(42, -33);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d9382b';
    ctx.beginPath();
    ctx.ellipse(40, -28, 5, 9, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(36, -44, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }

  drawCaught(ctx, game, time) {
    ctx.fillStyle = 'rgba(30, 10, 5, 0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff4d2e';
    ctx.font = 'bold 88px Georgia, serif';
    ctx.fillText('CAUGHT!', VIEW_W / 2, 180);
    ctx.fillStyle = '#fff6e0';
    ctx.font = '26px Georgia, serif';
    ctx.fillText('The farmer got you ' + Math.floor(game.world.distance) + ' m from the farmhouse.', VIEW_W / 2, 230);
    ctx.fillText('Thanksgiving dinner is served… almost. Run again!', VIEW_W / 2, 266);
    this._drawEndStats(ctx, game, 330);
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 30px Georgia, serif';
    if (Math.floor(time * 2) % 2 === 0) ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW_W / 2, 560);
    ctx.fillStyle = 'rgba(255, 246, 224, 0.75)';
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Tip: hide in haystacks with H when the farmer closes in, and slide under the knives.', VIEW_W / 2, 600);
  }

  drawEscaped(ctx, game, time) {
    // Forest sunset: the turkey made it.
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, '#2e6b34');
    g.addColorStop(0.6, '#5d8a3c');
    g.addColorStop(1, '#f7b733');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(1120, 100, 46, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      const tx = 60 + i * 160;
      this._drawTree(ctx, tx, GROUND_Y + 40, 1.3, time + i);
    }
    // Confetti feathers drifting down.
    for (let i = 0; i < 24; i++) {
      const fx = (i * 97 + time * 30) % VIEW_W;
      const fy = (i * 53 + time * 60) % 420;
      ctx.fillStyle = i % 2 === 0 ? '#fff3b0' : '#ffd23f';
      ctx.beginPath();
      ctx.ellipse(fx, fy, 7, 12, Math.sin(time + i) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff6e0';
    ctx.font = 'bold 92px Georgia, serif';
    ctx.fillText('ESCAPED!', VIEW_W / 2, 170);
    ctx.fillStyle = '#40260f';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('★ THE TURKEY LIVES TO GOBBLE ANOTHER DAY ★', VIEW_W / 2, 220);
    ctx.fillStyle = '#fff6e0';
    ctx.font = '24px Georgia, serif';
    ctx.fillText('You outran the farmer, the ovens and the carving knives.', VIEW_W / 2, 262);
    this._drawEndStats(ctx, game, 320);
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 30px Georgia, serif';
    if (Math.floor(time * 2) % 2 === 0) ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW_W / 2, 560);
  }

  _drawEndStats(ctx, game, y) {
    const w = game.world;
    ctx.fillStyle = 'rgba(40, 20, 8, 0.62)';
    ctx.beginPath();
    ctx.roundRect(390, y, 500, 120, 14);
    ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCORE  ' + Math.floor(w.score), VIEW_W / 2, y + 40);
    ctx.font = '22px Georgia, serif';
    ctx.fillText('Distance  ' + Math.floor(w.distance) + ' m      Corn  ' + w.corn + '      Feathers  ' + w.feathers, VIEW_W / 2, y + 76);
    ctx.fillText('Best distance: ' + Math.floor(game.best) + ' m', VIEW_W / 2, y + 106);
  }

  drawPaused(ctx) {
    ctx.fillStyle = 'rgba(30, 10, 5, 0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff6e0';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('PAUSED', VIEW_W / 2, 330);
    ctx.font = '24px Georgia, serif';
    ctx.fillText('Press P to keep running — the farmer waits for no turkey.', VIEW_W / 2, 380);
  }
}
