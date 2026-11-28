// Feather Frenzy — the painting. Every sprite is drawn with canvas paths at
// run time: no image files, one coherent autumn palette, and silhouettes
// that read at a glance even shrunk into a contact sheet. drawScene paints
// the world; screens.js paints the words over it.

export const VIEW = { w: 960, h: 540, groundY: 460 };

const PALETTE = {
  skyTop: ['#ffd98a', '#ffc46b', '#5d4037'],
  skyBottom: ['#fff3d6', '#ffe3ae', '#8d5a2b'],
  hill: ['#d98e4a', '#c97b35', '#4a3220'],
  ground: ['#b5651d', '#a85a18', '#6d4525'],
  groundDark: ['#96500f', '#8a4a10', '#59371d'],
};

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mix = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${mix[0]},${mix[1]},${mix[2]})`;
}

/** Sky, far hills or kitchen cabinets, and the ground band for the stage. */
export function drawBackdrop(ctx, stage, camX, now) {
  const { w, h, groundY } = VIEW;
  const grad = ctx.createLinearGradient(0, 0, 0, groundY);
  grad.addColorStop(0, PALETTE.skyTop[stage]);
  grad.addColorStop(1, PALETTE.skyBottom[stage]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, groundY);

  ctx.fillStyle = PALETTE.hill[stage];
  if (stage < 2) {
    // Rolling hills and a barn silhouette, drifting at quarter speed.
    const off = -(camX * 0.25) % 480;
    for (let x = off - 480; x < w + 480; x += 480) {
      ctx.beginPath();
      ctx.ellipse(x + 240, groundY + 40, 330, 120, 0, Math.PI, 0);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(122,45,18,0.85)';
    const barnX = 620 - (camX * 0.25) % 1400;
    ctx.fillRect(barnX, groundY - 128, 120, 128);
    ctx.beginPath();
    ctx.moveTo(barnX - 10, groundY - 128);
    ctx.lineTo(barnX + 60, groundY - 178);
    ctx.lineTo(barnX + 130, groundY - 128);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e3bb';
    ctx.fillRect(barnX + 44, groundY - 84, 32, 84);
  } else {
    // Kitchen Chaos: cabinet fronts and a window with the dusk outside.
    const off = -(camX * 0.25) % 300;
    ctx.fillStyle = 'rgba(60,35,18,0.5)';
    for (let x = off - 300; x < w + 300; x += 300) ctx.fillRect(x, 60, 240, 150);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(w - 260, 70, 130, 110);
    ctx.strokeStyle = '#4a3220';
    ctx.lineWidth = 6;
    ctx.strokeRect(w - 260, 70, 130, 110);
  }

  // The sun (or the kitchen lamp) with a slow breathing glow.
  const glow = 0.75 + Math.sin(now * 1.4) * 0.08;
  ctx.fillStyle = stage < 2 ? `rgba(255,166,66,${glow})` : 'rgba(255,220,150,0.9)';
  ctx.beginPath();
  ctx.arc(stage < 2 ? 830 : 480, 84, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.ground[stage];
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.fillStyle = PALETTE.groundDark[stage];
  const stripeOff = -camX % 64;
  for (let x = stripeOff - 64; x < w; x += 64) ctx.fillRect(x, groundY + 34, 34, 7);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, groundY, w, 4);
}

/** A hay bale: a golden cylinder the turkey can duck behind. */
export function drawHay(ctx, sx, groundY) {
  ctx.fillStyle = '#e0aa3e';
  ctx.fillRect(sx, groundY - 44, 64, 44);
  ctx.fillStyle = '#c98f22';
  for (let i = 0; i < 4; i++) ctx.fillRect(sx + 6 + i * 15, groundY - 44, 3, 44);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(sx, groundY - 44, 64, 7);
  ctx.strokeStyle = '#8a5a10';
  ctx.lineWidth = 2;
  ctx.strokeRect(sx, groundY - 44, 64, 44);
}

export function drawFence(ctx, sx, groundY) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(sx, groundY - 44, 16, 44);
  ctx.fillStyle = '#a06a33';
  ctx.fillRect(sx - 8, groundY - 36, 32, 7);
  ctx.fillRect(sx - 8, groundY - 18, 32, 7);
  ctx.fillStyle = '#6d4525';
  ctx.beginPath();
  ctx.moveTo(sx, groundY - 44);
  ctx.lineTo(sx + 8, groundY - 54);
  ctx.lineTo(sx + 16, groundY - 44);
  ctx.closePath();
  ctx.fill();
}

export function drawPuddle(ctx, sx, w, groundY) {
  ctx.fillStyle = 'rgba(90,140,190,0.75)';
  ctx.beginPath();
  ctx.ellipse(sx + w / 2, groundY + 12, w / 2, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.ellipse(sx + w / 2 - 8, groundY + 10, w / 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCorn(ctx, sx, y, golden, now) {
  const bob = Math.sin(now * 3 + sx * 0.05) * 3;
  ctx.save();
  ctx.translate(sx + 11, y + 11 + bob);
  ctx.rotate(0.5);
  ctx.fillStyle = golden ? '#ffd94d' : '#f2b134';
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = golden ? '#fff3a0' : '#ffd970';
  for (let r = -8; r <= 8; r += 5) for (let c = -3; c <= 3; c += 5) ctx.fillRect(c - 1.5, r - 1.5, 3, 3);
  ctx.fillStyle = '#5d8a2a';
  ctx.beginPath();
  ctx.moveTo(-6, 8);
  ctx.quadraticCurveTo(-14, 16, -4, 15);
  ctx.quadraticCurveTo(-8, 10, -2, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  if (golden) {
    ctx.fillStyle = 'rgba(255,217,77,0.35)';
    ctx.beginPath();
    ctx.arc(sx + 11, y + 11 + bob, 20 + Math.sin(now * 5) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** An oven with a live flame line: hop it clean or get singed. */
export function drawOven(ctx, sx, groundY, now) {
  const top = groundY - 66;
  ctx.fillStyle = '#3f3a38';
  ctx.fillRect(sx, top, 58, 66);
  ctx.fillStyle = '#57504d';
  ctx.fillRect(sx, top, 58, 10);
  ctx.fillStyle = '#221f1e';
  ctx.fillRect(sx + 8, top + 18, 42, 34);
  // Flames dance inside the window, and lick over the top edge.
  for (let i = 0; i < 4; i++) {
    const fx = sx + 13 + i * 10;
    const fh = 14 + Math.sin(now * 11 + i * 1.7) * 6;
    ctx.fillStyle = i % 2 ? '#f2762e' : '#ffb03a';
    ctx.beginPath();
    ctx.moveTo(fx - 5, top + 50);
    ctx.quadraticCurveTo(fx, top + 50 - fh - 8, fx + 5, top + 50);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffb03a';
  ctx.fillRect(sx + 4, top - 3, 50, 4);
  ctx.fillStyle = '#e8e0d0';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(sx + 12 + i * 17, top + 5, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A carving knife, falling or stuck, plus its warning shadow. */
export function drawKnife(ctx, knife, groundY) {
  if (knife.state === 'falling') {
    // The shadow grows as the knife nears the ground: dodge by it.
    const nearness = Math.min(1, Math.max(0, knife.y / 428));
    ctx.fillStyle = `rgba(30,10,0,${0.15 + nearness * 0.3})`;
    ctx.beginPath();
    ctx.ellipse(knife.x, groundY + 8, 8 + nearness * 15, 4 + nearness * 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(knife.x, knife.y);
  ctx.fillStyle = '#d9dee3';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(5, -34);
  ctx.lineTo(3, 2);
  ctx.quadraticCurveTo(0, 8, -3, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(-3.5, -48, 7, 15);
  ctx.restore();
}

/** The turkey herself. Tail feathers on show = feathers (lives) remaining. */
export function drawTurkey(ctx, t, now) {
  const cx = t.x + t.width / 2;
  const cy = t.y + t.height / 2 + (t.ducking ? 7 : 0);
  const flash = now < t.hurtUntil && Math.floor(now * 14) % 2 === 0;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(t.facing, 1);

  // Tail fan: one plume per remaining feather.
  const plumes = Math.max(1, t.feathers);
  for (let i = 0; i < plumes; i++) {
    const angle = -0.9 + i * (1.8 / Math.max(1, plumes - 1 || 1)) + Math.sin(now * 6 + i) * 0.05;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = ['#a8542a', '#c96a33', '#8a3f1d'][i % 3];
    ctx.beginPath();
    ctx.ellipse(-24, 0, 17, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a34c';
    ctx.beginPath();
    ctx.ellipse(-33, 0, 5, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body and wing.
  ctx.fillStyle = flash ? '#e8e0d0' : '#b96a35';
  ctx.beginPath();
  ctx.ellipse(0, 2, 21, 15.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = flash ? '#d8cfc0' : '#9c5527';
  ctx.beginPath();
  ctx.ellipse(-2, 4, 12, 8.5, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Head on a curious neck, beak, wattle and one wide eye.
  const headY = t.ducking ? -6 : -13;
  ctx.strokeStyle = '#8a8f96';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(14, -2);
  ctx.quadraticCurveTo(20, headY + 4, 22, headY);
  ctx.stroke();
  ctx.fillStyle = '#a7adb5';
  ctx.beginPath();
  ctx.arc(23, headY - 2, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(30, headY - 3);
  ctx.lineTo(40, headY);
  ctx.lineTo(30, headY + 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(28, headY + 5, 3, 5.5, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d130a';
  ctx.beginPath();
  ctx.arc(25, headY - 4, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Legs, running in place under the body.
  if (t.onGround && !t.ducking) {
    ctx.strokeStyle = '#e07b2a';
    ctx.lineWidth = 3;
    for (let leg = 0; leg < 2; leg++) {
      const phase = t.runPhase + leg * Math.PI;
      const lx = t.x + 16 + leg * 12 + Math.sin(phase) * 7;
      ctx.beginPath();
      ctx.moveTo(t.x + 18 + leg * 11, t.y + t.height - 4);
      ctx.lineTo(lx, 460 - 2 + Math.max(0, Math.cos(phase)) * -3);
      ctx.stroke();
    }
  }
}

/** The farmer: overalls, boots, and a carving fork held high. */
export function drawFarmer(ctx, f, now) {
  const cx = f.x + f.width / 2;
  const groundY = VIEW.groundY;
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(f.facing, 1);
  const stride = Math.sin(f.runPhase) * 8;

  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-4, -26);
  ctx.lineTo(-6 + stride, 0);
  ctx.moveTo(5, -26);
  ctx.lineTo(7 - stride, 0);
  ctx.stroke();
  ctx.fillStyle = '#2d1a08';
  ctx.fillRect(-13 + stride, -4, 13, 5);
  ctx.fillRect(1 - stride, -4, 13, 5);

  // Overalls and shirt.
  ctx.fillStyle = '#33526e';
  ctx.fillRect(-13, -46, 26, 24);
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-14, -62, 28, 18);
  ctx.fillStyle = '#33526e';
  ctx.fillRect(-4, -62, 8, 18);

  // Head, hat, and a moustache with intent.
  ctx.fillStyle = '#e8b58a';
  ctx.beginPath();
  ctx.arc(0, -72, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6d4525';
  ctx.fillRect(-13, -80, 26, 5);
  ctx.fillRect(-7, -90, 14, 11);
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(-6, -66, 12, 3.4);
  ctx.fillStyle = '#1d130a';
  const look = f.mood === 'search' ? Math.sin(now * 2.4) * 2 : 2.5;
  ctx.beginPath();
  ctx.arc(look + 2, -74, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // The fork arm, pumping as he runs.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -56);
  ctx.lineTo(20, -44 + Math.sin(f.runPhase * 1.4) * 4);
  ctx.stroke();
  ctx.strokeStyle = '#d9dee3';
  ctx.lineWidth = 3;
  const fx = 21;
  const fy = -46 + Math.sin(f.runPhase * 1.4) * 4;
  ctx.beginPath();
  ctx.moveTo(fx, fy + 8);
  ctx.lineTo(fx, fy - 8);
  ctx.moveTo(fx - 4, fy - 8);
  ctx.lineTo(fx - 4, fy - 15);
  ctx.moveTo(fx, fy - 8);
  ctx.lineTo(fx, fy - 16);
  ctx.moveTo(fx + 4, fy - 8);
  ctx.lineTo(fx + 4, fy - 15);
  ctx.stroke();
  ctx.restore();

  // A searching farmer gets a honest question mark.
  if (f.mood === 'search') {
    ctx.fillStyle = '#2d1a08';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', cx, groundY - 104 + Math.sin(now * 3) * 3);
  }
}

/** The finish: a gap in the fence line and the Freedom Forest beyond. */
export function drawFinishGate(ctx, sx, groundY, now) {
  ctx.fillStyle = '#2e5d33';
  for (let i = 0; i < 5; i++) {
    const tx = sx + 30 + i * 46;
    ctx.beginPath();
    ctx.moveTo(tx - 22, groundY);
    ctx.lineTo(tx, groundY - 120 - (i % 3) * 22);
    ctx.lineTo(tx + 22, groundY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#f7e3bb';
  ctx.fillRect(sx - 6, groundY - 108, 8, 108);
  ctx.fillStyle = '#2e5d33';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  const wave = Math.sin(now * 4) * 2;
  ctx.fillText('FREEDOM', sx + 100, groundY - 128 + wave);
  ctx.fillText('FOREST →', sx + 100, groundY - 106 + wave);
}
