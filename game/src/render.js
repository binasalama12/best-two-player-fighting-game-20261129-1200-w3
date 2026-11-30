// Canvas drawing: the midnight dojo, both fighters, projectiles,
// particles, the HUD and every overlay screen.
import { ARENA, FIGHTER_DEFS, METER_MAX, WINS_NEEDED } from './config.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  draw(world) {
    const ctx = this.ctx;
    ctx.save();
    if (world.shake > 0.4) {
      ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
    }
    this.drawStage(ctx);
    for (const p of world.projectiles) this.drawProjectile(ctx, p);
    // Draw the loser-side fighter first so the winner overlaps.
    for (const f of world.fighters) this.drawFighter(ctx, f, world);
    this.drawParticles(ctx, world);
    ctx.restore();
    this.drawHud(ctx, world);
    if (world.screen === 'title') this.drawTitle(ctx, world);
    if (world.screen === 'fight' && world.announceT > 0) this.drawAnnounce(ctx, world);
    if (world.screen === 'roundEnd') this.drawRoundEnd(ctx, world);
    if (world.screen === 'matchEnd') this.drawMatchEnd(ctx, world);
  }

  drawStage(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, ARENA.height);
    sky.addColorStop(0, '#0b1030');
    sky.addColorStop(0.62, '#1b2a5e');
    sky.addColorStop(0.63, '#131a3d');
    sky.addColorStop(1, '#0a0d22');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    // Stars.
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 46; i++) {
      const x = (i * 173) % ARENA.width;
      const y = (i * 67) % 300;
      ctx.fillRect(x, y, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
    }
    // The big moon and its halo.
    const moon = ctx.createRadialGradient(1010, 138, 20, 1010, 138, 130);
    moon.addColorStop(0, 'rgba(246,240,214,0.95)');
    moon.addColorStop(0.45, 'rgba(246,240,214,0.35)');
    moon.addColorStop(1, 'rgba(246,240,214,0)');
    ctx.fillStyle = moon;
    ctx.beginPath(); ctx.arc(1010, 138, 130, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f6f0d6';
    ctx.beginPath(); ctx.arc(1010, 138, 62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(190,185,160,0.5)';
    ctx.beginPath(); ctx.arc(988, 118, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1032, 158, 8, 0, Math.PI * 2); ctx.fill();
    this.drawRoofs(ctx);
    this.drawBamboo(ctx);
    // Dojo floor: planks with a lit centre line.
    ctx.fillStyle = '#241a30';
    ctx.fillRect(0, ARENA.floorY, ARENA.width, ARENA.height - ARENA.floorY);
    ctx.fillStyle = '#33254a';
    for (let x = 0; x < ARENA.width; x += 106) ctx.fillRect(x, ARENA.floorY, 3, ARENA.height - ARENA.floorY);
    ctx.fillStyle = '#ffb35c';
    ctx.fillRect(0, ARENA.floorY, ARENA.width, 4);
  }

  drawRoofs(ctx) {
    ctx.fillStyle = '#080b20';
    // Left dojo roof silhouette.
    ctx.beginPath();
    ctx.moveTo(-20, 470); ctx.lineTo(210, 372); ctx.lineTo(440, 470);
    ctx.lineTo(408, 470); ctx.lineTo(210, 402); ctx.lineTo(12, 470);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(60, 470, 300, 136);
    // Right smaller roof.
    ctx.beginPath();
    ctx.moveTo(880, 486); ctx.lineTo(1052, 404); ctx.lineTo(1224, 486);
    ctx.lineTo(1196, 486); ctx.lineTo(1052, 430); ctx.lineTo(908, 486);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(928, 486, 248, 120);
    // Warm windows.
    ctx.fillStyle = 'rgba(255,179,92,0.85)';
    ctx.fillRect(120, 512, 34, 44);
    ctx.fillRect(252, 512, 34, 44);
    ctx.fillRect(986, 520, 28, 38);
    ctx.fillRect(1090, 520, 28, 38);
  }

  drawBamboo(ctx) {
    ctx.strokeStyle = '#12291c';
    ctx.lineWidth = 9;
    for (const x of [28, 62, 1218, 1252]) {
      ctx.beginPath(); ctx.moveTo(x, ARENA.floorY); ctx.lineTo(x + (x < 640 ? -8 : 8), 330); ctx.stroke();
      ctx.strokeStyle = '#1d4029';
      ctx.beginPath(); ctx.moveTo(x, 420); ctx.lineTo(x + 26, 392); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, 372); ctx.lineTo(x - 24, 344); ctx.stroke();
      ctx.strokeStyle = '#12291c';
    }
  }

  drawFighter(ctx, f, world) {
    const def = f.def;
    const t = world ? 0 : 0;
    void t;
    ctx.save();
    ctx.translate(f.x, f.y);
    // Ground shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(0, 4, 40, 8, 0, 0, Math.PI * 2); ctx.fill();
    if (f.state === 'ko') {
      ctx.rotate(f.facing * 0.42);
      ctx.translate(0, -26);
    }
    const flash = f.flashT > 0;
    const body = flash ? '#ffffff' : def.color;
    const dark = flash ? '#dddddd' : def.dark;
    const bob = f.state === 'walk' ? Math.sin(f.stateT * 0.55) * 3 : 0;
    ctx.translate(0, bob - (f.grounded ? 0 : 0));
    // Legs.
    ctx.strokeStyle = dark;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    const stride = f.state === 'walk' ? Math.sin(f.stateT * 0.55) * 14 : 8;
    ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(-stride, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(stride, 0); ctx.stroke();
    // Torso tunic.
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(-24, -104); ctx.lineTo(24, -104); ctx.lineTo(18, -46); ctx.lineTo(-18, -46);
    ctx.closePath(); ctx.fill();
    // Belt.
    ctx.fillStyle = '#14142c';
    ctx.fillRect(-19, -58, 38, 9);
    ctx.fillStyle = '#ffb35c';
    ctx.fillRect(-4, -58, 8, 9);
    // Head with headband.
    ctx.fillStyle = f.skin;
    ctx.beginPath(); ctx.arc(0, -122, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = def.dark;
    ctx.fillRect(-17, -133, 34, 8);
    ctx.fillStyle = def.light;
    ctx.fillRect(f.facing * -26, -133, 9, 6);
    this.drawArms(ctx, f, def, flash);
    ctx.restore();
    if (f.blocking || f.state === 'block') this.drawBlockShield(ctx, f);
  }

  drawArms(ctx, f, def, flash) {
    ctx.strokeStyle = flash ? '#ffffff' : def.color;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    const dir = f.facing;
    let handX = dir * 22, handY = -88;
    let backX = -dir * 20, backY = -76;
    if (f.state === 'attack' && f.move) {
      const phase = f.attackPhase();
      const reach = f.move === 'jab' ? 62 : f.move === 'kick' ? 0 : 48;
      if (phase === 'active') {
        handX = dir * (30 + reach);
        handY = f.move === 'special' ? -92 : -94;
      } else if (phase === 'startup') {
        handX = dir * 8;
      }
      if (f.move === 'kick') {
        // Kicking leg instead of a punch.
        ctx.strokeStyle = flash ? '#ffffff' : def.dark;
        ctx.lineWidth = 13;
        const lift = phase === 'active' ? 78 : phase === 'startup' ? 20 : 40;
        ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(dir * lift, -58); ctx.stroke();
        ctx.strokeStyle = flash ? '#ffffff' : def.color;
        ctx.lineWidth = 11;
      }
    }
    if (f.blocking || f.state === 'block') { handX = dir * 18; handY = -96; backX = dir * 14; backY = -72; }
    ctx.beginPath(); ctx.moveTo(dir * 14, -100); ctx.lineTo(handX, handY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-dir * 14, -100); ctx.lineTo(backX, backY); ctx.stroke();
    if (f.state === 'attack' && f.attackPhase() === 'active') {
      ctx.fillStyle = 'rgba(255,220,140,0.85)';
      ctx.beginPath(); ctx.arc(handX, handY, 8, 0, Math.PI * 2); ctx.fill();
    }
    if (f.state === 'attack' && f.move === 'special') {
      ctx.fillStyle = 'rgba(190,150,255,0.9)';
      ctx.beginPath(); ctx.arc(dir * 40, -90, 12 + Math.sin(f.stateT * 0.6) * 3, 0, Math.PI * 2); ctx.fill();
    }
  }

  drawBlockShield(ctx, f) {
    ctx.save();
    ctx.strokeStyle = 'rgba(120,200,255,0.9)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(f.x + f.facing * 34, f.y - 74, 42, -1.1, 1.1, f.facing < 0);
    ctx.stroke();
    ctx.restore();
  }

  drawProjectile(ctx, p) {
    const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r * 2.4);
    glow.addColorStop(0, 'rgba(230,210,255,1)');
    glow.addColorStop(0.4, 'rgba(160,110,255,0.8)');
    glow.addColorStop(1, 'rgba(160,110,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2e9ff';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.55, 0, Math.PI * 2); ctx.fill();
  }

  drawParticles(ctx, world) {
    for (const pt of world.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
  }

  drawHud(ctx, world) {
    this.drawHealth(ctx, world.fighters[0], 36, false, world.wins[0]);
    this.drawHealth(ctx, world.fighters[1], ARENA.width - 36, true, world.wins[1]);
    // Timer medallion.
    ctx.fillStyle = '#101736';
    ctx.beginPath(); ctx.arc(640, 52, 36, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffb35c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(640, 52, 36, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = world.timerSeconds <= 10 ? '#ff7a6a' : '#ffffff';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(world.timerSeconds), 640, 54);
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillStyle = '#aab4dd';
    ctx.fillText('ROUND ' + world.round, 640, 104);
  }

  drawHealth(ctx, f, edgeX, flip, wins) {
    const w = 470, h = 22, y = 26;
    const x = flip ? edgeX - w : edgeX;
    ctx.fillStyle = 'rgba(5,8,24,0.8)';
    ctx.fillRect(x - 4, y - 4, w + 8, h + 30);
    ctx.fillStyle = '#3a1522';
    ctx.fillRect(x, y, w, h);
    const frac = Math.max(0, f.health / f.maxHealth);
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, '#ffd76a');
    grad.addColorStop(1, '#ff8a3c');
    ctx.fillStyle = grad;
    const fw = w * frac;
    ctx.fillRect(flip ? x + (w - fw) : x, y, fw, h);
    ctx.strokeStyle = '#e8ecff'; ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    // Name and round pips.
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = flip ? 'right' : 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(f.name.toUpperCase(), flip ? x + w : x, y + h + 22);
    for (let i = 0; i < WINS_NEEDED; i++) {
      // Pips sit at the far end of the bar, away from the fighter's name.
      const px = flip ? x + 14 + i * 24 : x + w - 14 - i * 24;
      ctx.fillStyle = i < wins ? '#ffb35c' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(px, y + h + 15, 6, 0, Math.PI * 2); ctx.fill();
    }
    // Meter bar under the health bar.
    const my = y + h + 30;
    ctx.fillStyle = '#101736';
    ctx.fillRect(x, my, w, 9);
    ctx.fillStyle = f.meter >= 50 ? '#b78cff' : '#5f6fb8';
    ctx.fillRect(x, my, (w * Math.min(METER_MAX, f.meter)) / METER_MAX, 9);
    ctx.strokeStyle = 'rgba(232,236,255,0.6)'; ctx.lineWidth = 1;
    ctx.strokeRect(x, my, w, 9);
  }

  drawTitle(ctx, world) {
    void world;
    ctx.fillStyle = 'rgba(4,6,20,0.55)';
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffb35c';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('— MIDNIGHT DOJO —', 640, 168);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 96px Georgia, serif';
    ctx.fillText('EMBER CLASH', 640, 262);
    ctx.fillStyle = '#aab4dd';
    ctx.font = '24px Georgia, serif';
    ctx.fillText(FIGHTER_DEFS[0].name + '  vs  ' + FIGHTER_DEFS[1].name + '  ·  first to two rounds', 640, 312);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('Press ENTER to start', 640, 396);
    ctx.fillStyle = '#dfe5ff';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('P1  A/D move · W jump · S block · F jab · G kick · H special', 640, 470);
    ctx.fillText('P2  Arrows move/jump/block · , jab · . kick · / special', 640, 502);
    ctx.fillStyle = '#8d97b8';
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Special costs 50 meter. Blocking cuts damage to a chip. M mutes.', 640, 544);
  }

  drawAnnounce(ctx, world) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px Georgia, serif';
    const label = world.announceT > 45 ? 'ROUND ' + world.round : 'FIGHT!';
    ctx.fillText(label, 640, 300);
  }

  drawRoundEnd(ctx, world) {
    ctx.fillStyle = 'rgba(4,6,20,0.45)';
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff7a6a';
    ctx.font = 'bold 92px Georgia, serif';
    ctx.fillText(world.roundWinner >= 0 && world.fighters[1 - world.roundWinner].state === 'ko' ? 'K.O.!' : 'TIME UP', 640, 300);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px Georgia, serif';
    if (world.roundWinner >= 0) {
      ctx.fillText(world.fighters[world.roundWinner].name + ' takes the round', 640, 356);
    }
  }

  drawMatchEnd(ctx, world) {
    ctx.fillStyle = 'rgba(4,6,20,0.6)';
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    ctx.textAlign = 'center';
    const winner = world.fighters[world.matchWinner] || world.fighters[0];
    const loser = world.fighters[1 - (world.matchWinner || 0)];
    const ko = loser && loser.state === 'ko';
    ctx.fillStyle = '#ff7a6a';
    ctx.font = 'bold 84px Georgia, serif';
    ctx.fillText(ko ? 'K.O.!' : 'TIME UP', 640, 250);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText(winner.name.toUpperCase() + ' WINS', 640, 330);
    ctx.fillStyle = '#ffffff';
    ctx.font = '26px Georgia, serif';
    ctx.fillText('Final score  ' + world.wins[0] + ' — ' + world.wins[1], 640, 382);
    ctx.fillStyle = '#dfe5ff';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('Press ENTER for a rematch', 640, 448);
  }
}
