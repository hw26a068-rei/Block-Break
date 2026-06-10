/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  STAGE_CLEAR = 'STAGE_CLEAR',
  GAME_OVER = 'GAME_OVER',
}

export enum BrickType {
  NORMAL = 'NORMAL',       // 1 hit, basic color
  MEDIUM = 'MEDIUM',       // 2 hits, shows cracks
  HARD = 'HARD',           // 3 hits, shows cracks
  GOLD = 'GOLD',           // Unbreakable (unless special superpower), or just extremely tough? Let's make it 5 hits, metallic golden look
  EXPLOSIVE = 'EXPLOSIVE', // Explodes on hit, breaking adjacent bricks!
}

export enum PowerUpType {
  MULTI_BALL = 'MULTI_BALL',       // Splits ball or adds +2 balls
  EXPAND = 'EXPAND',               // Widens paddle
  SHRINK = 'SHRINK',               // Narrows paddle (debuff)
  SLOW = 'SLOW',                   // Slows down balls
  FAST = 'FAST',                   // Speeds up balls (danger!)
  LASER = 'LASER',                 // Paddle can shoot lasers
  STICKY = 'STICKY',               // Ball sticks to paddle upon return
  SHIELD = 'SHIELD',               // Spawns a laser shield at the bottom of the screen (one-time save)
  EXTRA_LIFE = 'EXTRA_LIFE',       // +1 Life
}

export interface Ball {
  id: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  radius: number;
  speed: number;
  isFireball?: boolean; // Pierces bricks
}

export interface Paddle {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  color: string;
  laserCooldown: number;
  vx?: number;
}

export interface Brick {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: BrickType;
  hits: number;
  maxHits: number;
  color: string;
  value: number;
  isDestroyed: boolean;
}

export interface PowerUp {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: PowerUpType;
  color: string;
  speed: number;
}

export interface Bullet {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
  size: number;
  alpha: number;
  decay: number;
}

export interface Stage {
  stageNumber: number;
  name: string;
  gridRows: number;
  gridCols: number;
  brickLayout: string[]; // Patterns like 'H', 'N', 'G', 'E', '.'
  ballSpeed: number;
  description: string;
}

export interface ScoreEntry {
  name: string;
  score: number;
  stageReached: number;
  date: string;
}
