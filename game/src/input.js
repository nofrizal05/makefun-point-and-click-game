// Mouse input on the canvas, mapped from page pixels to the 1280x720 logical field.
import { FIELD } from './config.js';
import { hotspotAt } from './world.js';

export function createInput(canvas, state, onClick) {
  let hover = null;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toLogical(event);
    hover = hotspotAt(state, p.x, p.y);
    state.hover = hover;
    canvas.style.cursor = hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const p = toLogical(event);
    onClick(p.x, p.y);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') state.selected = null;
  });

  return { hover: () => hover };
}
