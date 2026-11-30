// Keyboard + mouse input. Two players share one keyboard; the mouse
// clicks the title-screen buttons. Keys are read by `code`, so layout
// does not matter. A short dash is recognised here: a fresh double-tap
// of a direction within DASH_WINDOW_MS sets a dash flag for that player.
import { KEYS } from './config.js';
const down = new Set();
const pressed = new Set();
const lastTap = new Map();
const dashFlags = { p1: 0, p2: 0 };
const DASH_WINDOW_MS = 250;
export const mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 };
export function initInput(canvas) {
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) {
      pressed.add(e.code);
      const now = performance.now();
      const prev = lastTap.get(e.code) || -Infinity;
      if (now - prev <= DASH_WINDOW_MS) {
        if (e.code === KEYS.p1.left || e.code === KEYS.p1.right) dashFlags.p1 = e.code === KEYS.p1.right ? 1 : -1;
        if (e.code === KEYS.p2.left || e.code === KEYS.p2.right) dashFlags.p2 = e.code === KEYS.p2.right ? 1 : -1;
      }
      lastTap.set(e.code, now);
    }
    down.add(e.code);
  });
  window.addEventListener('keyup', (e) => down.delete(e.code));
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.clickX = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.clickY = (e.clientY - r.top) * (canvas.height / r.height);
    mouse.clicked = true;
  });
}
export function isDown(code) { return down.has(code); }
export function wasPressed(code) { return pressed.has(code); }
export function endFrame() { pressed.clear(); mouse.clicked = false; dashFlags.p1 = 0; dashFlags.p2 = 0; }
/** Read the held movement/attack state of one player ('p1' | 'p2'). */
export function readPlayer(which) {
  const k = KEYS[which];
  return {
    left: down.has(k.left),
    right: down.has(k.right),
    jump: pressed.has(k.jump),
    block: down.has(k.block),
    jab: pressed.has(k.jab),
    kick: pressed.has(k.kick),
    special: pressed.has(k.special),
    dash: dashFlags[which] || 0,
  };
}
export function anyKey() { return pressed.size > 0; }
