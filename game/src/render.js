// All of SKYWARD's drawing: the sunset sky, parallax ridgelines and sea, the glowing rings the
// glider threads, the birds and fuel cells, the glider itself, the live HUD, and the title and
// result screens. Everything is painted on the fixed 1280 x 720 stage; main.js scales the canvas.

import { STAGE, PHYS, RULES, PALETTE, FONT, HUD } from './config.js';
import { hash01, clamp } from './random.js';

const W = STAGE.width;
const H = STAGE.height;

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// ---- sky, sun, clouds, ridges, sea -------------------------------------------------------------

function drawSky(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.42, PALETTE.skyMid);
  sky.addColorStop(0.72, PALETTE.skyGlow);
  sky.addColorStop(1, '#5a3550');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // the sun, low over the horizon
  const sunX = 862;
  const sunY = 452;
  const halo = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 320);
  halo.addColorStop(0, PALETTE.sunHalo);
  halo.addColorStop(1, 'rgba(255, 180, 110, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 320, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 74, 0, Math.PI * 2);
  ctx.fill();

  // atmospheric streaks near the horizon
  ctx.strokeStyle = 'rgba(255, 214, 160, 0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const y = 400 + i * 14;
    ctx.beginPath();
    ctx.moveTo(120 + i * 40, y);
    ctx.lineTo(880 - i * 60, y + 4);
    ctx.stroke();
  }
}

function drawClouds(ctx, state, factor, baseY, alpha, scale) {
  const span = 1600;
  const off = (state.scroll * factor) % span;
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = -1; i < 7; i += 1) {
    const seed = i + Math.floor((state.scroll * factor) / span) * 7;
    const cx = i * (span / 6) + 140 - off + hash01(seed) * 120;
    const cy = baseY + hash01(seed + 3) * 70;
    const w = (120 + hash01(seed + 7) * 180) * scale;
    const h = w * 0.34;
    const grad = ctx.createLinearGradient(cx, cy - h, cx, cy + h);
    grad.addColorStop(0, PALETTE.cloudEdge);
    grad.addColorStop(1, 'rgba(255, 224, 210, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, w, h, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + w * 0.5, cy + h * 0.2, w * 0.7, h * 0.8, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - w * 0.5, cy + h * 0.25, w * 0.6, h * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function ridge(ctx, state, factor, baseY, amp, step, color, offsetSeed) {
  const shift = (state.scroll * factor) % step;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-40, H);
  ctx.lineTo(-40, baseY);
  let i = 0;
  for (let x = -40; x <= W + 40; x += step) {
    const n = hash01(Math.floor((x + state.scroll * factor) / step) + offsetSeed);
    const y = baseY - n * amp;
    ctx.lineTo(x, y);
    i += 1;
  }
  ctx.lineTo(W + 40, H);
  ctx.closePath();
  ctx.fill();
}

function drawLand(ctx, state) {
  ridge(ctx, state, 0.12, 512, 150, 150, PALETTE.ridgeFar, 11);
  ridge(ctx, state, 0.26, 560, 130, 120, PALETTE.ridgeMid, 37);
  ridge(ctx, state, 0.44, 596, 90, 96, PALETTE.ridgeNear, 71);

  // the sea below the shoreline
  const sea = ctx.createLinearGradient(0, PHYS.groundY - 40, 0, H);
  sea.addColorStop(0, PALETTE.seaTop);
  sea.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(0, PHYS.groundY - 34, W, H - (PHYS.groundY - 34));

  // sun glitter on the water
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = PALETTE.seaGlint;
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i += 1) {
    const y = PHYS.groundY - 20 + i * 4;
    const w = (18 + hash01(i * 5) * 60) * (1 - i / 30);
    const gx = 862 - w + Math.sin(state.scroll * 0.002 + i) * 30;
    ctx.globalAlpha = 0.32 * (1 - i / 30);
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx + w, y);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- entities ----------------------------------------------------------------------------------

