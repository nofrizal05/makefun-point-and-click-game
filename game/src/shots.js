// The screenshot scenes behind ?shot=start|play|end. Each one drives the real
// click handlers from a fresh world, so every frame is what a short game really
// looks like and the same seed always gives the same frame.
import { HOTSPOTS } from './config.js';
import { clickAt, SCREEN_TITLE, SCREEN_PLAY, SCREEN_WIN } from './world.js';

function centre(id) {
  const h = HOTSPOTS[id];
  return { x: h.x + h.w / 2, y: h.y + h.h / 2 };
}

function clickHotspot(state, id) {
  const p = centre(id);
  clickAt(state, p.x, p.y);
}

/**
 * Set `state` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw.
 */
export function stageShot(name, state) {
  if (name === 'play') {
    clickAt(state, 640, 360); // leave the title screen
    clickHotspot(state, 'key'); // pick up the brass key
    clickHotspot(state, 'drawer'); // unlock the drawer, take the gear
    clickHotspot(state, 'oilcan'); // pick up the oil can
    state.hover = 'clock';
    return SCREEN_PLAY;
  }
  if (name === 'end') {
    clickAt(state, 640, 360);
    clickHotspot(state, 'key');
    clickHotspot(state, 'drawer');
    clickHotspot(state, 'oilcan');
    clickHotspot(state, 'clock'); // install the gear
    clickHotspot(state, 'clock'); // oil the works
    clickHotspot(state, 'clock'); // wind it — win
    state.hover = null;
    return SCREEN_WIN;
  }
  state.hover = null;
  return SCREEN_TITLE;
}
