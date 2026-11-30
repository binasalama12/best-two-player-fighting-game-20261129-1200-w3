// Bootstrap: wire world, renderer, input and sound together.
// With ?shot= the page freezes on one staged frame; otherwise it
// runs the live game on a fixed-step loop.
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { Renderer } from './render.js';
import { parseShotParams, stageShot } from './shots.js';
import { World } from './world.js';

const canvas = document.getElementById('stage');
const renderer = new Renderer(canvas);
const input = new Input();
const sound = new SoundBank();
const { shot, seed } = parseShotParams();
const world = new World(seed);

const SOUND_FOR = {
  swing: 'swing', hit: 'hit', block: 'block', jump: 'jump',
  special: 'special', ko: 'ko', count: 'count', fight: 'fight',
};

function drainSounds() {
  for (const name of world.events) {
    const fn = SOUND_FOR[name];
    if (fn) sound[fn]();
  }
  world.events.length = 0;
}

if (shot) {
  stageShot(world, shot);
  world.events.length = 0;
  renderer.draw(world);
} else {
  let last = performance.now();
  let acc = 0;
  let paused = false;
  const STEP_MS = 1000 / 60;
  function frame(now) {
    acc += Math.min(100, now - last);
    last = now;
    while (acc >= STEP_MS) {
      acc -= STEP_MS;
      if (input.wasPressed('Enter') || input.wasPressed('NumpadEnter')) {
        sound.ensure();
        if (world.screen === 'title' || world.screen === 'matchEnd') world.startMatch();
      }
      if (input.wasPressed('KeyM')) {
        sound.ensure();
        sound.toggleMute();
      }
      if (input.wasPressed('KeyP')) paused = !paused;
      if (paused) {
        input.endStep();
        continue;
      }
      if (input.pressed.size > 0) sound.ensure();
      if (world.screen === 'fight' || world.screen === 'roundEnd') {
        world.update(input.stateFor(0), input.stateFor(1));
      } else {
        world.update(null, null);
      }
      drainSounds();
      input.endStep();
    }
    renderer.draw(world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
