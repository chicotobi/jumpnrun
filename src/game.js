import { GROUND_Y, HEALTH_MAX, VIEW_HEIGHT, VIEW_WIDTH, getScreen } from './constants.js';
import { createLevel } from './level.js';
import { createInput } from './input.js';
import { updateGame } from './physics.js';
import { drawHud } from './hud.js';
import { drawPixelText } from './pixelfont.js';
import { drawFireball, drawHeartContainer, drawIceShard, drawLightningArc, drawLightningBolt, drawManaGem, drawMonster, drawParticle, drawSpikes, drawStone, drawTree, drawWizard } from './renderers.js';
const canvas = document.querySelector('#game'), ctx = canvas.getContext('2d');
function drawWorld(ctx, s) {
  const { biome, grounds, platforms, trees, stones, goal, ambient } = s.level, cx = s.cameraX;
  ctx.fillStyle = biome.sky; ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT); ctx.save(); ctx.translate(0, -(s.cameraY ?? 0));
  ctx.fillStyle = biome.hill;
  if (!s.level.vertical) for (let i = -1; i < 6; i++) {
    const hx = i * 90 - ((cx * 0.35) % 90);
    ctx.fillRect(Math.round(hx), GROUND_Y - 26, 72, 26); ctx.fillRect(Math.round(hx + 12), GROUND_Y - 36, 48, 10);
  }
  for (const g of grounds) {
    const sx = Math.round(g.x - cx);
    if (sx > VIEW_WIDTH || sx + g.w < 0) continue;
    ctx.fillStyle = biome.dirt; ctx.fillRect(sx, g.y, g.w, g.h);
    ctx.fillStyle = biome.grass; ctx.fillRect(sx, g.y, g.w, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(sx, g.y, g.w, 1);
  }
  for (const pl of platforms) {
    const sx = Math.round(pl.x - cx);
    if (sx > VIEW_WIDTH || sx + pl.w < 0) continue;
    ctx.fillStyle = '#000000'; ctx.fillRect(sx - 1, pl.y - 1, pl.w + 2, pl.h + 2);
    ctx.fillStyle = biome.dirt; ctx.fillRect(sx, pl.y, pl.w, pl.h);
    ctx.fillStyle = biome.grass; ctx.fillRect(sx, pl.y, pl.w, 3);
  }
  for (const sp of s.level.spikes ?? []) drawSpikes(ctx, { ...sp, x: Math.round(sp.x - cx) });
  for (const t of trees) if (t.x - cx > -20 && t.x - cx < VIEW_WIDTH + 20) drawTree(ctx, { ...t, x: Math.round(t.x - cx) }, biome);
  for (const st of stones) if (st.x - cx > -16 && st.x - cx < VIEW_WIDTH + 16) drawStone(ctx, { ...st, x: Math.round(st.x - cx) }, biome);
  for (const g of s.gems) if (g.x - cx > -10 && g.x - cx < VIEW_WIDTH + 10) drawManaGem(ctx, { ...g, x: Math.round(g.x - cx) }, s.runTime);
  for (const pk of s.pickups) if (pk.x - cx > -10 && pk.x - cx < VIEW_WIDTH + 10) { const pos = { x: Math.round(pk.x - cx), y: pk.y + Math.round(Math.sin(s.runTime * 4 + pk.phase) * 1.5) }; (pk.type === 'ice' ? drawIceShard : drawLightningBolt)(ctx, pos); }
  if (goal) drawHeartContainer(ctx, { x: Math.round(goal.x - cx), y: goal.y });
  for (const m of s.monsters) drawMonster(ctx, { ...m, x: Math.round(m.x - cx), y: Math.round(m.y) });
  const p = s.player;
  if (s.hookAim) { ctx.fillStyle = '#ffe45c'; for (let i = 1; i <= 4; i++) ctx.fillRect(Math.round(p.x - cx + s.hookAim.x * i * 10), Math.round(p.y + s.hookAim.y * i * 10), 2, 2); }
  if (s.hook) { ctx.strokeStyle = '#fff4d6'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Math.round(p.x - cx), Math.round(p.y)); ctx.lineTo(Math.round(s.hook.x - cx), Math.round(s.hook.y)); ctx.stroke(); ctx.fillStyle = '#ffe45c'; ctx.fillRect(Math.round(s.hook.x - cx) - 2, Math.round(s.hook.y) - 2, 4, 4); }
  if (p.hurtTimer <= 0 || Math.floor(p.hurtTimer * 12) % 2 === 0) drawWizard(ctx, { ...p, x: Math.round(p.x - cx), y: Math.round(p.y) });
  for (const b of s.projectiles) (b.type === 'ice' ? drawIceShard : b.type === 'lightning' ? drawLightningBolt : drawFireball)(ctx, { x: Math.round(b.x - cx), y: Math.round(b.y) });
  for (const b of s.enemyFireballs) drawFireball(ctx, { x: Math.round(b.x - cx), y: Math.round(b.y) });
  for (const a of s.arcs) drawLightningArc(ctx, { fromX: a.fromX - cx, fromY: a.fromY, toX: a.toX - cx, toY: a.toY });
  for (const pt of s.particles) drawParticle(ctx, { ...pt, x: Math.round(pt.x - cx), y: Math.round(pt.y) });
  ctx.restore(); for (const a of ambient) { ctx.fillStyle = a.color; ctx.fillRect(Math.round(a.x), Math.round(a.y), 2, 2); }
  for (const d of s.damageNumbers) drawPixelText(ctx, d.text, Math.round(d.x - cx), Math.round(d.y - (s.cameraY ?? 0)), { color: d.color, align: 'center', shadow: '#000' });
}
const state = { stage: 1, ready: true, paused: false, defeated: false, levelComplete: false, nextStageReady: false, runStarted: false, score: 0, gemsCollected: 0, deaths: 0, runTime: 0, cameraX: 0, cameraY: 0, debugMenu: false, lastTime: 0 };
function loadStage(stage, showReady = true) {
  state.stage = stage; state.level = createLevel(stage); state.monsters = state.level.monsters; state.gems = state.level.gems; state.pickups = state.level.pickups;
  state.projectiles = []; state.arcs = []; state.enemyFireballs = []; state.particles = []; state.damageNumbers = [];
  state.hook = null; state.hookAim = null;
  state.spellCooldown = 0; state.cameraX = 0; const sx = state.level.startX ?? 40, sy = state.level.startY ?? (GROUND_Y - 9), mh = state.level.height ?? VIEW_HEIGHT; state.cameraY = state.level.vertical ? Math.round(Math.max(0, Math.min(mh - VIEW_HEIGHT, sy - VIEW_HEIGHT * 0.55))) : 0; state.ready = showReady; state.paused = state.defeated = state.levelComplete = false;
  Object.assign(state.player, { x: sx, y: sy, safeX: sx, safeY: sy, airJumps: 1, vx: 0, vy: 0, kbVx: 0, facing: 1, grounded: true, coyote: 0, jumpBuf: 0, hurtTimer: 0, castTimer: 0, walkTime: 0 });
}
function resetRun(stage = 1, keep = false) {
  if (!keep) { state.score = state.gemsCollected = state.deaths = state.runTime = 0; state.runStarted = false; }
  const maxH = keep ? state.player.maxHealth : HEALTH_MAX;
  state.player = { health: maxH, maxHealth: maxH, spell: 'fire', spellTimer: 0 }; state.nextStageReady = false;
  loadStage(stage, true); input.clear();
}
const togglePause = () => { if (!state.ready && !state.defeated && !state.levelComplete) { state.paused = !state.paused; if (state.paused) input.clear(); } };
const onButton = (a) => {
  if (a === 'resume') { state.ready = state.paused = state.nextStageReady = false; state.runStarted = true; input.clear(); }
  else if (a === 'pause') togglePause();
  else if (a === 'retry') resetRun(state.stage, true);
  else if (a === 'restart') resetRun(1, false); else if (a === 'debug') state.debugMenu = true; else if (a === 'debugClose') state.debugMenu = false; else if (a.startsWith('stage:')) { state.debugMenu = false; resetRun(Number(a.slice(6)), false); state.ready = false; state.runStarted = true; }
};
const input = createInput({ canvas, getState: () => state, onPause: togglePause, onAction: () => onButton(state.defeated ? 'retry' : state.levelComplete ? 'restart' : 'resume'), onButton });
function frame(now) {
  const dt = state.lastTime ? Math.min((now - state.lastTime) / 1000, 0.05) : 0; state.lastTime = now;
  const next = updateGame(state, dt, input.controls); input.consumePresses();
  if (next) { state.nextStageReady = true; loadStage(state.stage + 1, true); input.clear(); }
  if (getScreen(state) === 'game') drawWorld(ctx, state);
  drawHud(ctx, state, input.controls);
  requestAnimationFrame(frame);
}
resetRun(1, false); requestAnimationFrame(frame);
