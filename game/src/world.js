// The game state and every rule: what a click does, what the puzzle needs, and
// which line Mira says. Pure logic over plain data, so the screenshot stager can
// drive it with the same clicks a player makes.
import { HOTSPOTS, INVENTORY as INV } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export const ITEM_KEY = 'key';
export const ITEM_GEAR = 'gear';
export const ITEM_OIL = 'oil';

export const ITEMS = {
  [ITEM_KEY]: { name: 'Brass key', blurb: 'A small brass key, warm from the bench lamp.' },
  [ITEM_GEAR]: { name: 'Brass gear', blurb: 'A toothed brass gear, exactly clock-sized.' },
  [ITEM_OIL]: { name: 'Oil can', blurb: 'Clock oil. One careful drop goes a long way.' },
};

const INTRO =
  'Mira: The festival starts at midnight, and the Great Clock has stopped! I must wind it before the town lights go out.';

export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    inventory: [],
    selected: null,
    flags: { drawerOpen: false, gearInstalled: false, oiled: false, wound: false, keyTaken: false, oilTaken: false, catPetted: false },
    dialogue: INTRO,
    objective: 'Wind the Great Clock before midnight!',
    time: 0,
    stars: [],
    hover: null,
  };
  for (let i = 0; i < 26; i += 1) {
    state.stars.push({ x: 1024 + random() * 182, y: 66 + random() * 162, r: 0.8 + random() * 1.6, tw: random() * Math.PI * 2 });
  }
  return state;
}

export function resetWorld(state, random) {
  const fresh = createWorld(random);
  Object.assign(state, fresh);
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

function addItem(state, item) {
  if (!hasItem(state, item)) state.inventory.push(item);
}

function removeItem(state, item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.selected === item) state.selected = null;
}

/** Which hotspot, if any, holds a logical point (topmost first). */
export function hotspotAt(state, x, y) {
  const order = ['mira', 'cat', 'key', 'oilcan', 'drawer', 'clock', 'bench', 'shelf', 'window'];
  for (const id of order) {
    const h = HOTSPOTS[id];
    if (!h) continue;
    if (id === 'key' && state.flags.keyTaken) continue;
    if (id === 'oilcan' && state.flags.oilTaken) continue;
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return id;
  }
  return null;
}

/**
 * Handle a click at logical coordinates. Returns true when the click did something.
 * The same function drives real play and the staged screenshots.
 */
export function clickAt(state, x, y) {
  if (state.screen === SCREEN_TITLE) {
    state.screen = SCREEN_PLAY;
    state.dialogue = INTRO;
    return true;
  }
  if (state.screen === SCREEN_WIN) {
    resetWorld(state, Math.random);
    return true;
  }

  // Inventory strip: pick up / put down an item to use it on something.
  const inv = inventorySlotAt(state, x, y);
  if (inv) {
    state.selected = state.selected === inv ? null : inv;
    state.dialogue = state.selected
      ? `Mira: ${ITEMS[inv].name} — ${ITEMS[inv].blurb} (Click something to use it.)`
      : 'Mira: Right. What does this old workshop hide?';
    return true;
  }

  const id = hotspotAt(state, x, y);
  if (!id) {
    state.selected = null;
    return false;
  }
  const used = state.selected;
  state.selected = null;
  return interact(state, id, used);
}

function inventorySlotAt(state, x, y) {
  if (y < INV.y || y > INV.y + INV.h) return null;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = INV.x + 14 + i * (INV.slot + INV.gap);
    if (x >= sx && x <= sx + INV.slot) return state.inventory[i];
  }
  return null;
}

function interact(state, id, used) {
  const f = state.flags;
  switch (id) {
    case 'key': {
      if (f.keyTaken) return false;
      f.keyTaken = true;
      addItem(state, ITEM_KEY);
      state.dialogue = 'Mira: A brass key! It was hiding under the gear sketches. What does it open?';
      return true;
    }
    case 'oilcan': {
      if (f.oilTaken) return false;
      f.oilTaken = true;
      addItem(state, ITEM_OIL);
      state.dialogue = 'Mira: Clock oil — and the can is still full. The old gears will drink this up.';
      return true;
    }
    case 'drawer': {
      if (f.drawerOpen) {
        state.dialogue = 'Mira: The drawer is open. The gear is already in my pocket — the clock is waiting!';
        return true;
      }
      if (used === ITEM_KEY || hasItem(state, ITEM_KEY)) {
        removeItem(state, ITEM_KEY);
        f.drawerOpen = true;
        addItem(state, ITEM_GEAR);
        state.dialogue = 'Mira: The key turns! Inside — a brass gear, polished and perfect. This belongs in the clock.';
        return true;
      }
      state.dialogue = 'Mira: Locked tight. The keyhole is shaped like a little star… where would a key hide?';
      return true;
    }
    case 'clock': {
      if (!f.gearInstalled) {
        if (used === ITEM_GEAR || hasItem(state, ITEM_GEAR)) {
          removeItem(state, ITEM_GEAR);
          f.gearInstalled = true;
          state.dialogue = 'Mira: The gear slots in with a satisfying click. The hands tremble… but the works are dry.';
          return true;
        }
        state.dialogue = 'Mira: The clock is missing a gear — its hands hang limp at eleven fifty-nine.';
        return true;
      }
      if (!f.oiled) {
        if (used === ITEM_OIL || hasItem(state, ITEM_OIL)) {
          removeItem(state, ITEM_OIL);
          f.oiled = true;
          state.dialogue = 'Mira: One drop on each pivot… listen! The gears are humming again. Now — wind it!';
          return true;
        }
        state.dialogue = 'Mira: The gears grind dryly. This old clock needs oil before it will turn.';
        return true;
      }
      f.wound = true;
      state.screen = SCREEN_WIN;
      state.objective = 'The Great Clock strikes midnight — the festival lights are on!';
      state.dialogue = 'Mira: It lives! Midnight strikes, the town lights bloom, and the festival begins!';
      return true;
    }
    case 'cat': {
      f.catPetted = true;
      state.dialogue = f.drawerOpen
        ? 'Momo purrs and kneads the rug. Even the cat knows: wind the clock, Mira!'
        : 'Momo purrs. "You smell of brass and lamp oil," she seems to say. "Check the bench, human."';
      return true;
    }
    case 'window': {
      state.dialogue = state.screen === SCREEN_WIN
        ? 'Mira: Look — every window in the valley is lit. We did it, Momo!'
        : 'Mira: The valley is dark tonight. Every window waits for the clock to strike twelve.';
      return true;
    }
    case 'bench': {
      state.dialogue = f.keyTaken
        ? 'Mira: My bench: sketches, springs, and a half-finished cuckoo bird. The key is gone — the drawer is next.'
        : 'Mira: My bench is a mess of sketches and springs. Something brass glints near the lamp…';
      return true;
    }
    case 'shelf': {
      state.dialogue = f.oilTaken
        ? 'Mira: Jars of screws and springs. The oil can is already in my bag.'
        : 'Mira: Spare hands, springs, and — ah — my oil can, up on the shelf where I left it.';
      return true;
    }
    case 'mira': {
      state.dialogue = f.gearInstalled && f.oiled
        ? 'Mira: Gear in, oil in. One good wind and the town gets its midnight back!'
        : 'Mira: Deep breath. Key, gear, oil, wind — in that order. I can do this.';
      return true;
    }
    default:
      return false;
  }
}

/** Advance ambient animation time (seconds). */
export function stepWorld(state, dt) {
  state.time += dt;
}
