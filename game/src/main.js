// Boot and the one loop: the world advances in real time (pendulum, stars, candle,
// cat's tail), the renderer paints what is there, and clicks drive the puzzle.
//
// ?seed=N fixes the star field. ?shot=start|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { createRandom } from './random.js';
import { createWorld, clickAt, stepWorld, SCREEN_TITLE, SCREEN_PLAY, SCREEN_WIN } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const screen = stageShot(name, state);
  state.time = 6; // let the pendulum, stars and candle settle into a lively frame
  let painted = 0;
  function paint() {
    renderer.draw(state, screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(canvas, state, (x, y) => {
    const before = state.screen;
    clickAt(state, x, y);
    if (state.screen !== before) {
      announce(state.screen === SCREEN_WIN ? 'You win! The Great Clock strikes midnight.' : 'Playing. Wind the Great Clock before midnight!');
    } else {
      announce(state.dialogue);
    }
  });

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    stepWorld(state, dt);
    renderer.draw(state, state.screen);
  }

  announce('Mira and the Midnight Clock. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
