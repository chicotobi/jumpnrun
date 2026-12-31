import { VIEW_HEIGHT, VIEW_WIDTH, getScreen } from './constants.js';
import { getCanvasButtons, getDpadVector, getTouchControlAt, isPointInButton, isPointInDpad } from './ui.js';
const KEYS = {
  ArrowLeft:'left', a:'left', A:'left', ArrowRight:'right', d:'right', D:'right',
  ArrowUp:'jump', w:'jump', W:'jump', ' ':'jump',
  f:'fire', F:'fire', j:'fire', J:'fire', x:'fire', X:'fire', k:'fire', K:'fire', Shift:'fire',
  e:'hook', E:'hook', h:'hook', H:'hook',
};
export function createInput({ canvas, getState, onPause, onAction, onButton }) {
  const held = new Set(), touches = new Map(), stickPtrs = new Map();
  const controls = { left: false, right: false, jump: false, fire: false, hook: false, jumpPressed: false, firePressed: false, stick: { x: 0, y: 0 }, hookAim: null, hookShoot: null };
  const sync = () => {
    for (const k of ['left', 'right', 'jump', 'fire', 'hook']) controls[k] = held.has(k);
    for (const id of touches.values()) controls[id] = true;
    let sx = 0, sy = 0;
    for (const v of stickPtrs.values()) { sx += v.x; sy += v.y; }
    const l = Math.hypot(sx, sy); if (l > 1) { sx /= l; sy /= l; }
    controls.stick.x = sx; controls.stick.y = sy;
    if (controls.hook) {
      if (l > 0.15) controls.hookAim = { x: -sx / l, y: -sy / l };
      else if (controls.hookAim) { controls.hookShoot = controls.hookAim; controls.hookAim = null; }
    } else {
      if (controls.hookAim) { controls.hookShoot = controls.hookAim; controls.hookAim = null; }
      if (sx < -0.25) controls.left = true;
      if (sx > 0.25) controls.right = true;
    }
  };
  const toScreen = (e) => {
    const b = canvas.getBoundingClientRect();
    return b.height > b.width
      ? { x: (e.clientY - b.top) * VIEW_WIDTH / b.height, y: (b.right - e.clientX) * VIEW_HEIGHT / b.width }
      : { x: (e.clientX - b.left) * VIEW_WIDTH / b.width, y: (e.clientY - b.top) * VIEW_HEIGHT / b.height };
  };
  const press = (id) => { if (id === 'jump') controls.jumpPressed = true; if (id === 'fire') controls.firePressed = true; };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault(); screen.orientation?.lock?.('landscape')?.catch?.(() => {});
    const { x, y } = toScreen(e);
    const btn = getCanvasButtons(getState()).find(c => isPointInButton(c, x, y));
    if (btn) { onButton(btn.action); return; }
    if (getScreen(getState()) !== 'game') return;
    if (isPointInDpad(x, y)) { stickPtrs.set(e.pointerId, getDpadVector(x, y)); sync(); return; }
    const ctrl = getTouchControlAt(x, y);
    if (ctrl) { touches.set(e.pointerId, ctrl); press(ctrl); sync(); }
  });
  window.addEventListener('pointermove', (e) => {
    if (stickPtrs.has(e.pointerId)) { const { x, y } = toScreen(e); stickPtrs.set(e.pointerId, getDpadVector(x, y)); sync(); }
  });
  const rel = (e) => { if (stickPtrs.delete(e.pointerId) || touches.delete(e.pointerId)) sync(); };
  window.addEventListener('pointerup', rel); window.addEventListener('pointercancel', rel);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') { e.preventDefault(); onPause(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && getScreen(getState()) !== 'game') { e.preventDefault(); onAction(); return; }
    const k = KEYS[e.key];
    if (k) { e.preventDefault(); held.add(k); if (!e.repeat) press(k); sync(); }
  });
  window.addEventListener('keyup', (e) => { const k = KEYS[e.key]; if (k) { held.delete(k); sync(); } });
  const clear = () => { held.clear(); touches.clear(); stickPtrs.clear(); controls.hookAim = controls.hookShoot = null; sync(); controls.jumpPressed = controls.firePressed = false; };
  window.addEventListener('blur', clear);
  for (const ev of ['touchstart','touchmove','contextmenu','dblclick']) window.addEventListener(ev, e => e.preventDefault(), { passive: false });
  return { controls, consumePresses: () => { controls.jumpPressed = controls.firePressed = false; controls.hookShoot = null; }, clear };
}
