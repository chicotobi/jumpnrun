import { BOSS_STAGE, LAST_STAGE, GEMS_PER_HEART, SPELL_DURATION, GRAVITY, GROUND_Y, JUMP_VY, PLAYER_SPEED, VIEW_HEIGHT, VIEW_WIDTH, getScreen } from './constants.js';
import { createMonster } from './level.js';
const P_COLS = ['#ff832e', '#ffe45c', '#e04a3c'];
function particles(s, x, y, n, cols = P_COLS) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 28 + Math.random() * 44;
    s.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 14, size: i % 2 ? 2 : 3, color: cols[i % cols.length], life: 0.3 + Math.random() * 0.2 });
  }
}
function hurt(s, force = false) {
  if (!force && s.player.hurtTimer > 0) return;
  s.player.health--; s.player.hurtTimer = 1;
  if (s.player.health <= 0) { s.defeated = true; s.deaths++; }
}
function hit(s, m, dmg, kbX) {
  m.hp -= dmg; m.hitTimer = 0.1; m.flashTimer = 0.1; m.aggro = true;
  if (!m.isBoss) m.kbVx = kbX;
  s.damageNumbers.push({ x: m.x, y: m.y - (m.isBoss ? 22 : 12), text: String(dmg), color: '#ffe45c', life: 0.5 });
  if (m.hp <= 0) { particles(s, m.x, m.y, m.isBoss ? 20 : 8); s.score++; }
}
function movePlayer(s, dt, c) {
  const p = s.player, prevBot = p.y + 9, dir = (c.right ? 1 : 0) - (c.left ? 1 : 0);
  if (s.hook?.state === 'pull') {
    const dx = s.hook.x - p.x, dy = s.hook.y - p.y, d = Math.hypot(dx, dy);
    if (d < 12 || c.jumpPressed) { s.hook = null; p.vy = -90; p.airJumps = 1; }
    else { p.x = Math.max(8, Math.min(s.level.width - 8, p.x + dx / d * 260 * dt)); p.y += dy / d * 260 * dt; p.vy = 0; p.grounded = false; p.facing = dx < 0 ? -1 : 1; }
    const maxH = s.level.height ?? VIEW_HEIGHT;
    s.cameraX = Math.round(Math.max(0, Math.min(Math.max(0, s.level.width - VIEW_WIDTH), p.x - VIEW_WIDTH * 0.38)));
    s.cameraY = s.level.vertical ? Math.round(Math.max(0, Math.min(maxH - VIEW_HEIGHT, p.y - VIEW_HEIGHT * 0.55))) : 0;
    return prevBot;
  }
  p.kbVx *= Math.max(0, 1 - dt * 10); if (Math.abs(p.kbVx) < 4) p.kbVx = 0;
  if (dir) p.facing = dir;
  p.x = Math.max(8, Math.min(s.level.width - 8, p.x + (dir * PLAYER_SPEED + p.kbVx) * dt));
  p.coyote = p.grounded ? 0.1 : Math.max(0, p.coyote - dt);
  p.jumpBuf = c.jumpPressed ? 0.12 : Math.max(0, p.jumpBuf - dt);
  if (p.jumpBuf > 0 && p.coyote > 0) { p.vy = JUMP_VY; p.grounded = false; p.coyote = p.jumpBuf = 0; } else if (p.jumpBuf > 0 && p.airJumps > 0) { p.vy = JUMP_VY * 0.92; p.airJumps--; p.jumpBuf = 0; particles(s, p.x, p.y + 8, 5, ['#fff4d6', '#65dcff']); }
  if (!c.jump && p.vy < -75) p.vy *= 0.85;
  p.vy = Math.min(300, p.vy + GRAVITY * (s.level.gravity ?? 1) * dt); p.y += p.vy * dt; p.grounded = false;
  if (p.vy >= 0) {
    for (const g of s.level.grounds) if (p.x + 5 > g.x && p.x - 5 < g.x + g.w && prevBot <= g.y + 4 && p.y + 9 >= g.y) {
      p.y = g.y - 9; p.vy = 0; p.grounded = true; p.airJumps = 1; p.safeX = Math.max(g.x + 12, Math.min(g.x + g.w - 12, p.x)); p.safeY = g.y - 9;
    }
    for (const pl of s.level.platforms) if (p.x + 5 > pl.x && p.x - 5 < pl.x + pl.w && prevBot <= pl.y + 4 && p.y + 9 >= pl.y) {
      p.y = pl.y - 9; p.vy = 0; p.grounded = true; p.airJumps = 1;
    }
  }
  p.walkTime = dir && p.grounded ? p.walkTime + dt : 0;
  const maxH = s.level.height ?? VIEW_HEIGHT; if (p.y > maxH + 18) { hurt(s, true); if (!s.defeated) { p.x = p.safeX; p.y = p.safeY - 6; p.vy = p.kbVx = 0; } }
  s.cameraX = Math.round(Math.max(0, Math.min(Math.max(0, s.level.width - VIEW_WIDTH), p.x - VIEW_WIDTH * 0.38))); s.cameraY = s.level.vertical ? Math.round(Math.max(0, Math.min(maxH - VIEW_HEIGHT, p.y - VIEW_HEIGHT * 0.55))) : 0;
  return prevBot;
}
export function updateGame(s, dt, c) {
  if (getScreen(s) !== 'game') return false;
  s.runTime += dt;
  s.hookAim = c.hookAim;
  if (c.hookShoot) s.hook = { x: s.player.x, y: s.player.y, vx: c.hookShoot.x * 340, vy: c.hookShoot.y * 340, state: 'fly', range: 170 };
  if (s.hook?.state === 'fly') {
    s.hook.x += s.hook.vx * dt; s.hook.y += s.hook.vy * dt; s.hook.range -= 340 * dt;
    const hitSolid = r => s.hook.x >= r.x && s.hook.x <= r.x + r.w && s.hook.y >= r.y && s.hook.y <= r.y + r.h;
    if (s.level.platforms.some(hitSolid) || s.level.grounds.some(hitSolid)) s.hook.state = 'pull';
    else if (s.hook.range <= 0) s.hook = null;
  }
  const p = s.player, prevBot = movePlayer(s, dt, c);
  p.hurtTimer = Math.max(0, p.hurtTimer - dt); p.castTimer = Math.max(0, p.castTimer - dt);
  p.spellTimer = Math.max(0, (p.spellTimer ?? 0) - dt); if (p.spellTimer <= 0) p.spell = 'fire';
  s.spellCooldown = Math.max(0, s.spellCooldown - dt);
  if ((c.fire || c.firePressed) && s.spellCooldown <= 0) {
    const u = s.stage === BOSS_STAGE; s.projectiles.push({ x: p.x + (u ? 0 : p.facing * 8), y: p.y + (u ? -10 : -1), vx: u ? 0 : p.facing * 195, vy: u ? -195 : 0, range: 210, type: p.spell || 'fire' });
    s.spellCooldown = 0.28; p.castTimer = 0.12;
  }
  for (const a of s.level.ambient) { a.x = (a.x + a.vx * dt + VIEW_WIDTH) % VIEW_WIDTH; a.y = (a.y + a.vy * dt + VIEW_HEIGHT) % VIEW_HEIGHT; }
  for (const pt of s.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 120 * dt; pt.life -= dt; }
  s.particles = s.particles.filter(pt => pt.life > 0);
  for (const d of s.damageNumbers) { d.y -= 18 * dt; d.life -= dt; }
  s.damageNumbers = s.damageNumbers.filter(d => d.life > 0);
  for (const a of s.arcs) a.life -= dt; s.arcs = s.arcs.filter(a => a.life > 0);
  const spawned = [];
  for (const m of s.monsters) {
    m.hitTimer = Math.max(0, m.hitTimer - dt); m.slowTimer = Math.max(0, (m.slowTimer ?? 0) - dt); m.flashTimer = Math.max(0, m.flashTimer - dt);
    if (m.isBoss) {
      m.movementTime += dt * 0.7; m.x = 180 + Math.sin(m.movementTime) * 115; m.y = 66 + Math.sin(m.movementTime * 2) * 24;
      m.colorPhase = (m.colorPhase + dt * (m.hp < m.maxHp / 2 ? 140 : 40)) % 360;
      m.fireballTimer -= dt; m.minionTimer -= dt;
      if (m.fireballTimer <= 0) {
        const a = Math.atan2(p.y - m.y, p.x - m.x);
        for (const o of [-0.3, 0, 0.3]) s.enemyFireballs.push({ x: m.x, y: m.y, vx: Math.cos(a + o) * 82, vy: Math.sin(a + o) * 82, life: 4 });
        m.fireballTimer = 2.4;
      }
      if (m.hp <= m.maxHp * 0.5 && m.minionTimer <= 0 && s.monsters.length < 4) { spawned.push(createMonster(m.hp <= m.maxHp * 0.25 ? 3 : 1, m.x, GROUND_Y - 11, 16, s.level.width - 16)); m.minionTimer = 6.5; }
    } else {
      const camY = s.cameraY ?? 0;
      if (!m.aggro && m.x >= s.cameraX && m.x <= s.cameraX + VIEW_WIDTH && m.y >= camY && m.y <= camY + VIEW_HEIGHT) m.aggro = true;
      m.kbVx *= Math.max(0, 1 - dt * 12); if (Math.abs(m.kbVx) < 3) m.kbVx = 0;
      if (m.aggro) {
      m.x += (m.facing * m.speed * (m.slowTimer > 0 ? 0.5 : 1) + m.kbVx) * dt; m.walkTime += dt;
      if (m.x <= m.minX) { m.x = m.minX; m.facing = 1; } else if (m.x >= m.maxX) { m.x = m.maxX; m.facing = -1; }
      m.fireTimer -= dt;
      if (m.level >= 5 && m.fireTimer <= 0 && Math.abs(m.x - p.x) < 165) {
        const a = Math.atan2(p.y - m.y, p.x - m.x);
        s.enemyFireballs.push({ x: m.x, y: m.y, vx: Math.cos(a) * 74, vy: Math.sin(a) * 74, life: 3 }); m.fireTimer = 2.6;
      }
      }
    }
    const rx = m.isBoss ? 21 : 12, ry = m.isBoss ? 21 : 13;
    if (Math.abs(p.x - m.x) < rx && Math.abs(p.y - m.y) < ry) {
      if (p.vy > 0 && prevBot <= m.y - (m.isBoss ? 6 : 0)) { p.vy = -168; p.grounded = false; p.airJumps = 1; if (m.hitTimer <= 0) hit(s, m, 1, 0); }
      else { hurt(s); p.kbVx = (p.x < m.x ? -1 : 1) * 95; p.vy = -90; }
    }
  }
  if (spawned.length) s.monsters.push(...spawned);
  for (const b of s.projectiles) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.range -= Math.hypot(b.vx, b.vy) * dt;
    const t = s.monsters.find(m => m.hp > 0 && m.hitTimer <= 0 && Math.hypot(b.x - m.x, b.y - m.y) < (m.isBoss ? 24 : 13));
    if (t) {
      b.range = 0; if (b.type === 'ice') t.slowTimer = 3;
      hit(s, t, b.type === 'lightning' ? 2 : 1, Math.sign(b.vx) * 65);
      if (b.type === 'lightning') { const c2 = s.monsters.find(m => m !== t && m.hp > 0 && Math.hypot(m.x - t.x, m.y - t.y) < 90); if (c2) { hit(s, c2, 1, 0); s.arcs.push({ fromX: t.x, fromY: t.y, toX: c2.x, toY: c2.y, life: 0.18 }); } }
    }
  }
  s.projectiles = s.projectiles.filter(b => b.range > 0 && b.x > 0 && b.x < s.level.width && b.y > 0);
  s.monsters = s.monsters.filter(m => m.hp > 0);
  for (const b of s.enemyFireballs) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (Math.hypot(b.x - p.x, b.y - p.y) < 10) { b.life = 0; hurt(s); }
  }
  s.enemyFireballs = s.enemyFireballs.filter(b => b.life > 0);
  for (const g of s.gems) if (Math.hypot(p.x - g.x, p.y - g.y) < 12) {
    g.got = true; s.gemsCollected++; particles(s, g.x, g.y, 6, ['#187dba','#65dcff','#b9f4ff']);
    if (s.gemsCollected % GEMS_PER_HEART === 0 && p.health < p.maxHealth) { p.health++; s.damageNumbers.push({ x: p.x, y: p.y - 14, text: '+1 HP', color: '#8ee07a', life: 0.7 }); }
  }
  s.gems = s.gems.filter(g => !g.got);
  for (const pk of s.pickups) if (Math.hypot(p.x - pk.x, p.y - pk.y) < 13) {
    pk.got = true; p.spell = pk.type; p.spellTimer = SPELL_DURATION;
    s.damageNumbers.push({ x: pk.x, y: pk.y - 12, text: pk.type === 'ice' ? 'ICE' : 'BOLT', color: pk.type === 'ice' ? '#65dcff' : '#ffe45c', life: 0.7 });
  }
  s.pickups = s.pickups.filter(pk => !pk.got);
  for (const sp of s.level.spikes ?? []) if (p.x + 5 > sp.x && p.x - 5 < sp.x + sp.w && p.y + 9 > sp.y - 5 && p.y - 9 < sp.y + 4) { hurt(s); p.vy = -150; p.airJumps = 1; }
  if (s.stage === BOSS_STAGE && !s.monsters.some(m => m.isBoss)) return true;
  if (s.level.goal && Math.hypot(p.x - s.level.goal.x, p.y - s.level.goal.y) < 16) { if (s.stage >= LAST_STAGE) { s.levelComplete = true; return false; } return true; }
  return false;
}
