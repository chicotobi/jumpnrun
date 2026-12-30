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
  { id: 'left', cx: 26, cy: 152, r: 17, hitR: 22, icon: 'left' },
  { id: 'right', cx: 68, cy: 152, r: 17, hitR: 22, icon: 'right' },
  { id: 'jump', cx: 294, cy: 148, r: 17, hitR: 22, icon: 'up' },
  { id: 'fire', cx: 252, cy: 152, r: 17, hitR: 22, icon: 'star' },
];
const STAR = ['000010000','000111000','111111111','011111110','001111100','011101110','110000011'];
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
let ctrlLayer = null;
function drawIcon(ctx, icon, cx, cy) {
  if (icon === 'star') {
    STAR.forEach((row, ry) => { for (let rx = 0; rx < 9; rx++) if (row[rx] === '1') ctx.fillRect(cx - 4 + rx, cy - 3 + ry, 1, 1); });
    return;
  }
  for (let i = 0; i < 5; i++) {
    const s = 9 - i * 2, o = icon === 'up' || icon === 'left' ? 1 - i : i - 2;
    if (icon === 'up') ctx.fillRect(cx - (s >> 1), cy + o, s, 1);
    else ctx.fillRect(cx + o, cy - (s >> 1), 1, s);
  }
  if (icon === 'up') ctx.fillRect(cx - 1, cy + 2, 3, 4);
  else ctx.fillRect(cx + (icon === 'left' ? 2 : -5), cy - 1, 4, 3);
}
export function drawTouchControls(out, active) {
  if (!ctrlLayer) { ctrlLayer = document.createElement('canvas'); ctrlLayer.width = VIEW_WIDTH; ctrlLayer.height = 56; }
  const ctx = ctrlLayer.getContext('2d'), oy = 124;
  ctx.clearRect(0, 0, VIEW_WIDTH, 56);
  for (const b of TOUCH_CONTROLS) {
    const on = Boolean(active?.[b.id]), y = b.cy - oy;
    ctx.fillStyle = HUD_DARK; circle(ctx, b.cx, y, b.r);
    ctx.fillStyle = on ? '#ffe45c' : 'rgba(255,244,214,0.55)'; circle(ctx, b.cx, y, b.r - 1);
    ctx.fillStyle = on ? '#3a3a3a' : '#1c1c1c'; circle(ctx, b.cx, y, b.r - 2);
    ctx.fillStyle = HUD_DARK; drawIcon(ctx, b.icon, b.cx + 1, y + 1);
    ctx.fillStyle = on ? '#ffe45c' : (b.icon === 'star' ? '#ffb34e' : HUD_LIGHT);
    drawIcon(ctx, b.icon, b.cx, y);
  }
  out.save(); out.globalAlpha = 0.52; out.drawImage(ctrlLayer, 0, oy); out.restore();
}
