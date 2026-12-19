// Deterministic screenshot scenes behind ?shot=play|title|victory|defeat&seed=N. Each scene builds a
// real world from the same course generator the live game uses, then places the glider and world so
// a single still frame shows the beat the scene is named for. The same seed always reproduces it.

import { createWorld, screenX } from './world.js';
import { RULES, PHYS } from './config.js';

function ringsOf(state) {
  return state.features.filter((f) => f.kind === 'ring');
}

export function stageShot(name, seed) {
  const state = createWorld(Number.isFinite(seed) ? seed : 1);

  if (name === 'title' || name === 'start') {
    return { screen: 'title', state, view: { now: 2400, audioOn: true } };
  }

  if (name === 'victory' || name === 'end-win' || name === 'end') {
    state.phase = 'over';
    state.winner = 'complete';
    state.scroll = Math.round(RULES.goalDistance * 0.74);
    state.plane.y = 286;
    state.plane.vy = -12;
    state.plane.roll = -0.12;
    state.speed = PHYS.baseSpeed * 1.42;
    state.ringsPassed = state.ringsTotal;
    state.score = state.ringsTotal * RULES.ringScore + 500 + 130;
    state.time = 92;
    state.fuel = 44;
    return { screen: 'over', state, view: { now: 2400, audioOn: true } };
  }

  if (name === 'defeat' || name === 'end-lose') {
    state.phase = 'over';
    state.winner = 'crash';
    state.scroll = Math.round(RULES.goalDistance * 0.46);
    state.plane.y = PHYS.groundY - RULES.hitbox - 4;
    state.plane.vy = 60;
    state.plane.roll = 0.4;
    state.speed = PHYS.baseSpeed;
    state.ringsPassed = 7;
    state.score = 780;
    state.time = 39;
    state.fuel = 21;
    state.shake = 0.6;
    return { screen: 'over', state, view: { now: 2400, audioOn: true } };
  }

  // the cover: a live mid-course frame, glider aligned with a glowing ring gate just ahead
  const rings = ringsOf(state);
  const ring = rings[Math.min(3, rings.length - 1)] ?? { worldX: 1400, y: 340, radius: RULES.ringRadius };
  state.scroll = Math.max(0, ring.worldX - 250);
  state.plane.y = ring.y + 6;
  state.plane.vy = -16;
  state.plane.roll = -0.16;
  state.speed = 430;
  state.fuel = 68;
  state.score = 860;
  state.ringsPassed = Math.min(5, state.ringsTotal);
  state.time = 24.4;
  // a few exhaust puffs behind the glider so it reads as in flight
  state.particles = [
    { x: 330, y: state.plane.y + 6, vx: -30, vy: 4, life: 0.3, maxLife: 0.5, hot: true },
    { x: 312, y: state.plane.y + 2, vx: -30, vy: -3, life: 0.2, maxLife: 0.5, hot: false },
  ];
  void screenX;
  return { screen: 'play', state, view: { now: 2400, audioOn: true } };
}
