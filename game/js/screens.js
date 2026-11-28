// Feather Frenzy — the screens and the HUD. Title, end screens and the
// in-run overlay are painted here over draw.js's world. Buttons are plain
// canvas rectangles registered on the game object; main.js hit-tests clicks
// against them, so mouse and keyboard both drive the same flow.

import { VIEW } from './draw.js';
import { STAGES, FINISH_METRES } from './hazards.js';

const INK = '#2d1a08';
const PAPER = '#f7e3bb';

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = 'rgba(45,26,8,0.35)';
  ctx.fillRect(x + 5, y + 6, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
}

function button(ctx, game, id, x, y, w, h, label) {
  ctx.fillStyle = '#c4501b';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 8);
  game.buttons.push({ id, x, y, w, h });
}

function centredText(ctx, text, y, font, fill = INK) {
  ctx.fillStyle = fill;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW.w / 2, y);
}

/** The title screen: the bird, the story, the controls, one big button. */
export function drawTitle(ctx, game, now) {
  panel(ctx, 190, 56, 580, 300, PAPER);
  centredText(ctx, 'FEATHER FRENZY', 128, 'bold 52px Georgia, serif', '#a03d14');
  centredText(ctx, 'The Great Turkey Escape', 164, 'italic 24px Georgia, serif');
  centredText(ctx, 'Thanksgiving is coming, and you are the main course.', 208, '19px Georgia, serif');
  centredText(ctx, 'Outrun the farmer, dodge his carving knives and the ovens,', 236, '19px Georgia, serif');
  centredText(ctx, 'and reach the Freedom Forest — 1,500 metres of pure panic.', 264, '19px Georgia, serif');
  centredText(ctx, '← → run · Space jump · ↓ duck & hide in hay · Shift dash · grab corn', 306, '16px Georgia, serif', '#6d4525');
  button(ctx, game, 'start', 380, 382, 200, 54, 'START RUNNING');
  centredText(ctx, 'or press Enter', 462, '15px Georgia, serif', '#f7e3bb');
}

/** The heads-up display: score, feathers, stage, and the road to freedom. */
export function drawHUD(ctx, game) {
  const { turkey, farmer } = game;
  ctx.fillStyle = 'rgba(45,26,8,0.55)';
  ctx.fillRect(0, 0, VIEW.w, 46);
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${game.score}`, 16, 30);
  ctx.fillText(`${Math.floor(turkey.distance)} m`, 170, 30);
  ctx.textAlign = 'center';
  ctx.fillText(STAGES[game.stage].name, VIEW.w / 2, 30);
  // Feathers as lives, top right.
  ctx.textAlign = 'right';
  ctx.fillText('Feathers', VIEW.w - 118, 30);
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(VIEW.w - 96 + i * 30, 22);
    ctx.rotate(-0.5);
    ctx.fillStyle = i < turkey.feathers ? '#e8a34c' : 'rgba(255,246,224,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Progress road with stage ticks and the forest at the end.
  const y = VIEW.h - 22;
  ctx.fillStyle = 'rgba(45,26,8,0.55)';
  ctx.fillRect(60, y - 9, VIEW.w - 120, 12);
  const frac = Math.min(1, turkey.distance / FINISH_METRES);
  ctx.fillStyle = '#7bc47f';
  ctx.fillRect(60, y - 9, (VIEW.w - 120) * frac, 12);
  ctx.fillStyle = '#fff6e0';
  for (const s of STAGES) {
    const tx = 60 + (VIEW.w - 120) * (s.until / FINISH_METRES);
    ctx.fillRect(tx - 1, y - 12, 2, 18);
  }
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('🦃', 58 + (VIEW.w - 120) * frac - 8, y + 4);
  ctx.textAlign = 'right';
  ctx.fillText('🌲 Freedom Forest', VIEW.w - 58, y - 14);

  // Danger vignette and a shout when the farmer is right behind her.
  const gap = Math.abs(farmer.x - turkey.x);
  if (game.state === 'playing' && farmer.mood === 'chase' && gap < 240) {
    const pulse = 0.25 + Math.sin(game.now * 10) * 0.1;
    ctx.strokeStyle = `rgba(192,57,43,${pulse + 0.25})`;
    ctx.lineWidth = 14;
    ctx.strokeRect(0, 0, VIEW.w, VIEW.h);
    if (gap < 170) {
      centredText(ctx, "HE'S RIGHT BEHIND YOU!", 84, 'bold 26px Georgia, serif', '#c0392b');
    }
  }
  if (turkey.hidden) {
    centredText(ctx, 'Hidden… hold still', 84, 'italic 20px Georgia, serif', '#2e5d33');
  }
}

/** The two endings: caught (dinner) or escaped (freedom), both with restart. */
export function drawEnd(ctx, game, now) {
  panel(ctx, 230, 92, 500, 268, PAPER);
  if (game.state === 'caught') {
    centredText(ctx, 'CAUGHT!', 158, 'bold 46px Georgia, serif', '#a03d14');
    centredText(ctx, 'The farmer finally got his dinner…', 198, '20px Georgia, serif');
    centredText(ctx, `You ran ${Math.floor(game.turkey.distance)} metres and scored ${game.score}.`, 234, '19px Georgia, serif');
    centredText(ctx, 'The oven is already warm. It is not too late to be faster.', 264, 'italic 17px Georgia, serif', '#6d4525');
  } else {
    centredText(ctx, 'YOU ESCAPED!', 158, 'bold 46px Georgia, serif', '#2e5d33');
    centredText(ctx, 'The Freedom Forest! No farmer forks in here.', 198, '20px Georgia, serif');
    centredText(ctx, `Final score ${game.score} · best ${game.best}`, 234, '19px Georgia, serif');
    centredText(ctx, 'Somewhere behind you, a farmer is eating just potatoes.', 264, 'italic 17px Georgia, serif', '#6d4525');
  }
  button(ctx, game, 'restart', 380, 292, 200, 52, 'RUN AGAIN');
  centredText(ctx, 'or press Enter', 372, '15px Georgia, serif', '#6d4525');
}
