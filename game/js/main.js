// Feather Frenzy — the game itself. This module owns the state machine
// (title → playing → caught/escaped), the input, the camera, collisions and
// scoring, and the frame loop. The turkey, the farmer, the field, the art
// and the sound each live in their own module; this one conducts them.

import { createTurkey, updateTurkey, hitTurkey, isHurtProof } from './turkey.js';
import { createFarmer, updateFarmer } from './farmer.js';
import {
  createField, extendField, updateKnives, checkFieldHits,
  hayAt, inPuddle, stageIndexAt, FINISH_METRES,
} from './hazards.js';
import {
  VIEW, drawBackdrop, drawHay, drawFence, drawPuddle, drawCorn,
  drawOven, drawKnife, drawTurkey, drawFarmer, drawFinishGate,
} from './draw.js';
import { drawTitle, drawHUD, drawEnd } from './screens.js';
import { SoundBank } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sound = new SoundBank();

const game = {
  state: 'title',
  now: 0,
  score: 0,
  cornScore: 0,
  best: 0,
  stage: 0,
  camX: 0,
  buttons: [],
  turkey: createTurkey(90, VIEW.groundY),
  farmer: createFarmer(-80, VIEW.groundY),
  field: createField(),
  frozen: false, // screenshot mode: render a posed scene, never simulate
};

try {
  game.best = Number(window.localStorage.getItem('featherFrenzyBest') || 0) || 0;
} catch {
  game.best = 0;
}

const input = { left: false, right: false, jump: false, duck: false, dash: false };
const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
  ArrowDown: 'duck', KeyS: 'duck',
  ShiftLeft: 'dash', ShiftRight: 'dash',
};

window.addEventListener('keydown', (e) => {
  sound.unlock();
  const action = KEYMAP[e.code];
  if (action) {
    input[action] = true;
    if (action === 'jump' || action === 'duck') e.preventDefault();
  }
  if (e.code === 'Enter') confirm();
  if (e.code === 'KeyM') sound.toggleMute();
});
window.addEventListener('keyup', (e) => {
  const action = KEYMAP[e.code];
  if (action) input[action] = false;
});
canvas.addEventListener('pointerdown', (e) => {
  sound.unlock();
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (VIEW.w / rect.width);
  const y = (e.clientY - rect.top) * (VIEW.h / rect.height);
  const hit = game.buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (hit) confirm(hit.id);
});

function confirm(buttonId) {
  if (game.state === 'title' && (buttonId === undefined || buttonId === 'start')) startRun();
  else if ((game.state === 'caught' || game.state === 'escaped') && (buttonId === undefined || buttonId === 'restart')) startRun();
}

function startRun() {
  game.turkey = createTurkey(90, VIEW.groundY);
  game.farmer = createFarmer(-120, VIEW.groundY);
  game.field = createField();
  game.score = 0;
  game.cornScore = 0;
  game.stage = 0;
  game.camX = 0;
  game.state = 'playing';
  sound.gobble();
  sound.startMusic();
}

function endRun(state) {
  game.state = state;
  game.best = Math.max(game.best, game.score);
  try {
    window.localStorage.setItem('featherFrenzyBest', String(game.best));
  } catch { /* private mode: the best score just lives for this page */ }
  sound.stopMusic();
  if (state === 'caught') sound.caughtJingle();
  else sound.winJingle();
}

function punish(kind) {
  if (isHurtProof(game.turkey, game.now)) return;
  sound.squawk();
  if (kind === 'fence') game.turkey.x -= 26;
  const lastFeather = hitTurkey(game.turkey, game.now);
  if (lastFeather) endRun('caught');
}

function update(dt) {
  const t = game.turkey;
  game.stage = stageIndexAt(t.distance);
  extendField(game.field, game.camX + VIEW.w + 500, VIEW.groundY);

  const events = updateTurkey(t, input, dt, game.now, VIEW.groundY, hayAt(game.field, t));
  if (events.jumped) sound.jump();
  if (events.dashed) sound.dash();
  if (inPuddle(game.field, t) && t.vx > 0) {
    t.x -= 95 * dt; // mud drags at her feet; the farmer gains
    if (Math.random() < dt * 6) sound.splash();
  }

  const proximity = updateFarmer(game.farmer, t, dt, game.now, game.stage, VIEW.groundY);
  if (proximity === 'near' && game.farmer.mood === 'chase' && game.now - game.farmer.alarmPlayedAt > 2.4) {
    game.farmer.alarmPlayedAt = game.now;
    sound.alarm();
  }
  if (proximity === 'close') punish('farmer');

  updateKnives(game.field, t, dt, game.stage);
  const hits = checkFieldHits(game.field, t);
  if (hits.ate > 0) { game.cornScore += 50 * hits.ate; sound.corn(); }
  if (hits.ateGold > 0) {
    game.cornScore += 200 * hits.ateGold;
    t.feathers = Math.min(3, t.feathers + hits.ateGold);
    sound.golden();
  }
  if (hits.burned) punish('oven');
  if (hits.knifed) punish('knife');
  if (hits.fenced) punish('fence');

  game.score = game.cornScore + Math.floor(t.distance);
  game.camX = Math.max(0, t.x - 300);
  if (t.distance >= FINISH_METRES) endRun('escaped');
}

