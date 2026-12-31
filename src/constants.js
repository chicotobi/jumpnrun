export const VIEW_WIDTH = 320;
export const VIEW_HEIGHT = 180;
export const GROUND_Y = 152;
export const GRAVITY = 440;
export const PLAYER_SPEED = 90;
export const JUMP_VY = -192;
export const HEALTH_MAX = 3, GEMS_PER_HEART = 25, SPELL_DURATION = 10;
export const BOSS_STAGE = 8, LAST_STAGE = 11;
export const APP_VERSION = '0.1.11';
export const HUD_DARK = '#000000';
export const HUD_LIGHT = '#fff4d6';
export function getScreen(s) {
  if (s.debugMenu) return 'debug'; if (s.defeated) return 'gameover';
  if (s.levelComplete) return 'victory';
  if (s.ready) return 'start';
  if (s.paused) return 'pause';
  return 'game';
}
