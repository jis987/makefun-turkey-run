// Feather Frenzy — the turkey. The player character: a round, panicked bird
// with three tail feathers for lives. This module owns its physics (run,
// gravity, jump, duck) and its state (hidden, hurt, dashing); main.js feeds
// it input and the world, and draw.js paints it.

export const TURKEY = {
  width: 46,
  height: 40,
  runSpeed: 265,       // px per second at a comfortable trot
  dashSpeed: 430,      // px per second while dashing
  dashSeconds: 0.35,
  dashCooldown: 1.4,
  jumpVelocity: -760,
  gravity: 2100,
  maxFeathers: 3,
};

export function createTurkey(x, groundY) {
  return {
    x,
    y: groundY - TURKEY.height,
    vx: 0,
    vy: 0,
    width: TURKEY.width,
    height: TURKEY.height,
    facing: 1,
    onGround: true,
    ducking: false,
    hidden: false,
    feathers: TURKEY.maxFeathers,
    hurtUntil: 0,        // timestamp (game seconds) until which hits are ignored
    dashUntil: 0,
    dashReadyAt: 0,
    runPhase: 0,         // leg animation clock
    distance: 0,         // metres travelled, for the HUD and the finish line
  };
}

/**
 * Advances the turkey one step. `input` is {left, right, jump, duck, dash}
 * of booleans; `now` is game time in seconds; `inHay` says a hay bale is at
 * the turkey's feet. Returns events main.js turns into sound and score:
 * {jumped, landed, dashed}.
 */
export function updateTurkey(t, input, dt, now, groundY, inHay) {
  const events = { jumped: false, landed: false, dashed: false };
  const wasOnGround = t.onGround;

  // Horizontal movement: trot, or burst into a dash.
  let speed = 0;
  if (input.left) speed -= 1;
  if (input.right) speed += 1;
  const dashing = now < t.dashUntil;
  if (input.dash && speed !== 0 && now >= t.dashReadyAt && t.onGround) {
    t.dashUntil = now + TURKEY.dashSeconds;
    t.dashReadyAt = now + TURKEY.dashCooldown;
    events.dashed = true;
  }
  const pace = dashing ? TURKEY.dashSpeed : TURKEY.runSpeed;
  t.vx = speed * pace * (t.ducking ? 0.25 : 1);
  if (speed !== 0) t.facing = speed;
  t.x += t.vx * dt;
  if (t.x < 10) t.x = 10;
  t.distance = Math.max(t.distance, (t.x - 90) / 20);

  // Ducking only counts on the ground, and hiding needs hay at the feet.
  t.ducking = Boolean(input.duck) && t.onGround;
  t.hidden = t.ducking && inHay;

  // Vertical movement: gravity, one honest jump, a soft landing.
  if (input.jump && t.onGround && !t.ducking) {
    t.vy = TURKEY.jumpVelocity;
    t.onGround = false;
    events.jumped = true;
  }
  if (!t.onGround) {
    t.vy += TURKEY.gravity * dt;
    t.y += t.vy * dt;
    const floor = groundY - t.height;
    if (t.y >= floor) {
      t.y = floor;
      t.vy = 0;
      t.onGround = true;
      if (!wasOnGround) events.landed = true;
    }
  }

  t.runPhase += Math.abs(t.vx) * dt * 0.055;
  return events;
}

/** True while a fresh hit should be ignored (the turkey is still flashing). */
export function isHurtProof(t, now) {
  return now < t.hurtUntil;
}

/**
 * Applies one hit: knocks a feather off, flashes invulnerability and shoves
 * the turkey forward. Returns true when that was the last feather.
 */
export function hitTurkey(t, now) {
  t.feathers -= 1;
  t.hurtUntil = now + 1.6;
  t.x += 46;
  t.vy = -320;
  t.onGround = false;
  return t.feathers <= 0;
}