function drawRing(ctx, x, y, radius, passed, t) {
  const p = 1 + Math.sin(t * 2 + x * 0.01) * 0.02;
  const rr = radius * p;
  ctx.save();
  ctx.translate(x, y);
  // outer glow
  ctx.shadowColor = passed ? 'rgba(102,224,163,0.8)' : PALETTE.ringGlow;
  ctx.shadowBlur = 34;
  ctx.strokeStyle = passed ? PALETTE.ringPassed : PALETTE.ring;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(0, 0, rr, rr * 1.06, 0, 0, Math.PI * 2);
  ctx.stroke();
  // inner bright edge
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255, 245, 200, 0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, rr - 6, rr * 1.06 - 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  // a soft radial film inside so the gate reads as a way through
  const film = ctx.createRadialGradient(0, 0, rr * 0.2, 0, 0, rr);
  film.addColorStop(0, 'rgba(255, 230, 150, 0.05)');
  film.addColorStop(1, passed ? 'rgba(102,224,163,0.16)' : 'rgba(255,205,90,0.18)');
  ctx.fillStyle = film;
  ctx.beginPath();
  ctx.ellipse(0, 0, rr - 4, rr * 1.06 - 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBird(ctx, x, y, t, wobble) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3 + wobble) * 6);
  const flap = Math.sin(t * 9 + wobble) * 0.4 + 0.6;
  ctx.strokeStyle = PALETTE.bird;
  ctx.fillStyle = PALETTE.birdWing;
  ctx.lineWidth = 3;
  // two swept wings
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-20, -12 - flap * 14, -34, -4);
  ctx.quadraticCurveTo(-18, 2, 0, 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(20, -12 - flap * 14, 34, -4);
  ctx.quadraticCurveTo(18, 2, 0, 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.bird;
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPickup(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2.4 + x * 0.01) * 5);
  ctx.shadowColor = PALETTE.fuelGlow;
  ctx.shadowBlur = 24;
  ctx.fillStyle = PALETTE.fuel;
  ctx.beginPath();
  roundRect(ctx, -14, -18, 28, 36, 7);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(9,15,32,0.75)';
  ctx.font = `700 20px ${FONT.sans}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('F', 0, 1);
  ctx.restore();
}

function drawPlane(ctx, state) {
  const { y, roll } = state.plane;
  const x = PHYS.planeX;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(roll * 0.28);
  ctx.scale(1, 1 - Math.abs(roll) * 0.12);

  // engine glow + exhaust are painted before the body so they sit behind it
  const boosting = state.boostVisual;
  const glow = ctx.createRadialGradient(-40, 6, 2, -40, 6, boosting ? 46 : 26);
  glow.addColorStop(0, boosting ? 'rgba(255,196,110,0.95)' : 'rgba(255,150,90,0.65)');
  glow.addColorStop(1, 'rgba(255,120,60,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(-40, 6, boosting ? 46 : 26, 0, Math.PI * 2);
  ctx.fill();

  // body shadow
  ctx.fillStyle = PALETTE.planeShadow;
  ctx.beginPath();
  ctx.ellipse(-4, 16, 46, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // fuselage
  const body = ctx.createLinearGradient(-50, -20, 30, 20);
  body.addColorStop(0, PALETTE.planeDark);
  body.addColorStop(0.5, PALETTE.planeBody);
  body.addColorStop(1, '#ffffff');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(46, 2);
  ctx.quadraticCurveTo(24, -14, -18, -13);
  ctx.quadraticCurveTo(-46, -11, -52, 0);
  ctx.quadraticCurveTo(-46, 12, -16, 13);
  ctx.quadraticCurveTo(20, 14, 46, 2);
  ctx.closePath();
  ctx.fill();

  // main wing sweeping back
  ctx.fillStyle = PALETTE.planeAccent;
  ctx.beginPath();
  ctx.moveTo(6, 2);
  ctx.lineTo(-22, 24);
  ctx.lineTo(-40, 22);
  ctx.lineTo(-20, 0);
  ctx.closePath();
  ctx.fill();
  // upper wing
  ctx.fillStyle = '#ffd9c2';
  ctx.beginPath();
  ctx.moveTo(2, -4);
  ctx.lineTo(-16, -22);
  ctx.lineTo(-34, -20);
  ctx.lineTo(-16, -2);
  ctx.closePath();
  ctx.fill();

  // tail fin
  ctx.fillStyle = PALETTE.planeAccent;
  ctx.beginPath();
  ctx.moveTo(-44, -2);
  ctx.lineTo(-58, -20);
  ctx.lineTo(-62, -18);
  ctx.lineTo(-52, 2);
  ctx.closePath();
  ctx.fill();

  // canopy
  const canopy = ctx.createLinearGradient(6, -12, 22, 2);
  canopy.addColorStop(0, '#dff1ff');
  canopy.addColorStop(1, '#5d7fb0');
  ctx.fillStyle = canopy;
  ctx.beginPath();
  ctx.ellipse(14, -3, 12, 7, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // nose light
  ctx.fillStyle = '#fff2c2';
  ctx.shadowColor = '#ffd257';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(44, 2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    const a = clamp(p.life / p.maxLife, 0, 1);
    ctx.globalAlpha = a * 0.7;
    ctx.fillStyle = p.hot ? '#ffd08a' : 'rgba(200, 220, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2 + (1 - a) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---- HUD ---------------------------------------------------------------------------------------

function stat(ctx, x, y, label, value, accent) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `600 12px ${FONT.sans}`;
  ctx.fillStyle = PALETTE.hudDim;
  ctx.fillText(label, x, y);
  ctx.font = `700 26px ${FONT.mono}`;
  ctx.fillStyle = accent || PALETTE.hudInk;
  ctx.fillText(value, x, y + 28);
}

function drawHUD(ctx, state) {
  const t = state.time;
  // top bar panel
  ctx.save();
  ctx.fillStyle = PALETTE.hudPanel;
  roundRect(ctx, HUD.pad, 22, W - HUD.pad * 2, 92, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hudEdge;
  ctx.lineWidth = 1;
  ctx.stroke();

  // speed
  stat(ctx, 50, 56, 'SPEED', `${Math.round(state.speed * 0.6)} KT`, PALETTE.hudInk);
  // altitude (higher on screen = higher altitude)
  const altFt = Math.round(clamp((PHYS.groundY - state.plane.y - RULES.hitbox) * 8.4, 0, 9999));
  stat(ctx, 208, 56, 'ALTITUDE', `${altFt} FT`, PALETTE.hudInk);
  // heading derived from the glide angle, always a three-figure compass
  const hdg = Math.round((((90 - state.plane.vy * 0.14) % 360) + 360) % 360) % 360;
  stat(ctx, 388, 56, 'HEADING', `${String(hdg).padStart(3, '0')}°`, PALETTE.hudInk);
  // score
  stat(ctx, 566, 56, 'SCORE', `${state.score}`, PALETTE.hudAccent);
  // rings
  stat(ctx, 726, 56, 'RINGS', `${state.ringsPassed}/${state.ringsTotal}`, PALETTE.good);

  // fuel gauge on the right
  const fx = 884;
  const fy = 44;
  ctx.textAlign = 'left';
  ctx.font = `600 12px ${FONT.sans}`;
  ctx.fillStyle = PALETTE.hudDim;
  ctx.fillText('FUEL', fx, fy);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  roundRect(ctx, fx, fy + 8, HUD.barW, HUD.barH, 6);
  ctx.fill();
  const fw = (HUD.barW * clamp(state.fuel / PHYS.fuelMax, 0, 1));
  const fuelGrad = ctx.createLinearGradient(fx, 0, fx + HUD.barW, 0);
  fuelGrad.addColorStop(0, '#7bf0c8');
  fuelGrad.addColorStop(1, state.fuel < 25 ? '#ff8f5e' : '#5ad0a0');
  ctx.fillStyle = state.fuel < 25 ? '#ff8f5e' : PALETTE.fuel;
  roundRect(ctx, fx, fy + 8, Math.max(4, fw), HUD.barH, 6);
  ctx.fill();

  // progress bar to the finish
  const px = 58;
  const py = 128;
  ctx.font = `600 12px ${FONT.sans}`;
  ctx.fillStyle = PALETTE.hudDim;
  ctx.fillText('DISTANCE', px, py);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  roundRect(ctx, px, py + 8, 360, 8, 4);
  ctx.fill();
  const prog = clamp(state.scroll / RULES.goalDistance, 0, 1);
  const pgrad = ctx.createLinearGradient(px, 0, px + 360, 0);
  pgrad.addColorStop(0, '#5a8fff');
  pgrad.addColorStop(1, '#9ad0ff');
  ctx.fillStyle = pgrad;
  roundRect(ctx, px, py + 8, Math.max(3, 360 * prog), 8, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.fillStyle = PALETTE.hudInk;
  ctx.moveTo(px + 360 * prog + 6, py + 4);
  ctx.lineTo(px + 360 * prog + 6, py + 20);
  ctx.lineTo(px + 360 * prog + 16, py + 12);
  ctx.closePath();
  ctx.fill();

  // mute hint
  ctx.textAlign = 'right';
  ctx.font = `500 12px ${FONT.sans}`;
  ctx.fillStyle = 'rgba(220,230,255,0.4)';
  ctx.fillText(state.audioOn === false ? 'M · sound off' : 'M · sound on', W - 40, H - 22);
  ctx.restore();
  void t;
}

// ---- play scene --------------------------------------------------------------------------------

export function drawScene(ctx, state) {
  ctx.save();
  if (state.shake > 0) {
    const s = state.shake * 10;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawSky(ctx);
  drawClouds(ctx, state, 0.18, 150, 0.5, 1.4);
  drawLand(ctx, state);
  drawClouds(ctx, state, 0.4, 360, 0.32, 0.9);

  const t = state.time;
  for (const f of state.features) {
    const x = screenX(state, f.worldX);
    if (x < -160 || x > W + 200) continue;
    if (f.kind === 'ring') drawRing(ctx, x, f.y, f.radius, f.done && Math.abs(state.plane.y - f.y) <= f.radius, t);
    else if (f.kind === 'bird') drawBird(ctx, x, f.y, t, f.wobble);
    else drawPickup(ctx, x, f.y, t);
  }
  drawParticles(ctx, state);
  drawPlane(ctx, state);
  ctx.restore();

  drawHUD(ctx, state);

  if (state.flash > 0) {
    ctx.save();
    ctx.globalAlpha = state.flash * 0.25;
    ctx.fillStyle = state.winner === 'crash' ? '#ff6b6b' : '#ffe6a6';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}

// ---- title screen ------------------------------------------------------------------------------

function silhouettePlane(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(8, 12, 26, 0.85)';
  ctx.beginPath();
  ctx.moveTo(60, 0);
  ctx.quadraticCurveTo(20, -22, -30, -20);
  ctx.quadraticCurveTo(-70, -16, -80, 0);
  ctx.quadraticCurveTo(-70, 16, -30, 20);
  ctx.quadraticCurveTo(20, 22, 60, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(-40, 40);
  ctx.lineTo(-70, 36);
  ctx.lineTo(-34, -4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-64, -4);
  ctx.lineTo(-92, -34);
  ctx.lineTo(-100, -30);
  ctx.lineTo(-80, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawTitle(ctx, view, best) {
  const fake = { scroll: view.now * 0.05, time: view.now / 1000 };
  drawSky(ctx);
  drawClouds(ctx, fake, 0.2, 160, 0.5, 1.5);
  drawLand(ctx, fake);
  drawClouds(ctx, fake, 0.4, 380, 0.3, 1.0);

  // a few decorative rings and one distant glider
  drawRing(ctx, 980, 300, 92, false, view.now / 1000);
  drawRing(ctx, 1160, 430, 58, false, view.now / 1000 + 1);
  silhouettePlane(ctx, 360, 250, 1.15);

  // dark scrim for text legibility
  const scrim = ctx.createLinearGradient(0, 120, 0, 560);
  scrim.addColorStop(0, 'rgba(6,10,24,0.55)');
  scrim.addColorStop(0.6, 'rgba(6,10,24,0.15)');
  scrim.addColorStop(1, 'rgba(6,10,24,0.5)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 120, W, 440);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  // title
  ctx.shadowColor = 'rgba(255,180,90,0.55)';
  ctx.shadowBlur = 40;
  ctx.fillStyle = PALETTE.titleInk;
  ctx.font = `900 132px ${FONT.display}`;
  ctx.fillText('SKYWARD', W / 2, 318);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.hudAccent;
  ctx.font = `700 26px ${FONT.sans}`;
  ctx.fillText('A G L I D E R ’ S   R U N   T O   T H E   S U N', W / 2, 366);

  ctx.fillStyle = PALETTE.titleSub;
  ctx.font = `500 22px ${FONT.sans}`;
  ctx.fillText('Thread the ring gates, dodge the gulls, catch the fuel — reach the coast before the light fades.', W / 2, 420);

  // start prompt, breathing
  const pulse = 0.6 + Math.sin(view.now / 380) * 0.4;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 30px ${FONT.sans}`;
  ctx.fillText('Press  SPACE  or click to fly', W / 2, 500);
  ctx.globalAlpha = 1;

  ctx.fillStyle = PALETTE.hudDim;
  ctx.font = `500 16px ${FONT.sans}`;
  if (best > 0) ctx.fillText(`Best score  ${best}`, W / 2, 548);
  ctx.fillText('↑ / W climb      ↓ / S dive      SPACE boost      M mute', W / 2, 604);
  ctx.restore();
}

