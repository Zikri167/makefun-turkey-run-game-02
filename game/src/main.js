// Gobble Dash — boot, game loop and state machine.
// States: title -> play -> caught | escaped, with pause on top of play.
// A ?scene= URL parameter stages one exact frame for screenshots:
// title, farm, barn, kitchen, caught or escaped. The staged frame is a
// real render of this same code, frozen so the shot is repeatable.

import { VIEW_W, VIEW_H, TUNE, ESCAPE_DISTANCE, runSpeed, stageFor } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import { Renderer } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('game-state');

// Any uncaught error is reported in the page title so a headless
// play-test can see it without opening devtools.
window.addEventListener('error', (e) => {
  document.title = 'ERR: ' + (e.message || 'unknown');
  if (statusEl) statusEl.textContent = 'error: ' + (e.message || 'unknown');
});

const params = new URLSearchParams(location.search);
const sceneParam = params.get('scene');

class Game {
  constructor() {
    this.sounds = new SoundBank();
    this.input = new Input(canvas);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World();
    this.renderer = new Renderer(ctx);
    this.state = 'title';
    this.hearts = TUNE.maxHearts;
    this.best = 0;
    this.time = 0;
    this.last = performance.now();
    this.paused = false;
    this.frozen = false; // a staged screenshot frame: draw once, never update
    this.stageAnnounced = -1;
    try {
      this.best = Number(localStorage.getItem('gobble-dash-best') || 0) || 0;
    } catch (e) {
      this.best = 0;
    }
    if (sceneParam) this._stageScene(sceneParam);
  }

  hud() {
    return {
      score: this.world.score,
      distance: this.world.distance,
      hearts: this.hearts,
      corn: this.world.corn,
      dashReady: this.turkey.dashCooldown <= 0,
      hideReady: this.turkey.hideCooldown <= 0,
      farmerGap: this.farmer.gap,
      stage: this.world.stage,
    };
  }

  saveBest() {
    const d = Math.floor(this.world.distance);
    if (d > this.best) {
      this.best = d;
      try {
        localStorage.setItem('gobble-dash-best', String(d));
      } catch (e) {
        // Private mode or blocked storage: the best score just lives here.
      }
    }
  }

  startRun() {
    this.turkey.reset();
    this.farmer.reset();
    this.world.reset();
    this.hearts = TUNE.maxHearts;
    this.state = 'play';
    this.paused = false;
    this.stageAnnounced = 0;
    this.world.stageBanner = 'THE FARMYARD';
    this.world.stageBannerTimer = 2.2;
    this.sounds.unlock();
    this.sounds.gobble();
    this._report('play');
  }

  endRun(escaped) {
    this.saveBest();
    this.state = escaped ? 'escaped' : 'caught';
    if (escaped) this.sounds.escaped();
    else this.sounds.caught();
    this._report(this.state);
  }

  _report(state) {
    document.title = 'Gobble Dash — ' + state;
    if (statusEl) {
      statusEl.textContent =
        state + ' score=' + Math.floor(this.world.score) +
        ' dist=' + Math.floor(this.world.distance) +
        ' hearts=' + this.hearts;
    }
  }

  // ---- staged scenes for screenshots ----------------------------------
  // Each one builds a real game situation with the normal constructors,
  // then freezes the loop so the frame never changes.

