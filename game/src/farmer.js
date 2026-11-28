// Gobble Dash — the farmer: a chaser who gains on every stumble and
// searches the haystacks when the turkey hides. He never teleports; the
// gap between him and the turkey is the run's real health bar.

import { GROUND_Y, TUNE } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = TUNE.farmerGapStart; // px behind the turkey's left edge
    this.searching = false;
    this.searchTimer = 0;
    this.grabbing = false;
    this.runCycle = 0;
    this.spotted = false; // close enough that the turkey should worry
    this.wasSpotted = false;
  }

  // x position of the farmer's feet, from the turkey's x.
  xFor(turkeyX) {
    return turkeyX - this.gap;
  }

  update(dt, turkeyHidden, speed) {
    this.runCycle += dt * (speed / 34);
    if (this.grabbing) return;

    if (turkeyHidden) {
      // The turkey vanished into a haystack: the farmer stops, scratches
      // his head and looks around instead of running on.
      if (!this.searching) {
        this.searching = true;
        this.searchTimer = 1.4;
      }
      this.searchTimer -= dt;
      if (this.searchTimer <= 0) {
        // Gave up and ran on past the haystack; the turkey slips away.
        this.searching = false;
        this.gap = Math.min(TUNE.farmerGapMax, this.gap + TUNE.hideGap);
      }
      return;
    }
    this.searching = false;
    // Clean running slowly opens the gap again.
    this.gap = Math.min(TUNE.farmerGapMax, this.gap + TUNE.farmerGainPerSecond * dt);
    this.spotted = this.gap < 75;
  }

  stumble() {
    this.gap = Math.max(0, this.gap - TUNE.farmerLossOnHit);
  }

  catchTurkey() {
    this.grabbing = true;
  }

  get caught() {
    return this.gap <= TUNE.farmerCatchGap;
  }

  draw(ctx, turkeyX, time) {
    const x = this.xFor(turkeyX);
    if (x < -160) return; // fully off the left edge
    const feetY = GROUND_Y;
    const legSwing = this.searching ? 0 : Math.sin(this.runCycle) * 12;
    const bodyY = feetY - 58;
    ctx.save();

    if (this.searching) {
      // Scratching his head, looking left and right.
      const look = Math.sin(time * 3) * 8;
      this._drawBody(ctx, x, feetY, bodyY, 0, look, true);
      this._bubble(ctx, x + 10, bodyY - 108, '?', '#ffd23f');
    } else {
      this._drawBody(ctx, x, feetY, bodyY, legSwing, 0, false);
      if (this.spotted && !this.grabbing) {
        this._bubble(ctx, x + 14, bodyY - 108, '!', '#ff4d2e');
      }
    }
    ctx.restore();
  }

  _bubble(ctx, x, y, text, color) {
    ctx.fillStyle = '#fff6e0';
    ctx.strokeStyle = '#40260f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 16);
    ctx.lineTo(x - 2, y + 30);
    ctx.lineTo(x + 6, y + 15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = color;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 1);
  }

  _drawBody(ctx, x, feetY, bodyY, legSwing, look, scratching) {
    // Legs: blue overalls, running scissor.
    ctx.strokeStyle = '#2f4d8f';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 4, feetY - 34);
    ctx.lineTo(x - 4 + legSwing, feetY - 2);
    ctx.moveTo(x + 10, feetY - 34);
    ctx.lineTo(x + 10 - legSwing, feetY - 2);
    ctx.stroke();
    // Boots.
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(x - 10 + legSwing - 4, feetY - 8, 16, 8);
    ctx.fillRect(x + 4 - legSwing - 2, feetY - 8, 16, 8);

    // Torso: red checked shirt under denim overalls.
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.roundRect(x - 16, bodyY - 6, 44, 42, 8);
    ctx.fill();
    ctx.fillStyle = '#2f4d8f';
    ctx.beginPath();
    ctx.roundRect(x - 12, bodyY + 8, 36, 28, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(x + 6, bodyY + 20, 4, 0, Math.PI * 2);
    ctx.fill();

    // Arm reaching forward with the pitchfork; the other pumps while running.
    const reach = this.grabbing ? 26 : 14;
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x + 22, bodyY + 4);
    ctx.lineTo(x + 22 + reach, bodyY + 12);
    ctx.stroke();
    ctx.strokeStyle = '#e8b06a';
    ctx.beginPath();
    ctx.moveTo(x + 20, bodyY + 16);
    ctx.lineTo(x + 20 - legSwing * 0.5, bodyY + 30);
    ctx.stroke();

    // Pitchfork in the reaching hand.
    const px = x + 22 + reach + 6;
    ctx.strokeStyle = '#8a6b3f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(px - 6, bodyY + 44);
    ctx.lineTo(px + 16, bodyY - 52);
    ctx.stroke();
    ctx.strokeStyle = '#c8c8d0';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(px + 16 + i * 7, bodyY - 52);
      ctx.lineTo(px + 20 + i * 7, bodyY - 70);
      ctx.stroke();
    }

    // Head: sun-weathered face, moustache, straw hat.
    ctx.fillStyle = '#e8b06a';
    ctx.beginPath();
    ctx.arc(x + 12 + look, bodyY - 20, 15, 0, Math.PI * 2);
    ctx.fill();
    // Moustache.
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.ellipse(x + 20 + look, bodyY - 14, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Angry eyes.
    ctx.strokeStyle = '#1d1d1d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 16 + look, bodyY - 28);
    ctx.lineTo(x + 24 + look, bodyY - 25);
    ctx.stroke();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(x + 20 + look, bodyY - 24, 2, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = '#e8c85a';
    ctx.beginPath();
    ctx.ellipse(x + 12 + look, bodyY - 32, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 12 + look, bodyY - 36, 14, 10, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#b3402f';
    ctx.fillRect(x - 2 + look, bodyY - 38, 28, 5);

    if (scratching) {
      // One hand up, scratching his head.
      ctx.strokeStyle = '#e8b06a';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(x - 12, bodyY + 10);
      ctx.lineTo(x - 22, bodyY - 22);
      ctx.stroke();
    }
  }
}
