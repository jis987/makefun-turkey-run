// Feather Frenzy — the farmer. The antagonist: a determined man with a
// carving fork who wants his Thanksgiving dinner back. He has three moods:
//
//   chase  — he can see the turkey: run straight at it, a shade slower than
//            a dash but tireless, and quicker in every later stage.
//   search — the turkey hid (ducked in hay): he hurries to the last place he
//            saw it, then turns in a slow circle for a few seconds.
//   sulk   — the turkey got far away: he falls behind off-screen, catches
//            his breath, and re-enters closer. The pressure never fully
//            lets up, but a clean getaway always earns a breather.
//
// Catching is main.js's call: this module only moves him and reports how
// close he is.

export const FARMER = {
  width: 40,
  height: 64,
  catchDistance: 36,
  searchSeconds: 2.6,
};

export function createFarmer(x, groundY) {
  return {
    x,
    y: groundY - FARMER.height,
    width: FARMER.width,
    height: FARMER.height,
    mood: 'chase',
    moodUntil: 0,
    lastSeenX: x,
    facing: 1,
    runPhase: 0,
    alarmPlayedAt: -10,
  };
}

function stageSpeed(stageIndex) {
  // His boots get quicker as the run crosses into the kitchen.
  return 218 + stageIndex * 26;
}

/**
 * Moves the farmer for one step. `turkey` is the player object, `now` game
 * time in seconds, `stageIndex` 0..2. Returns 'close' when he is within
 * lunging distance, 'near' when he is on screen and gaining, else 'far'.
 */
export function updateFarmer(f, turkey, dt, now, stageIndex, groundY) {
  f.y = groundY - f.height;
  const seesTurkey = !turkey.hidden;
  if (seesTurkey) f.lastSeenX = turkey.x;

  if (f.mood === 'chase') {
    if (!seesTurkey) {
      f.mood = 'search';
      f.moodUntil = now + FARMER.searchSeconds;
    }
  } else if (f.mood === 'search') {
    if (seesTurkey || now >= f.moodUntil) f.mood = 'chase';
  } else if (f.mood === 'sulk') {
    if (now >= f.moodUntil) {
      // He re-enters from behind the camera, closer but not on top of her.
      f.x = Math.max(10, turkey.x - 430);
      f.mood = 'chase';
    }
  }

  let targetX = f.lastSeenX;
  let speed = stageSpeed(stageIndex);
  if (f.mood === 'chase') {
    targetX = turkey.x - 6;
    // Rubber-band mercy: hopelessly behind, he slows to a jog; hopelessly
    // close behind a dashing turkey, he cannot quite sprint either.
    const gap = turkey.x - f.x;
    if (gap > 700) { f.mood = 'sulk'; f.moodUntil = now + 1.2; }
    if (gap > 420) speed *= 0.82;
  } else if (f.mood === 'search') {
    speed *= 0.55;
    // At the last-seen spot he turns in place, fork up, looking.
    if (Math.abs(f.x - f.lastSeenX) < 14) {
      f.facing = Math.sin(now * 2.4) > 0 ? 1 : -1;
      f.runPhase += dt * 2;
      return proximity(f, turkey);
    }
  } else {
    speed = 0; // sulking off-screen, catching his breath
  }

  const dir = Math.sign(targetX - f.x);
  if (dir !== 0) {
    f.facing = dir;
    f.x += dir * Math.min(Math.abs(targetX - f.x), speed * dt);
    f.runPhase += speed * dt * 0.05;
  }
  return proximity(f, turkey);
}

function proximity(f, turkey) {
  const gap = Math.abs(turkey.x - f.x);
  if (gap <= FARMER.catchDistance) return 'close';
  if (gap <= 460) return 'near';
  return 'far';
}
