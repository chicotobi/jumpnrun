import { BOSS_STAGE, LAST_STAGE, HUD_DARK, HUD_LIGHT, VIEW_WIDTH, getScreen } from './constants.js';
import { drawPixelText, measurePixelText } from './pixelfont.js';
const COLORS = {
  green: { body:'#4fb848', light:'#8ee07a', shade:'#2f8a3a' },
  blue: { body:'#4a7fe0', light:'#7fb0ff', shade:'#2f52a8' },
  red: { body:'#e04a3c', light:'#ff8a76', shade:'#a82c22' },
};
const centerBtn = (label, action, y, color = 'green') => {
  const width = Math.max(76, measurePixelText(label, 2) + 24);
  return { label, action, color, x: (VIEW_WIDTH - width) >> 1, y, width, height: 26 };
};
export function getCanvasButtons(state) {
  const scr = getScreen(state);
  if (scr === 'debug') {
    const btns = [];
    for (let i = 0; i < LAST_STAGE; i++) {
      const st = i + 1, col = st === BOSS_STAGE ? 'red' : st > BOSS_STAGE ? 'blue' : 'green';
      btns.push({ label: String(st), action: 'stage:' + st, color: col, x: 18 + (i % 4) * 72, y: 34 + Math.floor(i / 4) * 32, width: 64, height: 24 });
    }
    btns.push(centerBtn('BACK', 'debugClose', 140, 'red'));
    if (scr === 'start') btns.push({ label: 'DEBUG', action: 'debug', color: 'blue', x: 162, y: state.runStarted ? 126 : 86, width: 146, height: 26 }); return btns;
  }
  if (scr === 'gameover') return [centerBtn('PLAY AGAIN', 'retry', 102), centerBtn('RESTART', 'restart', 136, 'red')];
  if (scr === 'victory') return [centerBtn('PLAY AGAIN', 'restart', 112)];
  if (scr === 'start' || scr === 'pause') {
    const main = scr === 'pause' ? 'RESUME' : (state.nextStageReady ? 'NEXT STAGE' : 'PLAY');
    const btns = [{ label: main, action: 'resume', color: 'green', x: 162, y: 46, width: 146, height: 26 }];
    if (state.runStarted) btns.push({ label: 'RESTART', action: 'restart', color: 'red', x: 162, y: 86, width: 146, height: 26 });
    if (scr === 'start') btns.push({ label: 'DEBUG', action: 'debug', color: 'blue', x: 162, y: state.runStarted ? 126 : 86, width: 146, height: 26 }); return btns;
  }
  return [{ label: 'P', icon: 'pause', action: 'pause', color: 'blue', x: 294, y: 1, width: 24, height: 18, hit: { x: 282, y: 0, width: 38, height: 28 } }];
}
export function isPointInButton(b, x, y) {
  const r = b.hit ?? b;
  return x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height;
}
function rrect(ctx, x, y, w, h) {
  ctx.fillRect(x + 2, y, w - 4, h); ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.fillRect(x, y + 2, w, h - 4);
}
export function drawCanvasButton(ctx, b) {
  const { x, y, width: w, height: h } = b, c = COLORS[b.color] ?? COLORS.green;
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; rrect(ctx, x + 1, y + 3, w, h);
  ctx.fillStyle = HUD_DARK; rrect(ctx, x, y, w, h);
  ctx.fillStyle = c.body; rrect(ctx, x + 2, y + 2, w - 4, h - 4);
  ctx.fillStyle = c.shade; ctx.fillRect(x + 2, y + h - 5, w - 4, 3);
  ctx.fillStyle = c.light; ctx.fillRect(x + 3, y + 2, w - 6, 2);
  const cy = y + ((h - 3) >> 1);
  if (b.icon === 'pause') {
    ctx.fillStyle = HUD_LIGHT; ctx.fillRect(x + 9, cy - 3, 2, 7); ctx.fillRect(x + 13, cy - 3, 2, 7);
    return;
  }
  drawPixelText(ctx, b.label, x + w / 2, cy - 4, { color: HUD_LIGHT, align: 'center', scale: 2, shadow: HUD_DARK });
}
export const TOUCH_CONTROLS = [
  { id: 'jump', cx: 294, cy: 148, r: 17, hitR: 22, icon: 'up' },
  { id: 'fire', cx: 252, cy: 152, r: 17, hitR: 22, icon: 'star' },
  { id: 'hook', cx: 294, cy: 108, r: 17, hitR: 22, icon: 'hook' },
];
const STAR = ['000010000','000111000','111111111','011111110','001111100','011101110','110000011'];
const HOOK = ['0011100','0100010','0000100','0001000','0010000','0100000','1100000'];
export function getTouchControlAt(x, y) {
  let best = null, dist = Infinity;
  for (const c of TOUCH_CONTROLS) {
    const d = Math.hypot(x - c.cx, y - c.cy);
    if (d <= c.hitR && d < dist) { best = c.id; dist = d; }
  }
  return best;
}
function circle(ctx, cx, cy, r) {
  for (let dy = -r; dy <= r; dy++) { const dx = Math.sqrt(r * r - dy * dy) | 0; ctx.fillRect(cx - dx, cy + dy, dx * 2 + 1, 1); }
}
const DPAD = { cx: 34, cy: 146, outer: 30, hitRadius: 34, deadzone: 3, maxRadius: 24, knobTravel: 17 };
const DPAD_ARROWS = [
  { d: 'up', x: 34, y: 124, on: v => v.y < -0.35 }, { d: 'down', x: 34, y: 168, on: v => v.y > 0.35 },
  { d: 'left', x: 12, y: 146, on: v => v.x < -0.35 }, { d: 'right', x: 56, y: 146, on: v => v.x > 0.35 },
];
export const isPointInDpad = (x, y) => Math.hypot(x - DPAD.cx, y - DPAD.cy) <= DPAD.hitRadius;
export function getDpadVector(x, y) {
  const dx = x - DPAD.cx, dy = y - DPAD.cy, d = Math.hypot(dx, dy);
  if (d <= DPAD.deadzone) return { x: 0, y: 0 };
  const m = Math.min(1, (d - DPAD.deadzone) / (DPAD.maxRadius - DPAD.deadzone));
  return { x: dx / d * m, y: dy / d * m };
}
function drawArrow(ctx, d, cx, cy) {
  for (let i = 0; i < 4; i++) {
    const s = 7 - i * 2, o = d === 'up' || d === 'left' ? 1 - i : i - 2;
    if (d === 'up' || d === 'down') ctx.fillRect(cx - ((s - 1) >> 1), cy + o, s, 1);
    else ctx.fillRect(cx + o, cy - ((s - 1) >> 1), 1, s);
  }
}
let ctrlLayer = null, dpadLayer = null;
function drawIcon(ctx, icon, cx, cy) {
  if (icon === 'star' || icon === 'hook') {
    const g = icon === 'star' ? STAR : HOOK, ox = icon === 'star' ? 4 : 3;
    g.forEach((r, ry) => { for (let rx = 0; rx < r.length; rx++) if (r[rx] === '1') ctx.fillRect(cx - ox + rx, cy - 3 + ry, 1, 1); });
    return;
  }
  for (let i = 0; i < 5; i++) ctx.fillRect(cx - ((9 - i * 2) >> 1), cy + 1 - i, 9 - i * 2, 1);
  ctx.fillRect(cx - 1, cy + 2, 3, 4);
}
export function drawTouchControls(out, active) {
  const { cx, cy, outer, knobTravel } = DPAD, ox = cx - outer, oy = cy - outer, sz = outer * 2 + 4;
  if (!dpadLayer) { dpadLayer = document.createElement('canvas'); dpadLayer.width = dpadLayer.height = sz; }
  const dc = dpadLayer.getContext('2d'); dc.clearRect(0, 0, sz, sz); dc.save(); dc.translate(-ox, -oy);
  const vx = active?.stick?.x ?? 0, vy = active?.stick?.y ?? 0, on = vx !== 0 || vy !== 0;
  const c = (x, y, r, f) => { dc.fillStyle = f; circle(dc, x, y, r); };
  c(cx + 2, cy + 2, outer, 'rgba(0,0,0,0.5)'); c(cx, cy, outer, HUD_DARK);
  c(cx, cy, outer - 1, 'rgba(255,244,214,0.45)'); c(cx, cy, outer - 2, 'rgba(28,28,28,0.9)');
  c(cx, cy, knobTravel, 'rgba(0,0,0,0.35)');
  for (const a of DPAD_ARROWS) { dc.fillStyle = HUD_DARK; drawArrow(dc, a.d, a.x + 1, a.y + 1); dc.fillStyle = a.on({ x: vx, y: vy }) ? '#ffe45c' : HUD_LIGHT; drawArrow(dc, a.d, a.x, a.y); }
  const kx = cx + Math.round(vx * knobTravel), ky = cy + Math.round(vy * knobTravel);
  c(kx + 1, ky + 2, 8, 'rgba(0,0,0,0.55)'); c(kx, ky, 8, HUD_DARK); c(kx, ky, 7, on ? '#525252' : '#383838');
  dc.fillStyle = on ? '#ffe45c' : HUD_LIGHT; dc.fillRect(kx - 2, ky - 5, 5, 1); dc.fillRect(kx - 5, ky - 2, 1, 5);
  dc.fillStyle = on ? '#ffe45c' : '#8a8a8a'; dc.fillRect(kx - 1, ky - 1, 3, 3); dc.restore();
  out.save(); out.globalAlpha = 0.5; out.drawImage(dpadLayer, ox, oy); out.restore();
  if (!ctrlLayer) { ctrlLayer = document.createElement('canvas'); ctrlLayer.width = VIEW_WIDTH; ctrlLayer.height = 92; }
  const ctx = ctrlLayer.getContext('2d'), by = 88; ctx.clearRect(0, 0, VIEW_WIDTH, 92);
  for (const b of TOUCH_CONTROLS) {
    const act = Boolean(active?.[b.id]), y = b.cy - by;
    ctx.fillStyle = HUD_DARK; circle(ctx, b.cx, y, b.r);
    ctx.fillStyle = act ? '#ffe45c' : 'rgba(255,244,214,0.55)'; circle(ctx, b.cx, y, b.r - 1);
    ctx.fillStyle = act ? '#3a3a3a' : '#1c1c1c'; circle(ctx, b.cx, y, b.r - 2);
    ctx.fillStyle = HUD_DARK; drawIcon(ctx, b.icon, b.cx + 1, y + 1);
    ctx.fillStyle = act ? '#ffe45c' : (b.icon === 'star' ? '#ffb34e' : b.icon === 'hook' ? '#65dcff' : HUD_LIGHT);
    drawIcon(ctx, b.icon, b.cx, y);
  }
  out.save(); out.globalAlpha = 0.52; out.drawImage(ctrlLayer, 0, by); out.restore();
}
