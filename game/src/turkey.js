// Gobble Dash — the turkey: physics, states and its hand-drawn look.
// The turkey runs in place at TURKEY_X while the world scrolls past it.

import { GROUND_Y, TURKEY_X, TUNE } from './config.js';

export const TURKEY_W = 74;
export const TURKEY_H = 86;

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = TURKEY_X;
    this.y = GROUND_Y - TURKEY_H; // top edge; feet stand on GROUND_Y
    this.vy = 0;
    this.onGround = true;
    this.sliding = false;
    this.slideTimer = 0;
    this.hiding = false;
    this.hideTimer = 0;
    this.hideCooldown = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.hurtTimer = 0;
    this.invulnTimer = 0;
    this.jumpHoldTimer = 0;
    this.runCycle = 0; // drives the leg animation
    this.hidden = false; // fully tucked into a haystack
  }

  get w() {
    return this.sliding ? 96 : TURKEY_W;
  }

  get h() {
    return this.sliding ? 46 : TURKEY_H;
  }

  // A forgiving hitbox: smaller than the drawing, so near-misses feel fair.
  hitbox() {
    const padX = 12;
    const padTop = this.sliding ? 10 : 14;
    return {
      x: this.x + padX,
      y: this.y + padTop,
      w: this.w - padX * 2,
      h: this.h - padTop - 2,
    };
  }

  tryJump() {
    if (this.hiding || this.hidden) return false;
    if (!this.onGround) return false;
    this.vy = -TUNE.jumpVelocity;
    this.onGround = false;
    this.sliding = false;
    this.jumpHoldTimer = TUNE.jumpHoldTime;
    return true;
  }

  trySlide() {
    if (!this.onGround || this.hiding || this.hidden) return false;
    this.sliding = true;
    this.slideTimer = TUNE.slideTime;
    return true;
  }

  tryDash() {
    if (this.dashCooldown > 0 || this.hiding || this.hidden) return false;
    this.dashTimer = TUNE.dashTime;
    this.dashCooldown = TUNE.dashCooldown;
    return true;
  }

  tryHide() {
    if (!this.onGround || this.hideCooldown > 0 || this.hiding || this.hidden) return false;
    this.hiding = true;
    this.hideTimer = TUNE.hideTime;
    this.hideCooldown = TUNE.hideTime + TUNE.hideCooldown;
    this.sliding = false;
    return true;
  }

  hurt() {
    // A short stumble plus brief invulnerability, so one mistake never
    // chains into two hits from the same cluster of obstacles.
    this.hurtTimer = 0.9;
    this.invulnTimer = 0.9;
    this.vy = -420;
    this.onGround = false;
  }

  update(dt, jumpHeld) {
    if (this.dashCooldown > 0) this.dashCooldown -= dt;
    if (this.hideCooldown > 0) this.hideCooldown -= dt;
    if (this.hurtTimer > 0) this.hurtTimer -= dt;
    if (this.invulnTimer > 0) this.invulnTimer -= dt;

    if (this.hiding) {
      this.hideTimer -= dt;
      if (this.hideTimer <= 0) {
        this.hiding = false;
        this.hidden = false;
      }
    }
    if (this.sliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) this.sliding = false;
    }

    // Holding jump a moment longer lifts the turkey a little higher.
    if (!this.onGround && jumpHeld && this.jumpHoldTimer > 0 && this.vy < 0) {
      this.vy -= TUNE.jumpHoldBoost * dt * 6;
      this.jumpHoldTimer -= dt;
    }

    if (!this.onGround) {
      this.vy += TUNE.gravity * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y - this.h) {
        this.y = GROUND_Y - this.h;
        this.vy = 0;
        this.onGround = true;
      }
    }
    this.runCycle += dt * (this.onGround ? 14 : 4);
  }

  // The turkey, drawn with canvas shapes only: fanned tail, plump brown
  // body, red wattle, orange beak, skinny running legs.
  draw(ctx, time) {
    if (this.hidden) return; // tucked inside the haystack: nothing to see
    ctx.save();
    const cx = this.x + this.w / 2;
    const feetY = this.y + this.h;
    const blink = this.hurtTimer > 0 && Math.floor(time * 18) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;

    if (this.sliding) {
      this._drawSlide(ctx, cx, feetY);
    } else {
      this._drawRun(ctx, cx, feetY, time);
    }
    ctx.restore();
  }

  _drawRun(ctx, cx, feetY, time) {
    const legSwing = Math.sin(this.runCycle) * 14;
    const airborne = !this.onGround;
    const bodyY = feetY - 52;

    // Tail feathers, fanned behind.
    ctx.save();
    ctx.translate(cx - 26, bodyY + 6);
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.42);
      ctx.fillStyle = i % 2 === 0 ? '#8a5a2b' : '#a86f3c';
      ctx.beginPath();
      ctx.ellipse(0, -26, 9, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5d3a1a';
      ctx.beginPath();
      ctx.ellipse(0, -44, 4, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Legs: two skinny orange legs, scissoring while running.
    ctx.strokeStyle = '#e8912d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const legA = airborne ? -8 : legSwing;
    const legB = airborne ? 10 : -legSwing;
    ctx.beginPath();
    ctx.moveTo(cx - 6, feetY - 26);
    ctx.lineTo(cx - 6 + legA, feetY - 2);
    ctx.moveTo(cx + 8, feetY - 26);
    ctx.lineTo(cx + 8 + legB, feetY - 2);
    ctx.stroke();

    // Plump body.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(cx + 2, bodyY + 8, 34, 30, -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#96683a';
    ctx.beginPath();
    ctx.ellipse(cx + 6, bodyY + 16, 26, 20, -0.12, 0, Math.PI * 2);
    ctx.fill();

    // Wing, flapping a little.
    const flap = airborne ? -0.9 : Math.sin(this.runCycle) * 0.25;
    ctx.save();
    ctx.translate(cx - 2, bodyY + 4);
    ctx.rotate(flap);
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.ellipse(-6, 8, 20, 12, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Head and neck.
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(cx + 26, bodyY - 22, 10, 20, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a86f3c';
    ctx.beginPath();
    ctx.arc(cx + 30, bodyY - 40, 15, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#f5a623';
    ctx.beginPath();
    ctx.moveTo(cx + 40, bodyY - 44);
    ctx.lineTo(cx + 56, bodyY - 38);
    ctx.lineTo(cx + 40, bodyY - 33);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#d9382b';
    ctx.beginPath();
    ctx.ellipse(cx + 38, bodyY - 28, 5, 9, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(cx + 34, bodyY - 44, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + 35, bodyY - 45, 1.2, 0, Math.PI * 2);
    ctx.fill();
    // Snood.
    ctx.strokeStyle = '#d9382b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + 40, bodyY - 50);
    ctx.quadraticCurveTo(cx + 46, bodyY - 44, cx + 42, bodyY - 36);
    ctx.stroke();
  }

  _drawSlide(ctx, cx, feetY) {
    // Low and stretched: body horizontal, tail up behind, legs tucked.
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(cx - 14, feetY - 34, 12, 26, -0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(cx + 4, feetY - 18, 40, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#96683a';
    ctx.beginPath();
    ctx.ellipse(cx + 8, feetY - 14, 30, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head low, beak forward.
    ctx.fillStyle = '#a86f3c';
    ctx.beginPath();
    ctx.arc(cx + 44, feetY - 26, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5a623';
    ctx.beginPath();
    ctx.moveTo(cx + 54, feetY - 30);
    ctx.lineTo(cx + 68, feetY - 25);
    ctx.lineTo(cx + 54, feetY - 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d9382b';
    ctx.beginPath();
    ctx.ellipse(cx + 52, feetY - 16, 4, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(cx + 48, feetY - 30, 3, 0, Math.PI * 2);
    ctx.fill();
    // Feet sticking out behind.
    ctx.strokeStyle = '#e8912d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 34, feetY - 10);
    ctx.lineTo(cx - 48, feetY - 2);
    ctx.moveTo(cx - 30, feetY - 16);
    ctx.lineTo(cx - 44, feetY - 8);
    ctx.stroke();
  }
}
