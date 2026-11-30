// Match state: two fighters, projectiles, particles, the round
// clock and the screen flow title -> fight -> roundEnd -> matchEnd.
import {
  ARENA, FIGHTER_DEFS, MOVES, ROUND_SECONDS, STEPS_PER_SECOND, WINS_NEEDED,
} from './config.js';
import { Fighter, boxesOverlap } from './fighter.js';
import { blankState } from './input.js';
import { createRng } from './rng.js';

export class World {
  constructor(seed = 1) {
    this.rng = createRng(seed);
    this.fighters = FIGHTER_DEFS.map((def, i) => new Fighter(def, i));
    this.projectiles = [];
    this.particles = [];
    this.events = [];
    this.screen = 'title';
    this.wins = [0, 0];
    this.round = 1;
    this.timerSteps = ROUND_SECONDS * STEPS_PER_SECOND;
    this.phaseT = 0;
    this.announceT = 0;
    this.shake = 0;
    this.hitstop = 0;
    this.roundWinner = -1;
    this.matchWinner = -1;
    this.lastHit = null;
  }

  startMatch() {
    this.wins = [0, 0];
    this.round = 1;
    this.matchWinner = -1;
    this.startRound();
  }

  startRound() {
    this.fighters[0].reset(FIGHTER_DEFS[0].startX, 1);
    this.fighters[1].reset(FIGHTER_DEFS[1].startX, -1);
    this.projectiles = [];
    this.particles = [];
    this.timerSteps = ROUND_SECONDS * STEPS_PER_SECOND;
    this.phaseT = 0;
    this.roundWinner = -1;
    this.announceT = 110;
    this.screen = 'fight';
    this.events.push('count');
  }

  get timerSeconds() {
    return Math.max(0, Math.ceil(this.timerSteps / STEPS_PER_SECOND));
  }

  spawnProjectile(owner) {
    const m = MOVES.special;
    this.projectiles.push({
      owner: owner.index,
      x: owner.x + owner.facing * 46,
      y: owner.y - 84,
      vx: owner.facing * m.projectileSpeed,
      life: 150,
      r: 17,
    });
  }

  burst(x, y, color, count, power) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x, y,
        vx: this.rng.range(-power, power),
        vy: this.rng.range(-power, 1),
        life: this.rng.int(10, 26),
        maxLife: 26,
        color,
        size: this.rng.range(2, 5),
      });
    }
  }

  dust(x) {
    this.burst(x, ARENA.floorY - 4, '#8d97b8', 5, 1.6);
  }

  endRound(winner) {
    this.roundWinner = winner;
    if (winner >= 0) this.wins[winner]++;
    this.phaseT = 0;
    this.shake = Math.max(this.shake, 7);
    if (this.wins[0] >= WINS_NEEDED || this.wins[1] >= WINS_NEEDED) {
      this.matchWinner = this.wins[0] > this.wins[1] ? 0 : 1;
      this.screen = 'matchEnd';
    } else {
      this.screen = 'roundEnd';
    }
  }

  update(s1, s2) {
    const states = [s1 || blankState(), s2 || blankState()];
    if (this.screen === 'roundEnd') {
      this.phaseT++;
      this.updateParticles();
      if (this.phaseT === 40) this.events.push('count');
      if (this.phaseT > 170) {
        this.round++;
        this.startRound();
      }
      return;
    }
    if (this.screen !== 'fight') {
      this.updateParticles();
      return;
    }
    if (this.announceT > 0) {
      this.announceT--;
      if (this.announceT === 45) this.events.push('fight');
      this.updateParticles();
      return;
    }
    if (this.hitstop > 0) {
      this.hitstop--;
      this.updateParticles();
      return;
    }
    const [a, b] = this.fighters;
    a.update(states[0], b, this.events);
    b.update(states[1], a, this.events);
    this.separateBodies();
    this.resolveMelee(a, b);
    this.resolveMelee(b, a);
    this.updateProjectiles();
    this.updateParticles();
    if (this.shake > 0) this.shake *= 0.86;
    if (a.state === 'ko' || b.state === 'ko') {
      this.endRound(a.state === 'ko' ? 1 : 0);
      return;
    }
    this.timerSteps--;
    if (this.timerSteps <= 0) {
      this.endRound(a.health === b.health ? -1 : a.health > b.health ? 0 : 1);
    }
  }

  separateBodies() {
    const [a, b] = this.fighters;
    const minGap = 46;
    if (Math.abs(a.x - b.x) < minGap && Math.abs(a.y - b.y) < 90) {
      const push = (minGap - Math.abs(a.x - b.x)) / 2;
      const dir = a.x <= b.x ? -1 : 1;
      a.x += dir * push;
      b.x -= dir * push;
    }
  }

  resolveMelee(att, def) {
    if (att.moveHitDone || !att.move) return;
    // Specials fire a projectile on the first active step instead.
    if (att.move === 'special') {
      if (att.pendingProjectile && att.attackPhase() === 'active') {
        att.pendingProjectile = false;
        att.moveHitDone = true;
        this.spawnProjectile(att);
      }
      return;
    }
    const box = att.hitbox();
    if (!box) return;
    if (boxesOverlap(box, def.bodyBox()) && def.state !== 'ko') {
      att.moveHitDone = true;
      const wasBlocking = def.blocking || def.state === 'block';
      const result = def.takeHit(att.move, att.facing, wasBlocking, this.events);
      att.meter = Math.min(100, att.meter + MOVES[att.move].meterGain);
      this.lastHit = { x: def.x - att.facing * 20, y: def.y - 88, blocked: result.blocked };
      this.burst(this.lastHit.x, this.lastHit.y, result.blocked ? '#ffd76a' : '#ff9d5c', result.blocked ? 8 : 13, 3.4);
      this.shake = Math.max(this.shake, result.blocked ? 2 : 4);
      // Heavier moves freeze the action a beat longer.
      this.hitstop = result.blocked ? 2 : MOVES[att.move].damage >= 10 ? 5 : 3;
    }
  }

  updateProjectiles() {
    const alive = [];
    for (const p of this.projectiles) {
      p.x += p.vx;
      p.life--;
      const target = this.fighters[1 - p.owner];
      const box = { x: p.x - p.r, y: p.y - p.r, w: p.r * 2, h: p.r * 2 };
      let consumed = false;
      if (target.state !== 'ko' && boxesOverlap(box, target.bodyBox())) {
        const wasBlocking = target.blocking || target.state === 'block';
        target.takeHit('special', p.vx > 0 ? 1 : -1, wasBlocking, this.events);
        this.fighters[p.owner].meter = Math.min(100, this.fighters[p.owner].meter + MOVES.special.meterGain);
        this.burst(p.x, p.y, '#c9a7ff', 16, 4);
        this.shake = Math.max(this.shake, 5);
        this.hitstop = 4;
        consumed = true;
      }
      if (!consumed && p.life > 0 && p.x > 8 && p.x < ARENA.width - 8) alive.push(p);
    }
    this.projectiles = alive;
  }

  updateParticles() {
    const alive = [];
    for (const pt of this.particles) {
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.22;
      pt.life--;
      if (pt.life > 0) alive.push(pt);
    }
    this.particles = alive;
  }
}
