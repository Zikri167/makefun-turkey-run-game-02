// Gobble Dash — the world: obstacles, pickups, haystacks, spawning and
// collisions. The turkey runs in place; everything here scrolls left and
// is recycled once it leaves the screen.

import { GROUND_Y, VIEW_W, TUNE, stageFor, runSpeed, STAGE_STARTS, ESCAPE_DISTANCE } from './config.js';

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// Obstacle shapes per stage. kind decides how it is drawn and what beats it:
// jump clears low ones, slide passes under the swinging knives.
const STAGE_OBSTACLES = {
  0: ['fence', 'fence', 'haybale', 'puddle', 'pumpkin', 'fence', 'haybale'],
  1: ['crate', 'haybale', 'crate', 'pitchfork', 'fence', 'crate', 'pumpkin'],
  2: ['oven', 'knife', 'oven', 'pot', 'knife', 'oven', 'pot'],
};

export class World {
  constructor() {
    this.reset();
  }

  reset() {
    this.distance = 0; // metres
    this.score = 0;
    this.corn = 0;
    this.feathers = 0;
    this.obstacles = [];
    this.pickups = [];
    this.haystacks = [];
    this.floaters = []; // "+10" texts that drift up and fade
    this.nextSpawnX = VIEW_W + 700;
    this.nextHayX = VIEW_W + 900;
    this.nextCornX = VIEW_W + 180;
    this.stage = 0;
    this.stageBanner = '';
    this.stageBannerTimer = 0;
    this.announce = '';
    this.announceTimer = 0;
    this.shake = 0;
    this.escaped = false;
    this._seedOpening();
  }

  _seedOpening() {
    // A gentle opening: a few corn kernels, then the first fence.
    for (let i = 0; i < 4; i++) {
      this.pickups.push({ kind: 'corn', x: 560 + i * 46, y: GROUND_Y - 66, taken: false, bob: i });
    }
    this.obstacles.push(this._makeObstacle('fence', VIEW_W + 260));
  }

  _makeObstacle(kind, x) {
    const base = { kind, x, hit: false, passed: false, swing: rand(0, Math.PI * 2) };
    switch (kind) {
      case 'fence':
        return { ...base, w: 34, h: 74, y: GROUND_Y - 74 };
      case 'haybale':
        return { ...base, w: 72, h: 64, y: GROUND_Y - 64 };
      case 'puddle':
        return { ...base, w: 120, h: 16, y: GROUND_Y - 16 };
      case 'pumpkin':
        return { ...base, w: 56, h: 52, y: GROUND_Y - 52, roll: 0 };
      case 'crate':
        return { ...base, w: 66, h: 66, y: GROUND_Y - 66 };
      case 'pitchfork':
        return { ...base, w: 30, h: 84, y: GROUND_Y - 84 };
      case 'oven':
        return { ...base, w: 96, h: 110, y: GROUND_Y - 110, flame: rand(0, 10) };
      case 'knife':
        // Hangs from a ceiling rail: the blade tip stops above the ground,
        // so a sliding turkey ducks clean under it while a standing or
        // jumping turkey is caught by the blade.
        return { ...base, w: 26, h: 190, y: GROUND_Y - 190, low: true };
      case 'pot':
        return { ...base, w: 84, h: 58, y: GROUND_Y - 58 };
      default:
        return { ...base, w: 40, h: 60, y: GROUND_Y - 60 };
    }
  }

  _makePickup(kind, x, y) {
    return { kind, x, y, taken: false, bob: rand(0, Math.PI * 2) };
  }

  stageName() {
    return ['THE FARMYARD', 'THE BARN', 'THE KITCHEN'][this.stage];
  }

