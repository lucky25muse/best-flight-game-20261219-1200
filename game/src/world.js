// SKYWARD's rules: a deterministic course of glowing rings to thread, birds to dodge and fuel cells
// to catch. The glider holds a fixed screen x and the world scrolls past it. Nothing here touches
// the canvas; render.js draws whatever state this produces, and shots.js stages real states.

import { PHYS, RULES } from './config.js';
import { createRandom, range, clamp, lerp } from './random.js';

export const screenX = (state, worldX) => worldX - state.scroll + PHYS.planeX;

function buildCourse(rng) {
  const features = [];
  let x = 820;
  let index = 0;
  while (x < RULES.goalDistance + 700) {
    const roll = rng();
    let kind;
    if (index % 5 === 4) kind = 'pickup';
    else if (roll < 0.55) kind = 'ring';
    else kind = 'bird';
    const y = range(rng, 150, 548);
    const feature = { worldX: x, y: Math.round(y), kind, done: false, wobble: range(rng, 0, Math.PI * 2) };
    if (kind === 'ring') {
      feature.radius = RULES.ringRadius;
      feature.y = Math.round(range(rng, 170, 520));
    } else if (kind === 'bird') {
      feature.radius = RULES.birdRadius;
      feature.speed = range(rng, 40, 120);
      feature.y = Math.round(range(rng, 150, 512));
    } else {
      feature.radius = RULES.pickupRadius;
    }
    features.push(feature);
    index += 1;
    x += range(rng, 300, 500);
  }
  return features;
}

export function createWorld(seed) {
  const rng = createRandom(seed);
  const state = {
    seed,
    phase: 'fly',            // 'fly' | 'over'
    winner: null,            // 'complete' | 'crash' | 'fuel'
    time: 0,
    scroll: 0,
    speed: PHYS.baseSpeed,
    plane: { y: 368, vy: 0, roll: 0 },
    fuel: PHYS.fuelMax,
    score: 0,
    ringsPassed: 0,
    ringsTotal: 0,
    features: buildCourse(rng),
    particles: [],
    shake: 0,
    flash: 0,
  };
  state.ringsTotal = state.features.filter((f) => f.kind === 'ring').length;
  return state;
}

export function progress(state) {
  return clamp(state.scroll / RULES.goalDistance, 0, 1);
}

function spawnThrust(state, boosting) {
  if (state.particles.length > 120) return;
  const jitter = range(Math.random, -4, 4);
  state.particles.push({
    x: PHYS.planeX - 46,
    y: state.plane.y + 6 + jitter,
    vx: -(120 + Math.random() * 80) * (boosting ? 1.8 : 1),
    vy: range(Math.random, -18, 18),
    life: 0.5,
    maxLife: 0.5,
    hot: boosting,
  });
}

function stepParticles(state, dt) {
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.4);
  if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 2.2);
}

function collide(state) {
  const plane = state.plane;
  for (const f of state.features) {
    if (f.done) continue;
    const sx = screenX(state, f.worldX);
    if (f.kind === 'bird') {
      // birds drift toward the glider's lane a little, for a readable, fair dodge
      const dy = plane.y - f.y;
      if (Math.abs(sx - PHYS.planeX) < f.radius + RULES.hitbox && Math.abs(dy) < f.radius + RULES.hitbox) {
        f.done = true;
        state.phase = 'over';
        state.winner = 'crash';
        state.shake = 1;
        state.flash = 1;
      }
      continue;
    }
    // rings and pickups resolve at the moment the plane crosses their world x
    if (sx > PHYS.planeX) continue;
    if (f.kind === 'ring') {
      f.done = true;
      if (Math.abs(plane.y - f.y) <= f.radius - 8) {
        state.score += RULES.ringScore;
        state.ringsPassed += 1;
        state.flash = Math.min(0.5, state.flash + 0.35);
      }
    } else if (f.kind === 'pickup') {
      f.done = true;
      if (Math.abs(plane.y - f.y) <= f.radius + RULES.hitbox + 6) {
        state.fuel = Math.min(PHYS.fuelMax, state.fuel + RULES.fuelPickup);
        state.score += 25;
        state.flash = Math.min(0.4, state.flash + 0.25);
      }
    }
  }
}

export function update(state, dt, input) {
  if (state.phase !== 'fly') {
    stepParticles(state, dt);
    return;
  }
  state.time += dt;

  const boosting = !!input.boost && state.fuel > 0;
  const outOfFuel = state.fuel <= 0;

  // speed
  const ramp = 1 + progress(state) * 0.5;
  const targetSpeed = boosting
    ? PHYS.boostSpeed
    : outOfFuel
      ? PHYS.baseSpeed * 0.72
      : Math.min(PHYS.maxSpeed, PHYS.baseSpeed * ramp);
  state.speed = lerp(state.speed, targetSpeed, clamp(PHYS.speedLerp * dt, 0, 1));

  // fuel
  const drain = PHYS.idleDrain + (boosting ? PHYS.boostDrain : 0);
  state.fuel = clamp(state.fuel - drain * dt, 0, PHYS.fuelMax);

  // vertical control
  let targetVy = 0;
  if (input.climb && !input.dive) targetVy = -PHYS.climbRate;
  else if (input.dive && !input.climb) targetVy = PHYS.diveRate;
  if (outOfFuel) targetVy = Math.max(targetVy, 190); // engines out: the glider sinks
  state.plane.vy = lerp(state.plane.vy, targetVy, clamp(PHYS.verticalDamp * dt, 0, 1));
  state.plane.y += state.plane.vy * dt;

  const targetRoll = (input.climb && !input.dive ? -1 : input.dive && !input.climb ? 1 : 0) * 0.55;
  state.plane.roll = lerp(state.plane.roll, targetRoll, clamp(6 * dt, 0, 1));

  // ceiling and sea
  if (state.plane.y < PHYS.ceilingY) {
    state.plane.y = PHYS.ceilingY;
    state.plane.vy = Math.max(0, state.plane.vy);
  }
  if (state.plane.y >= PHYS.groundY - RULES.hitbox) {
    state.plane.y = PHYS.groundY - RULES.hitbox;
    state.phase = 'over';
    state.winner = 'crash';
    state.shake = 1;
    state.flash = 1;
  }

  // advance the world
  state.scroll += state.speed * dt;

  if (boosting) spawnThrust(state, true);
  else if (Math.random() < 0.5) spawnThrust(state, false);

  collide(state);
  stepParticles(state, dt);

  if (state.phase === 'fly' && state.scroll >= RULES.goalDistance) {
    state.phase = 'over';
    state.winner = 'complete';
    state.score += 500; // course bonus
    state.flash = 0.6;
  }
}
