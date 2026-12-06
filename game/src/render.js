// Paints the whole game on one canvas: a warm attic workshop at night, drawn
// entirely in code — wall, floor and rug, round window over a sleeping town,
// the Great Clock with its swinging pendulum, the workbench and its drawer,
// Mira the apprentice, Momo the cat, the inventory strip and the dialogue box.
import { FIELD, PALETTE as P, FONT, UI_FONT, HOTSPOTS, INVENTORY, DIALOGUE } from './config.js';
import { SCREEN_TITLE, SCREEN_WIN, ITEMS } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || FIELD.width;
    const h = canvas.clientHeight || FIELD.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  }

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function text(str, x, y, size, font, color, align = 'left') {
    ctx.font = `${size}px ${font}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function wrapText(str, x, y, maxW, size, font, color, lineH) {
    ctx.font = `${size}px ${font}`;
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const words = str.split(' ');
    let line = '';
    let cy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, cy);
        line = word;
        cy += lineH;
      } else line = test;
    }
    ctx.fillText(line, x, cy);
  }

  function drawRoom(state) {
    // Wall with soft lamplight, wainscot, floorboards, rug.
    const wall = ctx.createLinearGradient(0, 0, 0, 560);
    wall.addColorStop(0, '#8a5f36');
    wall.addColorStop(1, P.wallDark);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, FIELD.width, 560);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let y = 60; y < 540; y += 86) ctx.fillRect(0, y, FIELD.width, 3);
    ctx.fillStyle = P.wood;
    ctx.fillRect(0, 540, FIELD.width, 20);
    const floor = ctx.createLinearGradient(0, 560, 0, 720);
    floor.addColorStop(0, P.floorLight);
    floor.addColorStop(1, P.floor);
    ctx.fillStyle = floor;
    ctx.fillRect(0, 560, FIELD.width, 160);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = 40; x < FIELD.width; x += 118) ctx.fillRect(x, 560, 3, 160);
    // Rug under the cat.
    ctx.fillStyle = P.rug;
    rr(330, 580, 300, 96, 48);
    ctx.fill();
    ctx.strokeStyle = P.rugTrim;
    ctx.lineWidth = 4;
    rr(346, 592, 268, 72, 36);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(217,164,65,0.5)';
    ctx.lineWidth = 2;
    rr(362, 604, 236, 48, 24);
    ctx.stroke();
  }

  function drawWindow(state) {
    const cx = 1115, cy = 147, r = 92;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    const sky = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    sky.addColorStop(0, '#1b2a52');
    sky.addColorStop(1, P.night);
    ctx.fillStyle = sky;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    // Stars twinkle with time.
    for (const s of state.stars) {
      const a = 0.45 + 0.55 * Math.abs(Math.sin(state.time * 1.4 + s.tw));
      ctx.fillStyle = `rgba(255,233,168,${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Moon.
    ctx.fillStyle = P.moon;
    ctx.beginPath();
    ctx.arc(1075, 100, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(16,26,51,0.35)';
    ctx.beginPath();
    ctx.arc(1068, 94, 5, 0, Math.PI * 2);
    ctx.arc(1082, 106, 4, 0, Math.PI * 2);
    ctx.fill();
    // Town silhouette; windows light up when the clock is wound.
    ctx.fillStyle = '#0a1122';
    const roofs = [[1030, 218, 46, 26], [1078, 226, 52, 18], [1132, 214, 48, 30], [1182, 228, 40, 16]];
    for (const [x, y, w, h] of roofs) {
      ctx.fillRect(x, y, w, 240 - y);
      ctx.beginPath();
      ctx.moveTo(x - 4, y);
      ctx.lineTo(x + w / 2, y - 14);
      ctx.lineTo(x + w + 4, y);
      ctx.closePath();
      ctx.fill();
    }
    if (state.flags.wound) {
      ctx.fillStyle = '#ffd76a';
      for (const [x, y] of [[1042, 226], [1062, 230], [1090, 232], [1112, 230], [1144, 224], [1166, 226], [1192, 232]]) {
        ctx.fillRect(x, y, 6, 8);
      }
    }
    ctx.restore();
    // Frame and crossbars.
    ctx.strokeStyle = P.wood;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = P.woodLight;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawClock(state) {
    const { x, y, w, h } = HOTSPOTS.clock;
    const t = state.time;
    // Case.
    const wood = ctx.createLinearGradient(x, y, x + w, y);
    wood.addColorStop(0, P.woodLight);
    wood.addColorStop(0.5, P.wood);
    wood.addColorStop(1, '#4a2c14');
    ctx.fillStyle = wood;
    rr(x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = P.brassDark;
    ctx.lineWidth = 3;
    rr(x + 6, y + 6, w - 12, h - 12, 10);
    ctx.stroke();
    // Hood + face.
    ctx.fillStyle = '#3a2110';
    rr(x + 18, y + 16, w - 36, 128, 10);
    ctx.fill();
    ctx.fillStyle = P.clockFace;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 80, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 80, 52, 0, Math.PI * 2);
    ctx.stroke();
    // Numerals and hands: stopped at 11:59 until wound, then midnight strikes.
    const cx = x + w / 2, cy = y + 80;
    ctx.fillStyle = P.ink;
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const n = i === 0 ? 12 : i;
      text(String(n), cx + Math.cos(a) * 40, cy + Math.sin(a) * 40, 13, FONT, P.ink, 'center');
    }
    const minute = state.flags.wound ? (t * 0.15) % (Math.PI * 2) : -0.105;
    const hour = state.flags.wound ? -Math.PI / 2 + (t * 0.012) % (Math.PI * 2) : -0.55;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(hour) * 28, cy + Math.sin(hour) * 28);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(minute) * 44, cy + Math.sin(minute) * 44);
    ctx.stroke();
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
    // Glass waist with pendulum (swings once wound; hangs still before).
    ctx.fillStyle = 'rgba(20,12,6,0.55)';
    rr(x + 18, y + 160, w - 36, h - 200, 8);
    ctx.fill();
    const swing = state.flags.wound ? Math.sin(t * 2.2) * 0.35 : Math.sin(t * 0.4) * 0.02;
    const px = cx, py = y + 190;
    const bobX = px + Math.sin(swing) * 62;
    const bobY = py + Math.cos(swing) * 190;
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(bobX, bobY);
    ctx.stroke();
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.arc(bobX, bobY, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.brassDark;
    ctx.beginPath();
    ctx.arc(bobX, bobY, 24, 0, Math.PI * 2);
    ctx.stroke();
    // Missing gear: an empty brass ring glints where the gear belongs.
    if (!state.flags.gearInstalled) {
      ctx.strokeStyle = 'rgba(217,164,65,0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(cx, y + 300, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Plaque.
    ctx.fillStyle = P.brass;
    rr(x + 52, y + h - 46, w - 104, 26, 6);
    ctx.fill();
    text('GREAT CLOCK', cx, y + h - 32, 12, UI_FONT, '#3a2110', 'center');
  }

  function drawShelf(state) {
    const { x, y, w } = HOTSPOTS.shelf;
    ctx.fillStyle = P.wood;
    ctx.fillRect(x - 8, y + 78, w + 16, 12);
    // Jars and spare hands.
    ctx.fillStyle = '#7fa8a0';
    rr(x + 10, y + 34, 34, 44, 6);
    ctx.fill();
    ctx.fillStyle = '#a87fa0';
    rr(x + 52, y + 40, 30, 38, 6);
    ctx.fill();
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.arc(x + 108, y + 62, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = P.brassDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 108, y + 62, 12, 0, Math.PI * 2);
    ctx.stroke();
    if (!state.flags.oilTaken) drawOilCan(1062, 268);
    // Candle with a flickering flame.
    const fl = 1 + Math.sin(state.time * 9) * 0.12 + Math.sin(state.time * 23) * 0.06;
    ctx.fillStyle = '#f5eeda';
    ctx.fillRect(x + 196, y + 44, 12, 34);
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath();
    ctx.ellipse(x + 202, y + 36, 5 * fl, 9 * fl, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.ellipse(x + 202, y + 38, 2.5 * fl, 5 * fl, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawOilCan(x, y) {
    ctx.fillStyle = P.brass;
    rr(x, y + 18, 46, 34, 6);
    ctx.fill();
    ctx.fillStyle = P.brassDark;
    ctx.fillRect(x + 18, y + 6, 12, 14);
    ctx.beginPath();
    ctx.moveTo(x + 44, y + 22);
    ctx.lineTo(x + 72, y + 6);
    ctx.lineTo(x + 74, y + 14);
    ctx.lineTo(x + 46, y + 30);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = P.brassDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 6, y + 34, 10, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
  }

  function drawBench(state) {
    const { x, y, w, h } = HOTSPOTS.bench;
    // Bench top and legs.
    ctx.fillStyle = P.woodLight;
    rr(x - 14, y, w + 28, 22, 8);
    ctx.fill();
    ctx.fillStyle = P.wood;
    ctx.fillRect(x + 6, y + 22, 18, h - 22);
    ctx.fillRect(x + w - 24, y + 22, 18, h - 22);
    // Sketches and springs scattered on top.
    ctx.save();
    ctx.translate(x + 180, y - 26);
    ctx.rotate(-0.06);
    ctx.fillStyle = '#f5eeda';
    ctx.fillRect(0, 0, 120, 30);
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(60, 15, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(60, 15, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = '#c9b48f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 330, y - 8, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 330, y - 8, 6, 0, Math.PI * 2);
    ctx.stroke();
    // Brass key on the bench, glinting.
    if (!state.flags.keyTaken) {
      const glint = 0.6 + 0.4 * Math.sin(state.time * 3);
      ctx.save();
      ctx.translate(660, 419);
      ctx.rotate(-0.3);
      ctx.fillStyle = P.brass;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(6, -3, 30, 6);
      ctx.fillRect(28, -3, 5, 12);
      ctx.fillRect(36, -3, 5, 9);
      ctx.fillStyle = `rgba(255,255,255,${glint.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(-3, -3, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Drawer front.
    const d = HOTSPOTS.drawer;
    ctx.fillStyle = state.flags.drawerOpen ? '#3a2110' : P.wood;
    rr(d.x, d.y, d.w, d.h, 6);
    ctx.fill();
    ctx.strokeStyle = P.brassDark;
    ctx.lineWidth = 2;
    rr(d.x + 5, d.y + 5, d.w - 10, d.h - 10, 4);
    ctx.stroke();
    if (state.flags.drawerOpen) {
      ctx.fillStyle = '#241408';
      ctx.fillRect(d.x + 8, d.y + 8, d.w - 16, d.h - 16);
    } else {
      // Star-shaped keyhole and brass knob.
      ctx.fillStyle = P.brass;
      ctx.beginPath();
      ctx.arc(d.x + d.w / 2, d.y + d.h / 2, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241408';
      ctx.beginPath();
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        ctx[i === 0 ? 'moveTo' : 'lineTo'](d.x + d.w / 2 + Math.cos(a) * 5, d.y + d.h / 2 + Math.sin(a) * 5);
        const a2 = a + Math.PI / 5;
        ctx.lineTo(d.x + d.w / 2 + Math.cos(a2) * 2, d.y + d.h / 2 + Math.sin(a2) * 2);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawMira(state) {
    const { x, y } = HOTSPOTS.mira;
    const bob = Math.sin(state.time * 1.8) * 1.5;
    ctx.save();
    ctx.translate(x + 55, y + 330 + bob);
    // Dress.
    ctx.fillStyle = P.miraDress;
    ctx.beginPath();
    ctx.moveTo(-34, -160);
    ctx.quadraticCurveTo(-40, -60, -52, 0);
    ctx.lineTo(52, 0);
    ctx.quadraticCurveTo(40, -60, 34, -160);
    ctx.closePath();
    ctx.fill();
    // Apron.
    ctx.fillStyle = '#f5eeda';
    ctx.beginPath();
    ctx.moveTo(-22, -150);
    ctx.lineTo(22, -150);
    ctx.lineTo(30, -20);
    ctx.lineTo(-30, -20);
    ctx.closePath();
    ctx.fill();
    // Arms.
    ctx.strokeStyle = P.miraSkin;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28, -150);
    ctx.quadraticCurveTo(-52, -110, -38, -78);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(28, -150);
    ctx.quadraticCurveTo(52, -110, 40, -82);
    ctx.stroke();
    // Head.
    ctx.fillStyle = P.miraSkin;
    ctx.beginPath();
    ctx.arc(0, -196, 26, 0, Math.PI * 2);
    ctx.fill();
    // Hair: bun and braid.
    ctx.fillStyle = P.miraHair;
    ctx.beginPath();
    ctx.arc(0, -200, 27, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -226, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-26, -182, 7, 22, 0.25, 0, Math.PI * 2);
    ctx.fill();
    // Eyes and smile.
    ctx.fillStyle = P.ink;
    ctx.beginPath();
    ctx.arc(-9, -196, 2.6, 0, Math.PI * 2);
    ctx.arc(9, -196, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -188, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    // Brass pocket watch on her belt.
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.arc(18, -96, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCat(state) {
    const { x, y } = HOTSPOTS.cat;
    const tail = Math.sin(state.time * 1.2) * 6;
    ctx.save();
    ctx.translate(x + 85, y + 58);
    // Tail.
    ctx.strokeStyle = P.cat;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(62, -8);
    ctx.quadraticCurveTo(86, -26 + tail, 78, -48 + tail);
    ctx.stroke();
    // Body curled.
    ctx.fillStyle = P.cat;
    ctx.beginPath();
    ctx.ellipse(0, -6, 62, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    // Stripes.
    ctx.strokeStyle = '#8a4d12';
    ctx.lineWidth = 4;
    for (const sx of [-38, -18, 2, 22]) {
      ctx.beginPath();
      ctx.moveTo(sx, -28);
      ctx.quadraticCurveTo(sx + 4, -12, sx, 4);
      ctx.stroke();
    }
    // Head resting on paws.
    ctx.beginPath();
    ctx.arc(-58, -10, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-74, -26);
    ctx.lineTo(-70, -40);
    ctx.lineTo(-60, -28);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-46, -28);
    ctx.lineTo(-42, -42);
    ctx.lineTo(-34, -28);
    ctx.closePath();
    ctx.fill();
    // Closed sleepy eye.
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-58, -12, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  function drawHover(state) {
    if (!state.hover || state.screen !== 'play') return;
    const h = HOTSPOTS[state.hover];
    if (!h) return;
    if (state.hover === 'key' && state.flags.keyTaken) return;
    if (state.hover === 'oilcan' && state.flags.oilTaken) return;
    const pulse = 0.5 + 0.3 * Math.sin(state.time * 4);
    ctx.save();
    ctx.strokeStyle = `rgba(255,215,106,${pulse.toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 6]);
    rr(h.x - 6, h.y - 6, h.w + 12, h.h + 12, 12);
    ctx.stroke();
    ctx.restore();
    text(h.label, h.x + h.w / 2, Math.max(18, h.y - 14), 15, UI_FONT, P.glow, 'center');
  }

  function drawItemIcon(item, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    if (item === 'key') {
      ctx.rotate(-0.3);
      ctx.fillStyle = P.brass;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(size * 0.16, -size * 0.07, size * 0.6, size * 0.14);
      ctx.fillRect(size * 0.6, -size * 0.07, size * 0.1, size * 0.28);
      ctx.fillRect(size * 0.72, -size * 0.07, size * 0.1, size * 0.2);
    } else if (item === 'gear') {
      ctx.fillStyle = P.brass;
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        ctx.moveTo(Math.cos(a) * size * 0.34, Math.sin(a) * size * 0.34);
        ctx.lineTo(Math.cos(a) * size * 0.5, Math.sin(a) * size * 0.5);
        ctx.lineTo(Math.cos(a + 0.35) * size * 0.5, Math.sin(a + 0.35) * size * 0.5);
        ctx.lineTo(Math.cos(a + 0.35) * size * 0.34, Math.sin(a + 0.35) * size * 0.34);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = P.brassDark;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.16, 0, Math.PI * 2);
      ctx.fill();
    } else if (item === 'oil') {
      ctx.scale(0.55, 0.55);
      drawOilCan(-size * 0.42, -size * 0.34);
    }
    ctx.restore();
  }

  function drawInventory(state) {
    const inv = INVENTORY;
    ctx.fillStyle = P.panel;
    rr(inv.x, inv.y, inv.w, inv.h, 10);
    ctx.fill();
    ctx.strokeStyle = P.panelEdge;
    ctx.lineWidth = 2;
    rr(inv.x, inv.y, inv.w, inv.h, 10);
    ctx.stroke();
    text('INVENTORY', inv.x + 16, inv.y + inv.h / 2, 14, UI_FONT, P.muted);
    for (let i = 0; i < inv.slots; i += 1) {
      const sx = inv.x + 150 + i * (inv.slot + inv.gap);
      const item = state.inventory[i];
      ctx.fillStyle = state.selected === item ? 'rgba(217,164,65,0.35)' : 'rgba(255,255,255,0.06)';
      rr(sx, inv.y + 8, inv.slot, inv.h - 16, 8);
      ctx.fill();
      ctx.strokeStyle = state.selected === item ? P.glow : 'rgba(201,180,143,0.4)';
      ctx.lineWidth = state.selected === item ? 3 : 1.5;
      rr(sx, inv.y + 8, inv.slot, inv.h - 16, 8);
      ctx.stroke();
      if (item) {
        drawItemIcon(item, sx + inv.slot / 2, inv.y + inv.h / 2, 44);
      }
    }
    const hint = state.inventory.length === 0
      ? 'Click things in the room to pick them up.'
      : state.selected
        ? `${ITEMS[state.selected].name} selected — click something to use it.`
        : 'Click an item to select it, then click something in the room.';
    text(hint, inv.x + 150 + inv.slots * (inv.slot + inv.gap) + 8, inv.y + inv.h / 2, 14, UI_FONT, P.muted);
  }

  function drawDialogue(state) {
    const d = DIALOGUE;
    ctx.fillStyle = 'rgba(43,29,18,0.92)';
    rr(d.x, d.y, d.w, d.h, 10);
    ctx.fill();
    ctx.strokeStyle = P.panelEdge;
    ctx.lineWidth = 2;
    rr(d.x, d.y, d.w, d.h, 10);
    ctx.stroke();
    // Mira's portrait dot.
    ctx.fillStyle = P.miraDress;
    ctx.beginPath();
    ctx.arc(d.x + 34, d.y + d.h / 2, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.miraSkin;
    ctx.beginPath();
    ctx.arc(d.x + 34, d.y + d.h / 2 - 4, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.miraHair;
    ctx.beginPath();
    ctx.arc(d.x + 34, d.y + d.h / 2 - 6, 9.5, Math.PI, 0);
    ctx.fill();
    wrapText(state.dialogue, d.x + 66, d.y + 20, d.w - 90, 17, FONT, P.text, 22);
  }

  function drawObjective(state) {
    ctx.fillStyle = 'rgba(20,12,6,0.55)';
    rr(330, 10, 620, 34, 17);
    ctx.fill();
    text(`★  ${state.objective}`, 640, 28, 16, UI_FONT, '#ffe9a8', 'center');
  }

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(16,10,5,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('MIRA & THE', 640, 190, 34, UI_FONT, P.glow, 'center');
    text('MIDNIGHT CLOCK', 640, 250, 64, FONT, '#fff6dd', 'center');
    text('A point-and-click adventure in one small workshop', 640, 300, 20, FONT, P.muted, 'center');
    text('Find the key. Open the drawer. Wake the Great Clock before midnight.', 640, 332, 18, FONT, P.text, 'center');
    const pulse = 0.65 + 0.35 * Math.sin(state.time * 3);
    ctx.fillStyle = `rgba(217,164,65,${pulse.toFixed(2)})`;
    rr(520, 430, 240, 56, 28);
    ctx.fill();
    text('CLICK TO BEGIN', 640, 459, 20, UI_FONT, '#241408', 'center');
    text('Mouse to play · Click an item, then click where to use it', 640, 520, 15, UI_FONT, P.muted, 'center');
  }

  function drawWin(state) {
    ctx.fillStyle = 'rgba(16,10,5,0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Fireworks over the window.
    for (let i = 0; i < 5; i += 1) {
      const fx = 1040 + ((i * 53) % 180);
      const fy = 90 + ((i * 37) % 110);
      const cols = ['#ffd76a', '#ff8a7a', '#8ad0ff', '#a8e6a1', '#e6a8ff'];
      for (let r = 0; r < 8; r += 1) {
        const a = (r / 8) * Math.PI * 2 + state.time;
        const len = 14 + 8 * Math.sin(state.time * 2 + i);
        ctx.strokeStyle = cols[i];
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx + Math.cos(a) * len, fy + Math.sin(a) * len);
        ctx.stroke();
      }
    }
    text('MIDNIGHT STRIKES TWELVE!', 640, 200, 46, FONT, '#fff6dd', 'center');
    text('The Great Clock lives again — and every window in the valley is lit.', 640, 252, 20, FONT, P.text, 'center');
    text('Mira did it. The festival begins!', 640, 284, 20, FONT, P.glow, 'center');
    const pulse = 0.65 + 0.35 * Math.sin(state.time * 3);
    ctx.fillStyle = `rgba(217,164,65,${pulse.toFixed(2)})`;
    rr(500, 430, 280, 56, 28);
    ctx.fill();
    text('CLICK TO PLAY AGAIN', 640, 459, 19, UI_FONT, '#241408', 'center');
  }

  function draw(state, screen) {
    fit();
    drawRoom(state);
    drawWindow(state);
    drawClock(state);
    drawShelf(state);
    drawBench(state);
    drawCat(state);
    drawMira(state);
    drawHover(state);
    if (screen === SCREEN_TITLE) {
      drawTitle(state);
      return;
    }
    drawObjective(state);
    drawDialogue(state);
    drawInventory(state);
    if (screen === SCREEN_WIN) drawWin(state);
  }

  return { draw, fit };
}
