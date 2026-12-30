import { APP_VERSION, BOSS_STAGE, HEALTH_MAX, HUD_DARK, HUD_LIGHT, VIEW_HEIGHT, VIEW_WIDTH, getScreen } from './constants.js';
import { drawPixelText } from './pixelfont.js';
import { drawCanvasButton, drawTouchControls, getCanvasButtons } from './ui.js';
const HEART = ['0110110','1111111','1111111','0111110','0011100','0001000'];
const LOGO = new Image(); LOGO.src = './logo2.png';
const txt = (ctx, v, x, y, color = HUD_LIGHT, o = {}) => drawPixelText(ctx, v, x, y, { color, align: 'center', shadow: HUD_DARK, ...o });
const fmt = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec) % 60).padStart(2, '0')}`;
function drawHeart(ctx, x, y, on) {
  const shape = (ox, oy) => HEART.forEach((r, py) => { for (let px = 0; px < 7; px++) if (r[px] === '1') ctx.fillRect(ox + px, oy + py, 1, 1); });
  ctx.fillStyle = HUD_DARK; for (const [dx, dy] of [[0,1],[2,1],[1,0],[1,2]]) shape(x + dx, y + dy);
  ctx.fillStyle = on ? '#e95143' : '#593f3a'; shape(x + 1, y + 1);
}
function drawStatus(ctx, s) {
  ctx.fillStyle = 'rgba(0,0,0,0.86)'; ctx.fillRect(0, 0, VIEW_WIDTH, 14);
  ctx.fillStyle = HUD_LIGHT; ctx.fillRect(0, 14, VIEW_WIDTH, 1);
  for (let i = 0; i < (s.player.maxHealth ?? HEALTH_MAX); i++) drawHeart(ctx, 4 + i * 9, 3, i < s.player.health);
  const bossStg = s.stage === BOSS_STAGE;
  txt(ctx, bossStg ? 'SANCTUM' : s.stage > BOSS_STAGE ? `${s.level.biome.name} ${s.stage}` : `${s.level.biome.name} ${s.stage}/${BOSS_STAGE - 1}`, VIEW_WIDTH / 2, 5, bossStg ? '#e95143' : '#ffe45c');
  txt(ctx, `G ${s.gemsCollected}`, 250, 5, '#65dcff', { align: 'right' });
  txt(ctx, `M ${s.score}`, 286, 5, HUD_LIGHT, { align: 'right' });
  if (s.player.spellTimer > 0) txt(ctx, `${s.player.spell === 'ice' ? 'ICE' : 'BOLT'} ${Math.ceil(s.player.spellTimer)}`, 4, 18, s.player.spell === 'ice' ? '#65dcff' : '#ffe45c', { align: 'left' });
  const boss = bossStg && s.monsters.find(m => m.isBoss);
  if (boss) {
    ctx.fillStyle = 'rgba(0,0,0,0.86)'; ctx.fillRect(42, 18, 236, 11);
    txt(ctx, 'BOSS', 66, 21, '#e95143', { align: 'right' });
    ctx.fillStyle = '#593f3a'; ctx.fillRect(72, 21, 200, 5);
    ctx.fillStyle = '#e95143'; ctx.fillRect(72, 21, Math.round(200 * boss.hp / boss.maxHp), 5);
  }
}
export function drawHud(ctx, s, controls) {
  const scr = getScreen(s), btns = getCanvasButtons(s);
  if (scr === 'game') {
    drawStatus(ctx, s);
    btns.forEach(b => drawCanvasButton(ctx, b));
    drawTouchControls(ctx, controls);
    return;
  }
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  if (scr === 'start' || scr === 'pause') {
    if (LOGO.complete && LOGO.naturalWidth > 0) ctx.drawImage(LOGO, 8, 12, 144, 108);
    else txt(ctx, 'LITTLE WIZARD', 80, 54, '#ffe45c', { scale: 2 });
    txt(ctx, '2', 136, 94, '#ffe45c', { scale: 4 });
    if (scr === 'start' && s.nextStageReady) {
      txt(ctx, `STAGE ${s.stage - 1} CLEAR!`, 80, 130, '#ffe45c');
      txt(ctx, `NEXT: ${s.level.biome.name}`, 80, 140);
    } else if (scr === 'pause') {
      txt(ctx, `TIME ${fmt(s.runTime)}`, 16, 128, HUD_LIGHT, { align: 'left' });
      txt(ctx, `GEMS ${s.gemsCollected}`, 16, 138, '#65dcff', { align: 'left' });
      txt(ctx, `MONSTERS ${s.score}`, 16, 148, HUD_LIGHT, { align: 'left' });
      txt(ctx, `DEATHS ${s.deaths}`, 16, 158, HUD_LIGHT, { align: 'left' });
    } else if (scr === 'debug') { txt(ctx, 'SELECT STAGE', VIEW_WIDTH / 2, 12, '#ffe45c', { scale: 2 }); } else {
      txt(ctx, 'JUMP AND RUN', 80, 132, '#ff832e');
    }
    txt(ctx, `V${APP_VERSION}`, 80, VIEW_HEIGHT - 9, '#8a8a8a');
  } else if (scr === 'debug') { txt(ctx, 'SELECT STAGE', VIEW_WIDTH / 2, 12, '#ffe45c', { scale: 2 }); } else {
    txt(ctx, s.defeated ? 'GAME OVER' : 'VICTORY!', VIEW_WIDTH / 2, 52, '#ffe45c', { scale: 3 });
    txt(ctx, `TIME ${fmt(s.runTime)} • GEMS ${s.gemsCollected} • MONSTERS ${s.score} • DEATHS ${s.deaths}`, VIEW_WIDTH / 2, 82);
  }
  btns.forEach(b => drawCanvasButton(ctx, b));
}