// ---- result screens ----------------------------------------------------------------------------

export function drawResult(ctx, state, view, best) {
  drawScene(ctx, state);

  const win = state.winner === 'complete';
  const veil = ctx.createLinearGradient(0, 0, 0, H);
  veil.addColorStop(0, 'rgba(6,10,24,0.5)');
  veil.addColorStop(0.5, 'rgba(6,10,24,0.72)');
  veil.addColorStop(1, 'rgba(6,10,24,0.5)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = win ? 'rgba(102,224,163,0.55)' : 'rgba(255,107,107,0.55)';
  ctx.shadowBlur = 40;
  ctx.fillStyle = win ? PALETTE.good : PALETTE.bad;
  ctx.font = `900 92px ${FONT.display}`;
  ctx.fillText(win ? 'COURSE COMPLETE' : state.winner === 'fuel' ? 'OUT OF FUEL' : 'CRASHED', W / 2, 268);
  ctx.shadowBlur = 0;

  ctx.fillStyle = PALETTE.titleInk;
  ctx.font = `700 30px ${FONT.sans}`;
  ctx.fillText(`Final score  ${state.score}`, W / 2, 348);

  ctx.font = `500 22px ${FONT.sans}`;
  ctx.fillStyle = PALETTE.titleSub;
  ctx.fillText(`Ring gates cleared  ${state.ringsPassed} / ${state.ringsTotal}`, W / 2, 392);
  ctx.fillText(`Course run  ${(state.scroll / 1000).toFixed(2)} km  ·  ${Math.round(state.time)} s`, W / 2, 424);
  if (best > 0) {
    ctx.fillStyle = PALETTE.hudAccent;
    ctx.font = `600 18px ${FONT.sans}`;
    ctx.fillText(state.score >= best ? 'A new best run!' : `Best  ${best}`, W / 2, 462);
  }

  const pulse = 0.6 + Math.sin(view.now / 400) * 0.4;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 26px ${FONT.sans}`;
  ctx.fillText(win ? 'Press  SPACE  to fly again' : 'Press  SPACE  to try again', W / 2, 528);
  ctx.restore();
}

// screenX lives with the rules in world.js; render.js is the only screen that needs it
import { screenX } from './world.js';