  // Spawns one obstacle cluster plus a corn arc over low obstacles.
  _spawnCluster(speed) {
    const kind = pick(STAGE_OBSTACLES[this.stage]);
    const x = this.nextSpawnX;
    const ob = this._makeObstacle(kind, x);
    this.obstacles.push(ob);
    if (kind === 'fence' || kind === 'haybale' || kind === 'crate' || kind === 'pot') {
      for (let i = 0; i < 3; i++) {
        this.pickups.push(this._makePickup('corn', x - 30 + i * 46, GROUND_Y - 150 - Math.abs(i - 1) * 26));
      }
    } else if (kind === 'oven') {
      this.pickups.push(this._makePickup('corn', x + 130, GROUND_Y - 66));
      this.pickups.push(this._makePickup('corn', x + 176, GROUND_Y - 66));
    }
    if (Math.random() < 0.16) {
      this.pickups.push(this._makePickup('feather', x + rand(120, 260), GROUND_Y - rand(120, 200)));
    }
    if (Math.random() < 0.12) {
      this.pickups.push(this._makePickup('pepper', x + rand(140, 300), GROUND_Y - 70));
    }
    const gap = rand(TUNE.spawnGapMin, TUNE.spawnGapMax) * (1 - Math.min(0.12, speed / 6000));
    this.nextSpawnX = x + ob.w + gap;
  }

  _spawnHaystack() {
    this.haystacks.push({ x: this.nextHayX, w: 110, h: 96, used: false });
    this.nextHayX += rand(2400, 4200);
  }

  addFloater(x, y, text, color) {
    this.floaters.push({ x, y, text, color, life: 0.9 });
  }

  // Returns 'hit' | 'corn' | 'feather' | 'pepper' | 'pie' | null events.
  // The main loop turns them into sounds, score and farmer-gap changes.
  update(dt, turkey, speed) {
    const events = [];
    const dx = speed * dt;
    this.distance += (dx / 50);
    this.score += dx / 50 * TUNE.metreScore;
    // Spawn markers are world positions: they scroll left with everything
    // else, or the course would go empty after the first screenful.
    this.nextSpawnX -= dx;
    this.nextHayX -= dx;
    this.nextCornX -= dx;

    const newStage = stageFor(this.distance);
    if (newStage !== this.stage) {
      this.stage = newStage;
      this.stageBanner = ['THE FARMYARD', 'THE BARN', 'THE KITCHEN'][newStage];
      this.stageBannerTimer = 2.2;
      events.push('stage');
    }
    if (this.stageBannerTimer > 0) this.stageBannerTimer -= dt;
    if (this.announceTimer > 0) this.announceTimer -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 3);

