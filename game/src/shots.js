// Deterministic staging for screenshots: ?shot=<scene>&seed=<n>
// prepares one frozen, reproducible frame of the game.
import { blankState } from './input.js';

export function parseShotParams() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seedRaw = Number.parseInt(params.get('seed') || '1', 10);
  return { shot, seed: Number.isFinite(seedRaw) ? seedRaw : 1 };
}

function scriptedState(step, who) {
  const s = blankState();
  if (who === 0) {
    if (step < 50) s.right = true;
    else if (step === 60 || step === 120) s.jab = true;
    else if (step === 90) s.kick = true;
    else if (step > 140 && step < 170) s.left = true;
    else if (step === 185) s.jab = true;
  } else {
    if (step < 42) s.left = true;
    else if (step === 70) s.kick = true;
    else if (step === 105 || step === 160) s.jab = true;
    else if (step > 175 && step < 195) s.right = true;
    else if (step === 200) s.block = true;
  }
  return s;
}

function runScript(world, steps) {
  for (let i = 0; i < steps; i++) {
    world.update(scriptedState(i, 0), scriptedState(i, 1));
  }
}

export function stageShot(world, name) {
  if (name === 'start') {
    world.screen = 'title';
    return;
  }
  world.startMatch();
  // Skip the round announcement so the staged action runs at once.
  world.announceT = 0;
  if (name === 'play') {
    runScript(world, 228);
    return;
  }
  if (name === 'special') {
    const [a, b] = world.fighters;
    a.x = 430;
    b.x = 900;
    a.meter = 100;
    const cast = blankState();
    cast.special = true;
    world.update(cast, blankState());
    for (let i = 0; i < 26; i++) world.update(blankState(), blankState());
    return;
  }
  if (name === 'end') {
    const [a, b] = world.fighters;
    world.wins[0] = 1;
    a.x = 560;
    b.x = 640;
    b.health = 5;
    const jab = blankState();
    jab.jab = true;
    world.update(jab, blankState());
    for (let i = 0; i < 40 && world.screen === 'fight'; i++) {
      world.update(blankState(), blankState());
    }
    for (let i = 0; i < 12; i++) world.update(blankState(), blankState());
    return;
  }
  world.screen = 'title';
}
