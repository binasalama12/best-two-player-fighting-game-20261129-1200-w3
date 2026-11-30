// One fighter: body, physics, attack phases and taking hits.
// Movement runs in fixed steps; an attack walks startup, active
// and recovery frames from the move table in config.js.
import { ARENA, CHIP_RATIO, GRAVITY, METER_MAX, MOVES, SPECIAL_COST } from './config.js';

export const BODY_W = 52;
export const BODY_H = 118;

export class Fighter {
  constructor(def, index) {
    this.def = def;
    this.index = index;
    this.name = def.name;
    this.maxHealth = def.health;
    this.reset(def.startX, index === 0 ? 1 : -1);
  }

  reset(x, facing) {
    this.x = x;
    this.y = ARENA.floorY;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.health = this.maxHealth;
    this.meter = 0;
    this.state = 'idle';
    this.stateT = 0;
    this.move = null;
    this.moveHitDone = false;
    this.pendingProjectile = false;
    this.blocking = false;
    this.flashT = 0;
  }

  get grounded() {
    return this.y >= ARENA.floorY;
  }

  get busy() {
    return this.state === 'attack' || this.state === 'hitstun' ||
      this.state === 'blockstun' || this.state === 'ko';
  }

  faceToward(opponent) {
    if (!this.busy) this.facing = opponent.x >= this.x ? 1 : -1;
  }

  startAttack(name, events) {
    const move = MOVES[name];
    if (!move || this.busy || !this.grounded) return false;
    if (name === 'special') {
      if (this.meter < SPECIAL_COST) return false;
      this.meter -= SPECIAL_COST;
      events.push('special');
    } else {
      events.push('swing');
    }
    this.state = 'attack';
    this.stateT = 0;
    this.move = name;
    this.moveHitDone = false;
    this.pendingProjectile = name === 'special';
    this.vx = 0;
    return true;
  }

  attackPhase() {
    if (this.state !== 'attack' || !this.move) return null;
    const m = MOVES[this.move];
    if (this.stateT < m.startup) return 'startup';
    if (this.stateT < m.startup + m.active) return 'active';
    return 'recovery';
  }

  hitbox() {
    if (this.attackPhase() !== 'active' || !this.move || this.move === 'special') return null;
    const m = MOVES[this.move];
    const reach = m.range;
    const x0 = this.facing > 0 ? this.x + 18 : this.x - 18 - reach;
    const top = this.move === 'kick' ? this.y - 62 : this.y - 96;
    return { x: x0, y: top, w: reach, h: 34 };
  }

  bodyBox() {
    return { x: this.x - BODY_W / 2, y: this.y - BODY_H, w: BODY_W, h: BODY_H };
  }

  takeHit(moveName, fromDir, wasBlocking, events) {
    const m = MOVES[moveName];
    const blocked = wasBlocking && this.grounded;
    const damage = blocked ? Math.max(1, Math.round(m.damage * CHIP_RATIO)) : m.damage;
    this.health = Math.max(0, this.health - damage);
    this.meter = Math.min(METER_MAX, this.meter + (blocked ? 6 : 10));
    this.vx = fromDir * m.knockback;
    this.flashT = 6;
    this.move = null;
    this.pendingProjectile = false;
    if (this.health <= 0) {
      this.state = 'ko';
      this.stateT = 0;
      events.push('ko');
    } else {
      this.state = blocked ? 'blockstun' : 'hitstun';
      this.stateT = 0;
      this.stunFor = blocked ? m.blockstun : m.hitstun;
      events.push(blocked ? 'block' : 'hit');
    }
    return { damage, blocked };
  }

  update(state, opponent, events) {
    this.stateT++;
    if (this.flashT > 0) this.flashT--;
    this.blocking = false;
    if (this.state === 'ko') {
      this.applyPhysics();
      return;
    }
    if (this.state === 'hitstun' || this.state === 'blockstun') {
      if (this.stateT >= (this.stunFor || 8)) {
        this.state = 'idle';
        this.stateT = 0;
      }
      this.applyPhysics();
      return;
    }
    if (this.state === 'attack') {
      const m = MOVES[this.move];
      const total = m.startup + m.active + m.recovery;
      if (this.pendingProjectile && this.stateT === m.startup) {
        // World watches this flag on the first active step and fires.
      }
      if (this.stateT >= total) {
        this.state = 'idle';
        this.stateT = 0;
        this.move = null;
      }
      this.applyPhysics();
      return;
    }
    // Free to act: block, attack, jump, walk.
    this.faceToward(opponent);
    if (state.block && this.grounded) {
      this.blocking = true;
      this.state = 'block';
      this.vx = 0;
      this.applyPhysics();
      return;
    }
    if (state.jab) { this.startAttack('jab', events); this.applyPhysics(); return; }
    if (state.kick) { this.startAttack('kick', events); this.applyPhysics(); return; }
    if (state.special) { this.startAttack('special', events); this.applyPhysics(); return; }
    if ((state.jumpPressed || state.jump) && this.grounded) {
      this.vy = this.def.jumpVelocity;
      this.y -= 1;
      events.push('jump');
    }
    let dir = 0;
    if (state.left) dir -= 1;
    if (state.right) dir += 1;
    this.vx = dir * this.def.walkSpeed;
    this.state = !this.grounded ? 'jump' : dir !== 0 ? 'walk' : 'idle';
    this.applyPhysics();
  }

  applyPhysics() {
    this.x += this.vx;
    if (this.state === 'hitstun' || this.state === 'blockstun') {
      this.vx *= 0.8; // knockback slides out instead of stopping dead
    } else if (this.state !== 'attack' && this.grounded) {
      this.vx = 0;
    }
    if (!this.grounded || this.vy < 0) {
      this.vy += GRAVITY;
      this.y += this.vy;
      if (this.y >= ARENA.floorY) {
        this.y = ARENA.floorY;
        this.vy = 0;
      }
    }
    if (this.x < ARENA.wallPad) this.x = ARENA.wallPad;
    if (this.x > ARENA.width - ARENA.wallPad) this.x = ARENA.width - ARENA.wallPad;
  }
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
