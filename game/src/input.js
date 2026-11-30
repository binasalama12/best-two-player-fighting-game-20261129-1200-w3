// Keyboard state for both players, with edge detection so a tap
// is one press, plus a full reset whenever the window loses focus.

const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  jab: 'KeyF', kick: 'KeyG', special: 'KeyH',
};

const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  jab: 'Comma', kick: 'Period', special: 'Slash',
};

const EMPTY = {
  left: false, right: false, jump: false, block: false,
  jab: false, kick: false, special: false,
};

export class Input {
  constructor() {
    this.down = new Set();
    this.pressed = new Set();
    window.addEventListener('keydown', (ev) => {
      if (!ev.repeat) this.pressed.add(ev.code);
      this.down.add(ev.code);
      // Arrows scroll the page and slash opens quick-find: claim both.
      if (ev.code.startsWith('Arrow') || ev.code === 'Slash') ev.preventDefault();
    });
    window.addEventListener('keyup', (ev) => {
      this.down.delete(ev.code);
    });
    window.addEventListener('blur', () => {
      this.down.clear();
      this.pressed.clear();
    });
  }

  isDown(code) {
    return this.down.has(code);
  }

  wasPressed(code) {
    return this.pressed.has(code);
  }

  stateFor(player) {
    const map = player === 0 ? P1_KEYS : P2_KEYS;
    const state = { ...EMPTY };
    for (const action of Object.keys(map)) {
      state[action] = action === 'jab' || action === 'kick' || action === 'special'
        ? this.pressed.has(map[action])
        : this.down.has(map[action]);
    }
    state.jumpPressed = this.pressed.has(map.jump);
    return state;
  }

  endStep() {
    this.pressed.clear();
  }
}

export function blankState() {
  return { ...EMPTY, jumpPressed: false };
}
