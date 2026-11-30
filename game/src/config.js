// Arena, fighter and move tuning for Ember Clash: Midnight Dojo.
// All durations are counted in fixed steps (60 steps = 1 second).

export const ARENA = {
  width: 1280,
  height: 720,
  floorY: 606,
  wallPad: 46,
};

export const GRAVITY = 0.85;
export const ROUND_SECONDS = 60;
export const STEPS_PER_SECOND = 60;
export const METER_MAX = 100;
export const SPECIAL_COST = 50;
export const WINS_NEEDED = 2;
export const CHIP_RATIO = 0.15;

export const MOVES = {
  jab: {
    damage: 6, range: 76, startup: 5, active: 4, recovery: 9,
    knockback: 3.4, hitstun: 11, blockstun: 7, meterGain: 9, lift: 0,
  },
  kick: {
    damage: 10, range: 99, startup: 9, active: 5, recovery: 15,
    knockback: 5.6, hitstun: 15, blockstun: 10, meterGain: 13, lift: 0,
  },
  special: {
    damage: 14, range: 0, startup: 12, active: 3, recovery: 20,
    knockback: 6.5, hitstun: 17, blockstun: 11, meterGain: 6, lift: 0,
    projectileSpeed: 9.5,
  },
};

export const FIGHTER_DEFS = [
  {
    name: 'Kuro',
    color: '#4a4fd0',
    dark: '#2b2f8a',
    light: '#8f96ff',
    skin: '#e8b58c',
    startX: 372,
    health: 100,
    walkSpeed: 4.7,
    jumpVelocity: -15.6,
  },
  {
    name: 'Sable',
    color: '#b9c0cc',
    dark: '#767f8f',
    light: '#eef2f8',
    skin: '#c98d64',
    startX: 908,
    health: 100,
    walkSpeed: 4.5,
    jumpVelocity: -15.2,
  },
];