    // Move everything left; recycle what left the screen.
    for (const ob of this.obstacles) {
      ob.x -= dx;
      if (ob.kind === 'pumpkin') ob.roll += dx / 26;
      if (ob.kind === 'knife') ob.swing += dt * 2.4;
      if (ob.kind === 'oven') ob.flame += dt * 6;
      if (!ob.passed && ob.x + ob.w < turkey.x) {
        ob.passed = true;
        this.score += 5; // cleared it cleanly
      }
    }
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -80);
    for (const p of this.pickups) p.x -= dx;
    this.pickups = this.pickups.filter((p) => !p.taken && p.x > -60);
    for (const h of this.haystacks) h.x -= dx;
    this.haystacks = this.haystacks.filter((h) => h.x + h.w > -80);
    for (const f of this.floaters) {
      f.y -= 42 * dt;
      f.life -= dt;
    }
    this.floaters = this.floaters.filter((f) => f.life > 0);

    // Spawn ahead of the right edge.
    while (this.nextSpawnX < VIEW_W + 500) this._spawnCluster(speed);
    while (this.nextHayX < VIEW_W + 500) this._spawnHaystack();
    while (this.nextCornX < VIEW_W + 200) {
      this.pickups.push(this._makePickup('corn', this.nextCornX, GROUND_Y - rand(60, 130)));
      this.nextCornX += rand(420, 700);
    }

    // The turkey can hide only while overlapping a fresh haystack.
    const nearHay = this.haystacks.find(
      (h) => !h.used && turkey.x + turkey.w > h.x + 10 && turkey.x < h.x + h.w - 10,
    );
    if (nearHay && turkey.hiding && !turkey.hidden) {
      turkey.hidden = true;
      nearHay.used = true;
      this.announce = 'HIDDEN!';
      this.announceTimer = 1.4;
      events.push('hide');
    }

    // Collisions: forgiving boxes, and sliding ducks under swinging knives.
    // A just-hurt turkey is briefly invulnerable, so one cluster cannot
    // take two hearts at once.
    const tb = turkey.hitbox();
    const invulnerable = turkey.invulnTimer > 0;
    for (const ob of this.obstacles) {
      if (ob.hit || invulnerable) continue;
      let box = { x: ob.x + 6, y: ob.y + 6, w: ob.w - 12, h: ob.h - 6 };
      if (ob.kind === 'knife') {
        // The blade swings: dangerous only while it hangs low.
        const low = Math.sin(ob.swing) > -0.2;
        if (!low) continue;
        // The blade spans from its rail down to just above a sliding
        // turkey's back: sliding clears it, standing or jumping does not.
        box = { x: ob.x + 4, y: ob.y - 6, w: ob.w - 8, h: 142 };
        if (turkey.sliding) continue; // slid clean under it
      }
      if (ob.kind === 'puddle') {
        box = { x: ob.x + 8, y: ob.y, w: ob.w - 16, h: ob.h };
      }
      if (ob.kind === 'oven') {
        box = { x: ob.x + 10, y: ob.y + 18, w: ob.w - 20, h: ob.h - 18 };
      }
      const overlap =
        tb.x < box.x + box.w && tb.x + tb.w > box.x && tb.y < box.y + box.h && tb.y + tb.h > box.y;
      if (overlap && !turkey.hidden) {
        ob.hit = true;
        this.shake = 1;
        events.push('hit');
      }
    }

    // Pickups.
    for (const p of this.pickups) {
      if (p.taken || turkey.hidden) continue;
      const px = p.x - 16;
      const py = p.y - 16 + Math.sin(p.bob + this.distance) * 4;
      const overlap =
        tb.x < px + 32 && tb.x + tb.w > px && tb.y < py + 32 && tb.y + tb.h > py;
      if (overlap) {
        p.taken = true;
        if (p.kind === 'corn') {
          this.corn += 1;
          this.score += TUNE.cornScore;
          this.addFloater(p.x, p.y - 20, '+10', '#ffd23f');
          events.push('corn');
        } else if (p.kind === 'feather') {
          this.feathers += 1;
          this.score += TUNE.featherScore;
          this.addFloater(p.x, p.y - 20, '+50 GOLDEN FEATHER!', '#fff3b0');
          events.push('feather');
        } else if (p.kind === 'pepper') {
          this.addFloater(p.x, p.y - 20, 'CHILI DASH!', '#ff6b35');
          events.push('pepper');
        }
      }
    }

    // Pie slices ride on haystacks: a reward for hiding well.
    if (this.haystacks.length && Math.random() < dt * 0.02) {
      const h = this.haystacks[0];
      if (!h.pie && !h.used) {
        h.pie = true;
        this.pickups.push(this._makePickup('pie', h.x + 40, GROUND_Y - 140));
      }
    }
    for (const p of this.pickups) {
      if (p.kind === 'pie' && !p.taken && !turkey.hidden) {
        const px = p.x - 16;
        const py = p.y - 16;
        const overlap =
          tb.x < px + 32 && tb.x + tb.w > px && tb.y < py + 32 && tb.y + tb.h > py;
        if (overlap) {
          p.taken = true;
          this.addFloater(p.x, p.y - 20, '+1 HEART', '#ff7a9e');
          events.push('pie');
        }
      }
    }

    if (this.distance >= ESCAPE_DISTANCE && !this.escaped) {
      this.escaped = true;
      events.push('escaped');
    }
    return events;
  }
}