function render() {
  game.buttons = [];
  const t = game.turkey;
  drawBackdrop(ctx, game.stage, game.camX, game.now);

  ctx.save();
  ctx.translate(-game.camX, 0);
  const left = game.camX - 80;
  const right = game.camX + VIEW.w + 80;
  for (const p of game.field.puddles) if (p.x + p.w > left && p.x < right) drawPuddle(ctx, p.x, p.w, VIEW.groundY);
  for (const f of game.field.fences) if (f.x > left && f.x < right) drawFence(ctx, f.x, VIEW.groundY);
  for (const o of game.field.ovens) if (o.x > left && o.x < right) drawOven(ctx, o.x, VIEW.groundY, game.now);
  for (const c of game.field.corns) if (!c.taken && c.x > left && c.x < right) drawCorn(ctx, c.x, c.y, false, game.now);
  for (const g of game.field.goldCorn) if (!g.taken && g.x > left && g.x < right) drawCorn(ctx, g.x, g.y, true, game.now);
  for (const h of game.field.hay) if (h.x > left && h.x < right) drawHay(ctx, h.x, VIEW.groundY);
  drawFinishGate(ctx, 90 + FINISH_METRES * 20, VIEW.groundY, game.now);
  drawFarmer(ctx, game.farmer, game.now);
  drawTurkey(ctx, t, game.now);
  if (t.hidden) for (const h of game.field.hay) {
    if (t.x + t.width > h.x && t.x < h.x + 64) drawHay(ctx, h.x, VIEW.groundY);
  }
  for (const k of game.field.knives) if (k.x > left && k.x < right) drawKnife(ctx, k, VIEW.groundY);
  ctx.restore();

  if (game.state === 'playing') drawHUD(ctx, game);
  if (game.state === 'title') drawTitle(ctx, game, game.now);
  if (game.state === 'caught' || game.state === 'escaped') {
    drawHUD(ctx, game);
    drawEnd(ctx, game, game.now);
  }
}

let lastStamp = performance.now();
function frame(stamp) {
  const dt = Math.min(0.033, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  game.now += dt;
  if (game.state === 'playing' && !game.frozen) update(dt);
  render();
  requestAnimationFrame(frame);
}

// Screenshot scenes: ?screen=title|play|caught|escaped poses the game so its
// maker can photograph it honestly — the same code, the same renderer, a
// run arranged instead of played. It changes nothing for a player.
function poseForScreenshot() {
  const mode = new URLSearchParams(window.location.search).get('screen');
  if (!mode) return;
  game.frozen = true;
  if (mode === 'play' || mode === 'caught' || mode === 'escaped') {
    startRun();
    game.frozen = true;
    const t = game.turkey;
    t.x = 90 + 1150 * 20; // deep in Kitchen Chaos, 1,150 of 1,500 metres
    t.distance = 1150;
    game.stage = 2;
    game.camX = Math.max(0, t.x - 300);
    extendField(game.field, game.camX + VIEW.w + 500, VIEW.groundY);
    game.field.ovens.push({ x: t.x + 210 });
    game.field.knives.push({ x: t.x + 130, y: 150, vy: 300, state: 'falling' });
    game.field.corns.push({ x: t.x + 90, y: VIEW.groundY - 26, taken: false });
    game.farmer.x = t.x - 190;
    game.farmer.mood = 'chase';
    game.cornScore = 640;
    game.score = game.cornScore + 1150;
    if (mode === 'caught') { t.feathers = 0; game.state = 'caught'; }
    if (mode === 'escaped') { game.state = 'escaped'; game.best = game.score; }
  }
}

poseForScreenshot();
requestAnimationFrame(frame);