  _stageScene(name) {
    this.frozen = true;
    if (name === 'title') {
      this.state = 'title';
      this.time = 1.2;
    } else if (name === 'farm' || name === 'barn' || name === 'kitchen') {
      const stageIndex = name === 'farm' ? 0 : name === 'barn' ? 1 : 2;
      this.state = 'play';
      this.world.reset();
      this.world.distance = stageIndex === 0 ? 132 : stageIndex === 1 ? 512 : 914;
      this.world.stage = stageIndex;
      this.world.score = stageIndex === 0 ? 1840 : stageIndex === 1 ? 7310 : 12840;
      this.world.corn = stageIndex === 0 ? 14 : stageIndex === 1 ? 31 : 47;
      this.hearts = stageIndex === 2 ? 2 : 3;
      this.farmer.gap = name === 'kitchen' ? 58 : 132;
      this.farmer.spotted = name === 'kitchen';
      // A mid-air turkey over a fence, corn arc overhead, farmer behind.
      this.turkey.y = 430;
      this.turkey.vy = -220;
      this.turkey.onGround = false;
      this.turkey.runCycle = 2.4;
      this.world.obstacles = [];
      this.world.pickups = [];
      this.world.haystacks = [];
      const kinds = stageIndex === 0
        ? ['fence', 'haybale', 'pumpkin']
        : stageIndex === 1
          ? ['crate', 'pitchfork', 'haybale']
          : ['oven', 'knife', 'pot'];
      let x = 520;
      for (const kind of kinds) {
        const ob = this.world._makeObstacle(kind, x);
        if (kind === 'knife') ob.swing = 0.9;
        if (kind === 'oven') ob.flame = 2;
        this.world.obstacles.push(ob);
        x += 300;
      }
      for (let i = 0; i < 3; i++) {
        this.world.pickups.push(this.world._makePickup('corn', 560 + i * 46, 430 - Math.abs(i - 1) * 26));
      }
      this.world.pickups.push(this.world._makePickup('feather', 1080, 380));
      this.world.haystacks.push({ x: 980, w: 110, h: 96, used: false });
      if (name === 'kitchen') {
        this.world.stageBanner = 'THE KITCHEN';
        this.world.stageBannerTimer = 2.2;
      }
      this.time = 1.2;
    } else if (name === 'caught') {
      this.state = 'caught';
      this.world.score = 6420;
      this.world.distance = 486;
      this.world.corn = 22;
      this.world.feathers = 1;
      this.best = 612;
      this.hearts = 0;
      this.time = 1.2;
    } else if (name === 'escaped') {
      this.state = 'escaped';
      this.world.score = 18480;
      this.world.distance = ESCAPE_DISTANCE;
      this.world.corn = 58;
      this.world.feathers = 4;
      this.best = ESCAPE_DISTANCE;
      this.hearts = 2;
      this.time = 1.2;
    }
    this._report('scene-' + name);
    this.render();
  }

  // ---- update -----------------------------------------------------------

