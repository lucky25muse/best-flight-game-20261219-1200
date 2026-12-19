// Boot and the one loop of SKYWARD. The canvas is scaled to fit the window; input becomes climb /
// dive / boost intents the world rules advance; render.js paints the title, the live flight or the
// result overlay. ?shot= stages one deterministic scene for a screenshot and stops.

import { STAGE, PHYS, RULES, BEST_KEY } from './config.js';
import { createWorld, update } from './world.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { drawTitle, drawScene, drawResult } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const context = canvas.getContext('2d');
const audio = createAudio();

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotSeed = Number.parseInt(params.get('seed') ?? '', 10);
const shotMode = !!shotName;

const app = {
  screen: 'title',
  state: null,
  best: 0,
  view: { now: 0, audioOn: true },
  frame: { scale: 1, ox: 0, oy: 0, dpr: 1 },
};

function resize() {
  const dpr = window.devicePixelRatio || 1;
  const cssW = window.innerWidth;
  const cssH = window.innerHeight;
  canvas.width = Math.max(1, Math.round(cssW * dpr));
  canvas.height = Math.max(1, Math.round(cssH * dpr));
  const scale = Math.min(canvas.width / STAGE.width, canvas.height / STAGE.height);
  app.frame = {
    scale,
    ox: (canvas.width - STAGE.width * scale) / 2,
    oy: (canvas.height - STAGE.height * scale) / 2,
    dpr,
  };
}

function loadBest() {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    app.best = raw ? Number(raw) || 0 : 0;
  } catch {
    app.best = 0;
  }
}

function saveBest() {
  try {
    window.localStorage.setItem(BEST_KEY, String(app.best));
  } catch {
    // private window: keep the best for this visit only
  }
}

function announce(text) {
  if (statusLine) statusLine.textContent = text;
}

function startRun() {
  const seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  app.state = createWorld(seed);
  app.screen = 'play';
  audio.unlock();
  audio.start();
  announce('Your glider is away. Arrow keys or W/S to climb and dive, Space to boost through the rings.');
}

function finishRun() {
  if (!app.state || app.screen === 'over') return;
  app.screen = 'over';
  if (app.state.winner === 'complete') {
    audio.win();
    announce('Course complete! Press Space or click to fly again.');
  } else {
    audio.crash();
    announce('You went down. Press Space or click to try again.');
  }
  if (app.state.score > app.best) {
    app.best = app.state.score;
    saveBest();
  }
}

function paint() {
  const { scale, ox, oy } = app.frame;
  app.view.now = shotMode ? 2400 : performance.now();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.fillStyle = '#0d1b3e';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.setTransform(scale, 0, 0, scale, ox, oy);
  if (app.screen === 'title') drawTitle(context, app.view, app.best);
  else if (app.screen === 'play') drawScene(context, app.state);
  else drawResult(context, app.state, app.view, app.best);
  context.setTransform(1, 0, 0, 1, 0, 0);
}

let input = null;
let lastFrame = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000 || 0);
  lastFrame = now;
  if (app.state) {
    if (app.screen === 'play' && app.state.phase === 'fly') {
      update(app.state, dt, {
        climb: input.climb(),
        dive: input.dive(),
        boost: input.boost(),
      });
      app.state.boostVisual = input.boost() && app.state.fuel > 0;
      if (app.state.phase === 'over') finishRun();
    } else {
      update(app.state, dt, { climb: false, dive: false, boost: false });
    }
  }
  paint();
  requestAnimationFrame(frame);
}

function boot() {
  resize();
  window.addEventListener('resize', resize);

  if (shotMode) {
    const scene = stageShot(shotName, Number.isFinite(shotSeed) ? shotSeed : 1);
    app.screen = scene.screen;
    app.state = scene.state;
    app.view = scene.view;
    paint();
    window.__shotInfo = {
      shot: shotName,
      screen: app.screen,
      winner: app.state.winner,
      score: app.state.score,
      ringsPassed: app.state.ringsPassed,
      ringsTotal: app.state.ringsTotal,
      fuel: Math.round(app.state.fuel),
      speed: Math.round(app.state.speed),
      planeY: Math.round(app.state.plane.y),
    };
    window.__shotReady = true;
    return;
  }

  loadBest();
  input = createInput(canvas, {
    start: () => {
      audio.unlock();
      if (app.screen === 'title' || app.screen === 'over') startRun();
    },
    restart: () => {
      if (app.screen === 'over' || app.screen === 'title') startRun();
    },
    mute: () => {
      app.view.audioOn = audio.toggle();
    },
  });
  announce('Skyward. Press Space or click to fly.');
  lastFrame = performance.now();
  requestAnimationFrame(frame);
}

boot();
