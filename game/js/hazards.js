// Feather Frenzy — the field of dangers and snacks. Everything that is not
// the turkey or the farmer lives here: hay bales to hide in, fences to jump,
// puddles that slow a run, corn to gobble, ovens that burn, and carving
// knives that fall out of the sky with a shadow's warning.
//
// The field is generated ahead of the camera as the turkey runs and cleaned
// up behind her, so a run could go forever — the finish line at FREEDOM
// FOREST is what ends it. Density and danger grow with the stage.

export const STAGES = [
  { name: 'The Farmyard', until: 500 },
  { name: 'Barnyard Rush', until: 1000 },
  { name: 'Kitchen Chaos', until: 1500 },
];
export const FINISH_METRES = 1500;

export function stageIndexAt(metres) {
  for (let i = 0; i < STAGES.length; i++) if (metres < STAGES[i].until) return i;
  return STAGES.length - 1;
}

export function createField() {
  return {
    nextSpawnX: 700,     // world x where the next cluster appears
    hay: [],             // {x} bales 64 wide at ground level
    fences: [],          // {x} jumpable, 16 wide, 44 tall
    puddles: [],         // {x, w} slow patches on the ground
    corns: [],           // {x, y, taken} snacks worth 50
    goldCorn: [],        // {x, y, taken} rare: +200 and a feather back
    ovens: [],           // {x} kitchen hazards, 58 wide: jump clean over
    knives: [],          // {x, y, vy, state} falling carving knives
    knifeTimer: 2.2,     // seconds until the next knife drops
  };
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

/** Spawns clusters until the field reaches `aheadX` in world coordinates. */
export function extendField(field, aheadX, groundY) {
  while (field.nextSpawnX < aheadX) {
    const x = field.nextSpawnX;
    const stage = stageIndexAt(x / 20);
    const roll = Math.random();
    if (roll < 0.2) {
      field.hay.push({ x });
      if (Math.random() < 0.6) field.corns.push({ x: x + rand(70, 130), y: groundY - 26, taken: false });
    } else if (roll < 0.42) {
      field.fences.push({ x });
    } else if (roll < 0.56) {
      field.puddles.push({ x, w: rand(70, 130) });
    } else if (roll < 0.72 && stage >= 2) {
      field.ovens.push({ x });
    } else if (roll < 0.86) {
      const n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) field.corns.push({ x: x + i * 34, y: groundY - 26 - (i % 2) * 26, taken: false });
    } else if (Math.random() < 0.35) {
      field.goldCorn.push({ x: x + 20, y: groundY - 88, taken: false });
    }
    field.nextSpawnX += rand(230, 420) - stage * 26;
  }
  // Keep memory honest: drop what the camera has long passed.
  const cutoff = aheadX - 2600;
  for (const key of ['hay', 'fences', 'puddles', 'corns', 'goldCorn', 'ovens']) {
    field[key] = field[key].filter((item) => item.x > cutoff);
  }
}

/** True when a hay bale is at the turkey's feet (so ducking hides her). */
export function hayAt(field, turkey) {
  return field.hay.some((h) => turkey.x + turkey.width > h.x && turkey.x < h.x + 64);
}

/** True when the turkey stands in a puddle (main.js slows her and splashes). */
export function inPuddle(field, turkey) {
  return turkey.onGround && field.puddles.some((p) => turkey.x + 20 > p.x && turkey.x + 10 < p.x + p.w);
}

/**
 * Drops carving knives ahead of the turkey on a stage-quickening timer.
 * A knife first appears as a shadow and a glint at the top of the screen,
 * falls fast, sticks in the ground a moment, then fades.
 */
export function updateKnives(field, turkey, dt, stage) {
  field.knifeTimer -= dt;
  const interval = 2.6 - stage * 0.55;
  if (field.knifeTimer <= 0) {
    field.knifeTimer = interval * rand(0.7, 1.25);
    field.knives.push({ x: turkey.x + rand(60, 340), y: -40, vy: 0, state: 'falling' });
  }
  for (const k of field.knives) {
    if (k.state === 'falling') {
      k.vy += 2600 * dt;
      k.y += k.vy * dt;
      if (k.y >= 428) { k.y = 428; k.state = 'stuck'; k.stuckFor = 0.7; }
    } else {
      k.stuckFor -= dt;
    }
  }
  field.knives = field.knives.filter((k) => k.state === 'falling' || k.stuckFor > 0);
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/**
 * Checks the turkey against everything in the field for one step and
 * reports what happened: {ate, ateGold, burned, knifed, fenced}.
 * Hits are main.js's business to punish; snacks it scores here by flag.
 */
export function checkFieldHits(field, turkey) {
  const events = { ate: 0, ateGold: 0, burned: false, knifed: false, fenced: false };
  const box = { x: turkey.x + 6, y: turkey.y + 6, w: turkey.width - 12, h: turkey.height - 8 };
  for (const c of field.corns) {
    if (!c.taken && overlaps(box, { x: c.x, y: c.y, w: 22, h: 22 })) { c.taken = true; events.ate += 1; }
  }
  for (const g of field.goldCorn) {
    if (!g.taken && overlaps(box, { x: g.x, y: g.y, w: 24, h: 24 })) { g.taken = true; events.ateGold += 1; }
  }
  for (const o of field.ovens) {
    // An oven only burns a turkey whose feet are inside its heat: a clean
    // jump sails over the flame line at 66px.
    if (overlaps(box, { x: o.x + 4, y: 460 - 66, w: 50, h: 66 })) events.burned = true;
  }
  for (const k of field.knives) {
    if (k.state === 'falling' && overlaps(box, { x: k.x - 5, y: k.y - 30, w: 10, h: 34 })) events.knifed = true;
  }
  for (const f of field.fences) {
    if (overlaps(box, { x: f.x, y: 460 - 44, w: 16, h: 44 })) events.fenced = true;
  }
  return events;
}