  update(dt) {
    this.time += dt;
    const edges = this.input.eatEdges();

    if (edges.mute) {
      const muted = this.sounds.toggleMute();
      this.world.announce = muted ? 'SOUND OFF' : 'SOUND ON';
      this.world.announceTimer = 1;
    }
    if (edges.any) this.sounds.unlock();

    if (this.state === 'title') {
      if (edges.confirm || edges.click || edges.jump) this.startRun();
      return;
    }
    if (this.state === 'caught' || this.state === 'escaped') {
      if (edges.restart || edges.confirm || edges.click || edges.jump) this.startRun();
      return;
    }
    // Playing.
    if (edges.pause) {
      this.paused = !this.paused;
      this._report(this.paused ? 'paused' : 'play');
      return;
    }
    if (this.paused) return;

    const speed = runSpeed(this.world.distance, this.world.stage);
    const dashing = this.turkey.dashTimer > 0;
    const realSpeed = dashing ? speed * TUNE.dashMultiplier : speed;
    if (this.turkey.dashTimer > 0) this.turkey.dashTimer -= dt;

    if (edges.jump) {
      if (this.turkey.tryJump()) this.sounds.jump();
    }
    if (edges.slide) {
      if (this.turkey.trySlide()) this.sounds.slide();
    }
    if (edges.dash) {
      if (this.turkey.tryDash()) {
        this.sounds.dash();
        this.farmer.gap = Math.min(TUNE.farmerGapMax, this.farmer.gap + TUNE.dashGap);
      }
    }
    if (edges.hide) {
      if (this.turkey.tryHide()) this.sounds.hide();
    }

    this.turkey.update(dt, this.input.jumpHeld);
    this.farmer.update(dt, this.turkey.hidden, realSpeed);
    const events = this.world.update(dt, this.turkey, realSpeed);
    for (const ev of events) {
      if (ev === 'hit') {
        this.hearts -= 1;
        this.sounds.hurt();
        this.turkey.hurt();
        this.farmer.stumble();
        this.world.addFloater(this.turkey.x + 40, this.turkey.y - 10, 'OUCH!', '#ff4d2e');
        if (this.hearts <= 0 || this.farmer.caught) {
          this.farmer.catchTurkey();
          this.endRun(false);
          return;
        }
      } else if (ev === 'corn') {
        this.sounds.corn();
        this.farmer.gap = Math.min(TUNE.farmerGapMax, this.farmer.gap + TUNE.cornGap);
      } else if (ev === 'feather') {
        this.sounds.feather();
        this.farmer.gap = Math.min(TUNE.farmerGapMax, this.farmer.gap + TUNE.featherGap);
      } else if (ev === 'pepper') {
        this.sounds.dash();
        this.turkey.dashCooldown = 0;
      } else if (ev === 'pie') {
        this.sounds.heart();
        this.hearts = Math.min(TUNE.maxHearts, this.hearts + 1);
      } else if (ev === 'hide') {
        this.sounds.gobble();
      } else if (ev === 'stage') {
        this.sounds.stageClear();
      } else if (ev === 'escaped') {
        this.endRun(true);
        return;
      }
    }

    // The farmer's "!" warning: a short alarm the first time he gets close.
    if (this.farmer.spotted && !this.farmer.wasSpotted) {
      this.sounds.spotted();
      this.world.announce = 'SPOTTED! RUN!';
      this.world.announceTimer = 1.2;
    }
    this.farmer.wasSpotted = this.farmer.spotted;

    if (this.farmer.caught) {
      this.farmer.catchTurkey();
      this.endRun(false);
    }
  }

  // ---- render -----------------------------------------------------------

  render() {
    const stage = stageFor(this.world.distance);
    ctx.save();
    if (this.world.shake > 0) {
      ctx.translate((Math.random() - 0.5) * 10 * this.world.shake, (Math.random() - 0.5) * 8 * this.world.shake);
    }

    if (this.state === 'title') {
      this.renderer.drawTitle(ctx, this.best, this.time);
    } else if (this.state === 'caught') {
      this.renderer.drawCaught(ctx, this, this.time);
    } else if (this.state === 'escaped') {
      this.renderer.drawEscaped(ctx, this, this.time);
    } else {
      this.renderer.drawBackground(ctx, stage, this.world.distance * 50, this.time);
      this.renderer.drawGround(ctx, stage, this.world.distance * 50);
      for (const h of this.world.haystacks) this.renderer.drawHaystack(ctx, h, this.time);
      for (const ob of this.world.obstacles) this.renderer.drawObstacle(ctx, ob, this.time);
      for (const p of this.world.pickups) {
        if (!p.taken) this.renderer.drawPickup(ctx, p, this.time);
      }
      // The farmer runs behind the turkey, drawn first so the turkey pops.
      this.farmer.draw(ctx, this.turkey.x, this.time);
      this.turkey.draw(ctx, this.time);
      this.renderer.drawHUD(ctx, this);
      if (this.world.stageBannerTimer > 0) {
        this.renderer.drawBanner(ctx, this.world.stageBanner, 'The farmer is getting faster…', this.time);
      } else if (this.world.announceTimer > 0) {
        this.renderer.drawBanner(ctx, this.world.announce, '', this.time);
      }
      if (this.paused) this.renderer.drawPaused(ctx);
    }
    ctx.restore();
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (!this.frozen) {
      this.update(dt);
      this.render();
    }
    requestAnimationFrame((t) => this.frame(t));
  }
}

const game = new Game();
// Exposed for play-testing (a headless browser can read the live state
// and drive the game); the game itself never reads this back.
window.__game = game;
document.title = 'Gobble Dash — ' + game.state;
if (!game.frozen) requestAnimationFrame((t) => game.frame(t));
