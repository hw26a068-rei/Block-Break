/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { 
  GameState, 
  BrickType, 
  PowerUpType, 
  Ball, 
  Paddle, 
  Brick, 
  PowerUp, 
  Bullet, 
  Particle, 
  Stage 
} from '../types';
import { getBrickTypeAndHits } from '../data/stages';
import { audio } from '../utils/audio';
import { Play, Pause, Zap, Flame, ShieldAlert, Award, Volume2, VolumeX, Eye, HelpCircle, RefreshCw, Home } from 'lucide-react';

interface GameCanvasProps {
  stage: Stage;
  lives: number;
  score: number;
  highScore: number;
  gameState: GameState;
  setScore: React.Dispatch<React.SetStateAction<number>>;
  setLives: React.Dispatch<React.SetStateAction<number>>;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  onStageClear: () => void;
  onGameOver: () => void;
}

// Fixed game arena resolution for simulation physics
const GAME_WIDTH = 800;
const GAME_HEIGHT = 550;

// Stable seeded pseudo-random helper to make damage look identical on every frame for the same brick
const getSeededRandom = (seedStr: string) => {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = seedStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  return () => {
    const x = Math.sin(hash++) * 10000;
    return x - Math.floor(x);
  };
};

const drawJaggedCorner = (
  c: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  corner: number,
  sizeX: number,
  sizeY: number,
  rng: () => number
) => {
  c.fillStyle = '#050508'; // Matches the game board dark background
  c.beginPath();
  
  const midXOffset = (rng() - 0.5) * (sizeX * 0.4);
  const midYOffset = (rng() - 0.5) * (sizeY * 0.4);

  if (corner === 0) { // Top-Left (TL)
    c.moveTo(bx - 1, by - 1);
    c.lineTo(bx + sizeX, by - 1);
    c.lineTo(bx + sizeX * 0.5 + midXOffset, by + sizeY * 0.5 + midYOffset);
    c.lineTo(bx - 1, by + sizeY);
  } else if (corner === 1) { // Top-Right (TR)
    c.moveTo(bx + bw + 1, by - 1);
    c.lineTo(bx + bw - sizeX, by - 1);
    c.lineTo(bx + bw - sizeX * 0.5 + midXOffset, by + sizeY * 0.5 + midYOffset);
    c.lineTo(bx + bw + 1, by + sizeY);
  } else if (corner === 2) { // Bottom-Left (BL)
    c.moveTo(bx - 1, by + bh + 1);
    c.lineTo(bx + sizeX, by + bh + 1);
    c.lineTo(bx + sizeX * 0.5 + midXOffset, by + bh - sizeY * 0.5 + midYOffset);
    c.lineTo(bx - 1, by + bh - sizeY);
  } else if (corner === 3) { // Bottom-Right (BR)
    c.moveTo(bx + bw + 1, by + bh + 1);
    c.lineTo(bx + bw - sizeX, by + bh + 1);
    c.lineTo(bx + bw - sizeX * 0.5 + midXOffset, by + bh - sizeY * 0.5 + midYOffset);
    c.lineTo(bx + bw + 1, by + bh - sizeY);
  }
  
  c.closePath();
  c.fill();
};

const drawJaggedEdge = (
  c: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  edge: number,
  size: number,
  rng: () => number
) => {
  c.fillStyle = '#050508';
  c.beginPath();
  
  const midOffset = (rng() - 0.5) * (size * 0.3);
  
  if (edge === 0) { // Top Edge
    const startX = bx + bw * 0.25 + rng() * (bw * 0.5);
    c.moveTo(startX, by - 1);
    c.lineTo(startX + size * 1.5, by - 1);
    c.lineTo(startX + size * 0.75 + midOffset, by + size);
  } else if (edge === 1) { // Bottom Edge
    const startX = bx + bw * 0.25 + rng() * (bw * 0.5);
    c.moveTo(startX, by + bh + 1);
    c.lineTo(startX + size * 1.5, by + bh + 1);
    c.lineTo(startX + size * 0.75 + midOffset, by + bh - size);
  } else if (edge === 2) { // Left Edge
    const startY = by + bh * 0.25 + rng() * (bh * 0.5);
    c.moveTo(bx - 1, startY);
    c.lineTo(bx - 1, startY + size * 1.5);
    c.lineTo(bx + size, startY + size * 0.75 + midOffset);
  } else if (edge === 3) { // Right Edge
    const startY = by + bh * 0.25 + rng() * (bh * 0.5);
    c.moveTo(bx + bw + 1, startY);
    c.lineTo(bx + bw + 1, startY + size * 1.5);
    c.lineTo(bx + bw - size, startY + size * 0.75 + midOffset);
  }
  
  c.closePath();
  c.fill();
};

const drawInternalHole = (
  c: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  size: number,
  rng: () => number
) => {
  c.fillStyle = '#050508';
  const hx = bx + bw * 0.25 + rng() * (bw * 0.5);
  const hy = by + bh * 0.25 + rng() * (bh * 0.5);
  
  c.beginPath();
  const numPoints = 5;
  for (let i = 0; i < numPoints; i++) {
    const angle = (i / numPoints) * Math.PI * 2;
    const r = size * (0.5 + rng() * 0.7);
    const px = hx + Math.cos(angle) * r;
    const py = hy + Math.sin(angle) * r;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.closePath();
  c.fill();
};

const drawJaggedCrack = (
  c: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  rng: () => number
) => {
  c.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  c.lineWidth = 1.2;
  c.beginPath();
  
  let currX = bx + bw * (0.15 + rng() * 0.2);
  let currY = by + bh * (0.15 + rng() * 0.2);
  c.moveTo(currX, currY);
  
  const segments = 3 + Math.floor(rng() * 3);
  const targetX = bx + bw * (0.65 + rng() * 0.2);
  const targetY = by + bh * (0.65 + rng() * 0.2);
  
  for (let s = 1; s <= segments; s++) {
    const t = s / segments;
    const baseX = currX + (targetX - currX) * t;
    const baseY = currY + (targetY - currY) * t;
    
    const px = baseX + (rng() - 0.5) * 5;
    const py = baseY + (rng() - 0.5) * 5;
    
    c.lineTo(px, py);
  }
  
  c.stroke();
};

export const GameCanvas: React.FC<GameCanvasProps> = ({
  stage,
  lives,
  score,
  highScore,
  gameState,
  setScore,
  setLives,
  setGameState,
  onStageClear,
  onGameOver
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Sound indicators local to show icon correctly
  const [soundOn, setSoundOn] = useState(audio.getEnabled());
  const [showHowTo, setShowHowTo] = useState(false);

  // Keep references of mutable entities to prevent closing values in requestAnimationFrame
  const stateRef = useRef({
    gameState,
    lives,
    score,
    highScore,
    isPaddleMovingLeft: false,
    isPaddleMovingRight: false,
    mouseX: GAME_WIDTH / 2,
    touchX: undefined as number | undefined,
    shootPressed: false,
  });

  // Keep stateRef in sync with props
  useEffect(() => {
    stateRef.current.gameState = gameState;
    stateRef.current.lives = lives;
    stateRef.current.score = score;
    stateRef.current.highScore = highScore;
  }, [gameState, lives, score, highScore]);

  // Entities Ref
  const ballsRef = useRef<Ball[]>([]);
  const bricksRef = useRef<Brick[]>([]);
  const powerUpsRef = useRef<PowerUp[]>([]);
  const bulletsRef = useRef<Bullet[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const paddleRef = useRef<Paddle>({
    x: GAME_WIDTH / 2 - 60,
    y: GAME_HEIGHT - 35,
    width: 120,
    height: 15,
    speed: 8,
    color: '#10b981', // Emerald green
    laserCooldown: 0,
    vx: 0,
  });

  // Active paddle powerUp statuses
  const [activePowerUps, setActivePowerUps] = useState<{
    expand: number; // expiry time or remaining frames
    laser: number;
    sticky: boolean;
    shield: boolean;
    fireball: number;
    shrink: number;
  }>({
    expand: 0,
    laser: 0,
    sticky: false,
    shield: false,
    fireball: 0,
    shrink: 0,
  });

  const activeEffectsRef = useRef({
    expand: 0,
    laser: 0,
    sticky: false,
    shield: false,
    fireball: 0,
    shrink: 0,
  });

  // Track if any ball is currently stuck on the paddle
  const stuckBallIdRef = useRef<string | null>(null);

  // Initialize blocks of the canvas stage
  const initStage = () => {
    const rows = stage.gridRows;
    const cols = stage.gridCols;
    const padding = 6;
    const topMargin = 60;
    const sidebarMargin = 20;

    const brickWidth = (GAME_WIDTH - sidebarMargin * 2 - (cols - 1) * padding) / cols;
    const brickHeight = 22;

    const bricks: Brick[] = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const index = r * cols + c;
        const char = stage.brickLayout[index];
        if (char && char !== '.') {
          const details = getBrickTypeAndHits(char);
          if (details) {
            bricks.push({
              id: `b-${r}-${c}-${Math.random()}`,
              x: sidebarMargin + c * (brickWidth + padding),
              y: topMargin + r * (brickHeight + padding),
              width: brickWidth,
              height: brickHeight,
              type: details.type,
              hits: details.maxHits,
              maxHits: details.maxHits,
              color: details.color,
              value: details.value,
              isDestroyed: false,
            });
          }
        }
      }
    }

    bricksRef.current = bricks;
    powerUpsRef.current = [];
    bulletsRef.current = [];
    particlesRef.current = [];

    // Initialize SINGLE starting ball on top of the paddle
    const paddle = paddleRef.current;
    paddle.x = GAME_WIDTH / 2 - paddle.width / 2;
    paddle.laserCooldown = 0;

    resetBallOnPaddle();

    // Reset paddle size
    activeEffectsRef.current = {
      expand: 0,
      laser: 0,
      sticky: false,
      shield: false,
      fireball: 0,
      shrink: 0,
    };
    setActivePowerUps({ ...activeEffectsRef.current });
  };

  const resetBallOnPaddle = () => {
    const paddle = paddleRef.current;
    const ballId = `ball-${Date.now()}`;
    ballsRef.current = [
      {
        id: ballId,
        x: paddle.x + paddle.width / 2,
        y: paddle.y - 10,
        dx: 0,
        dy: 0,
        radius: 8,
        speed: stage.ballSpeed,
      },
    ];
    stuckBallIdRef.current = ballId;
  };

  // Run when stage updates
  useEffect(() => {
    initStage();
  }, [stage]);

  // Handle keys and mouse movement
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent browser default scrolling behavior for gameplay keys, unless user is typing in a text field
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
        const target = e.target as HTMLElement;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
          // Allow typing normally
        } else {
          e.preventDefault();
        }
      }

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        stateRef.current.isPaddleMovingLeft = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        stateRef.current.isPaddleMovingRight = true;
      } else if (e.key === ' ') {
        // Shoot laser or launch stuck ball - ONLY on Space key now
        launchStuckBall();
        stateRef.current.shootPressed = true;
      } else if (e.key === 'p' || e.key === 'P') {
        if (stateRef.current.gameState === GameState.PLAYING) {
          setGameState(GameState.PAUSED);
        } else if (stateRef.current.gameState === GameState.PAUSED) {
          setGameState(GameState.PLAYING);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        stateRef.current.isPaddleMovingLeft = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        stateRef.current.isPaddleMovingRight = false;
      } else if (e.key === ' ') {
        stateRef.current.shootPressed = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const launchStuckBall = () => {
    if (stuckBallIdRef.current && stateRef.current.gameState === GameState.PLAYING) {
      const ball = ballsRef.current.find(b => b.id === stuckBallIdRef.current);
      if (ball && ball.dx === 0 && ball.dy === 0) {
        // Random slight angle upwards
        const angle = -Math.PI / 3 - Math.random() * (Math.PI / 3); // between -60 and -120 deg
        ball.dx = Math.cos(angle) * ball.speed;
        ball.dy = Math.sin(angle) * ball.speed;
        stuckBallIdRef.current = null;
        audio.playPaddleHit();
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    // Calculate cursor horizontal percentage across the scaled canvas element
    const x = e.clientX - rect.left;
    const scaledX = (x / rect.width) * GAME_WIDTH;
    stateRef.current.mouseX = scaledX;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || e.touches.length === 0) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const scaledX = (x / rect.width) * GAME_WIDTH;
    stateRef.current.touchX = scaledX;
    
    // Auto-launch ball on first drag touch
    if (stuckBallIdRef.current) {
      launchStuckBall();
    }
  };

  const handleCanvasClick = () => {
    if (stateRef.current.gameState === GameState.PLAYING) {
      // Launch ball / shoot laser on mouse click
      launchStuckBall();
      if (activeEffectsRef.current.laser > 0) {
        stateRef.current.shootPressed = true;
        // Turn off after tiny delay so it acts as separate trigger taps
        setTimeout(() => {
          stateRef.current.shootPressed = false;
        }, 120);
      }
    }
  };

  // Laser spawning trigger
  const shootLasers = () => {
    const paddle = paddleRef.current;
    if (paddle.laserCooldown <= 0) {
      audio.playShootLaser();
      bulletsRef.current.push(
        { id: `b-l-${Math.random()}`, x: paddle.x + 10, y: paddle.y - 5, width: 4, height: 12, speed: 7 },
        { id: `b-r-${Math.random()}`, x: paddle.x + paddle.width - 14, y: paddle.y - 5, width: 4, height: 12, speed: 7 }
      );
      paddle.laserCooldown = 22; // frame cooldown
    }
  };

  // Spark Generator
  const createParticles = (x: number, y: number, color: string, count: number = 10) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 4;
      particlesRef.current.push({
        id: `p-${Math.random()}`,
        x,
        y,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
        color,
        size: 2 + Math.random() * 4,
        alpha: 1,
        decay: 0.02 + Math.random() * 0.03,
      });
    }
  };

  // Exploding block Cascade Logic
  const triggerExplosionAt = (boomX: number, boomY: number, power: number = 75) => {
    audio.playBrickDestroy(true);
    createParticles(boomX, boomY, '#ec4899', 30); // purple explosion sparklies
    
    // Scan other bricks inside proximity range of boom
    bricksRef.current.forEach((brick) => {
      if (brick.isDestroyed || brick.type === BrickType.GOLD) return;

      const brickCX = brick.x + brick.width / 2;
      const brickCY = brick.y + brick.height / 2;
      
      const distance = Math.hypot(brickCX - boomX, brickCY - boomY);
      
      if (distance < power) {
        // Hit it!
        brick.hits--;
        if (brick.hits <= 0) {
          brick.isDestroyed = true;
          setScore(prev => prev + brick.value);
          spawnPowerUp(brick.x + brick.width / 2, brick.y + brick.height / 2);
          
          if (brick.type === BrickType.EXPLOSIVE) {
            // Recurse / chain explosion!
            setTimeout(() => {
              triggerExplosionAt(brickCX, brickCY, power);
            }, 80);
          } else {
            createParticles(brick.x + brick.width / 2, brick.y + brick.height / 2, brick.color, 8);
          }
        } else {
          // Cracks visual spark
          createParticles(brickCX, brickCY, brick.color, 4);
        }
      }
    });
  };

  // Power Up Random Spawning
  const spawnPowerUp = (x: number, y: number) => {
    // 18% spawn probability
    if (Math.random() > 0.18) return;

    const powerTypes = [
      PowerUpType.MULTI_BALL,
      PowerUpType.EXPAND,
      PowerUpType.SLOW,
      PowerUpType.LASER,
      PowerUpType.STICKY,
      PowerUpType.SHIELD,
      PowerUpType.EXTRA_LIFE,
    ];

    // Sometimes add a challenging Fast ball or Shrink debuff to randomize arcade mechanics
    if (Math.random() < 0.25) {
      powerTypes.push(PowerUpType.SHRINK, PowerUpType.FAST);
    }

    const chosenType = powerTypes[Math.floor(Math.random() * powerTypes.length)];
    let color = '#3b82f6'; // default blue

    switch (chosenType) {
      case PowerUpType.MULTI_BALL: color = '#a855f7'; break; // purple
      case PowerUpType.EXPAND: color = '#10b981'; break;     // green
      case PowerUpType.SHRINK: color = '#ef4444'; break;     // red
      case PowerUpType.SLOW: color = '#06b6d4'; break;       // cyan
      case PowerUpType.FAST: color = '#f97316'; break;       // orange danger
      case PowerUpType.LASER: color = '#eab308'; break;      // gold electric
      case PowerUpType.STICKY: color = '#ec4899'; break;     // pink
      case PowerUpType.SHIELD: color = '#14b8a6'; break;     // teal
      case PowerUpType.EXTRA_LIFE: color = '#ef4444'; break; // red key
    }

    audio.playPowerUpSpawn();

    powerUpsRef.current.push({
      id: `pw-${Math.random()}`,
      x: x - 10,
      y,
      width: 20,
      height: 20,
      type: chosenType,
      color,
      speed: 2.2,
    });
  };

  // Collect PowerUp Power effects
  const collectPowerUp = (powerUp: PowerUp) => {
    audio.playPowerUpCollect();

    // Trigger visual popup particle effect
    createParticles(powerUp.x + 10, powerUp.y + 10, powerUp.color, 15);

    switch (powerUp.type) {
      case PowerUpType.MULTI_BALL:
        // Duplicate existing balls or supply replacement ball
        const newBalls: Ball[] = [];
        const MAX_BALLS = 16; // Safety cap to avoid extreme exponential performance lag and glitching
        if (ballsRef.current.length < MAX_BALLS) {
          ballsRef.current.forEach((b) => {
            if (ballsRef.current.length + newBalls.length >= MAX_BALLS) return;
            // Add 2 extra diverging balls
            newBalls.push(
              {
                id: `b-extra-${Math.random()}`,
                x: b.x,
                y: b.y,
                dx: b.dx * Math.cos(0.4) - b.dy * Math.sin(0.4),
                dy: b.dx * Math.sin(0.4) + b.dy * Math.cos(0.4),
                radius: b.radius,
                speed: b.speed,
              },
              {
                id: `b-extra-${Math.random()}`,
                x: b.x,
                y: b.y,
                dx: b.dx * Math.cos(-0.4) - b.dy * Math.sin(-0.4),
                dy: b.dx * Math.sin(-0.4) + b.dy * Math.cos(-0.4),
                radius: b.radius,
                speed: b.speed,
              }
            );
          });
        }

        if (ballsRef.current.length === 0) {
          // Safe guard spawns single immediately
          resetBallOnPaddle();
        } else {
          ballsRef.current = [...ballsRef.current, ...newBalls];
        }
        break;

      case PowerUpType.EXPAND:
        activeEffectsRef.current.expand = 450; // ~7.5 seconds
        activeEffectsRef.current.shrink = 0;   // overrides shrink
        paddleRef.current.width = 170;
        break;

      case PowerUpType.SHRINK:
        activeEffectsRef.current.shrink = 450; // ~7.5 seconds
        activeEffectsRef.current.expand = 0;   // overrides expand
        paddleRef.current.width = 80;
        break;

      case PowerUpType.SLOW:
        ballsRef.current.forEach((b) => {
          b.speed = Math.max(3.0, b.speed - 1.2);
          // Scale speeds vector safely
          const magnitude = Math.hypot(b.dx, b.dy);
          if (magnitude > 0.001) {
            b.dx = (b.dx / magnitude) * b.speed;
            b.dy = (b.dy / magnitude) * b.speed;
          } else {
            b.dx = 0;
            b.dy = -b.speed;
          }
        });
        break;

      case PowerUpType.FAST:
        ballsRef.current.forEach((b) => {
          b.speed = Math.min(9.5, b.speed + 1.2);
          const magnitude = Math.hypot(b.dx, b.dy);
          if (magnitude > 0.001) {
            b.dx = (b.dx / magnitude) * b.speed;
            b.dy = (b.dy / magnitude) * b.speed;
          } else {
            b.dx = 0;
            b.dy = -b.speed;
          }
        });
        break;

      case PowerUpType.LASER:
        activeEffectsRef.current.laser = 450; // Active for 7.5s (450 frames)
        break;

      case PowerUpType.STICKY:
        activeEffectsRef.current.sticky = true;
        break;

      case PowerUpType.SHIELD:
        activeEffectsRef.current.shield = true;
        break;

      case PowerUpType.EXTRA_LIFE:
        setLives(prev => prev + 1);
        break;
    }

    // Refresh active powerup React state visual meters
    setActivePowerUps({ ...activeEffectsRef.current });
  };

  // The Big Game loop
  useEffect(() => {
    let animationFrameId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const gameLoop = () => {
      if (stateRef.current.gameState === GameState.PLAYING) {
        updatePhysics();
      }
      renderGame(ctx);
      animationFrameId = requestAnimationFrame(gameLoop);
    };

    // Update Physics Frame
    const updatePhysics = () => {
      const paddle = paddleRef.current;

      // 1. Move Paddle via Input
      // Keyboard-driven smooth velocity movement
      const acceleration = 1.4;
      const friction = 0.82;
      const maxSpeed = 15;

      if (paddle.vx === undefined) {
        paddle.vx = 0;
      }

      if (stateRef.current.isPaddleMovingLeft) {
        paddle.vx = Math.max(-maxSpeed, paddle.vx - acceleration);
        stateRef.current.touchX = undefined;
      } else if (stateRef.current.isPaddleMovingRight) {
        paddle.vx = Math.min(maxSpeed, paddle.vx + acceleration);
        stateRef.current.touchX = undefined;
      } else {
        paddle.vx *= friction;
        if (Math.abs(paddle.vx) < 0.1) {
          paddle.vx = 0;
        }
      }

      paddle.x += paddle.vx;

      // Mobile Touch controls fallback
      if (stateRef.current.touchX !== undefined) {
        const targetX = stateRef.current.touchX - paddle.width / 2;
        paddle.x += (targetX - paddle.x) * 0.25;
      }

      // Constrain paddle within boundaries
      if (paddle.x < 10) paddle.x = 10;
      if (paddle.x + paddle.width > GAME_WIDTH - 10) {
        paddle.x = GAME_WIDTH - 10 - paddle.width;
      }

      // 2. Handle active timed effects depletion
      let needsStateUpdate = false;
      if (activeEffectsRef.current.expand > 0) {
        const prevSec = Math.ceil(activeEffectsRef.current.expand / 60);
        activeEffectsRef.current.expand--;
        const currentSec = Math.ceil(activeEffectsRef.current.expand / 60);
        if (activeEffectsRef.current.expand <= 0) {
          paddle.width = 120; // Revert standard paddle width
          needsStateUpdate = true;
        } else if (prevSec !== currentSec) {
          needsStateUpdate = true;
        }
      }
      if (activeEffectsRef.current.shrink > 0) {
        const prevSec = Math.ceil(activeEffectsRef.current.shrink / 60);
        activeEffectsRef.current.shrink--;
        const currentSec = Math.ceil(activeEffectsRef.current.shrink / 60);
        if (activeEffectsRef.current.shrink <= 0) {
          paddle.width = 120; // Revert standard paddle width
          needsStateUpdate = true;
        } else if (prevSec !== currentSec) {
          needsStateUpdate = true;
        }
      }
      if (activeEffectsRef.current.laser > 0) {
        const prevSec = Math.ceil(activeEffectsRef.current.laser / 60);
        activeEffectsRef.current.laser--;
        const currentSec = Math.ceil(activeEffectsRef.current.laser / 60);
        if (activeEffectsRef.current.laser <= 0) {
          needsStateUpdate = true;
        } else if (prevSec !== currentSec) {
          needsStateUpdate = true;
        }
      }
      if (needsStateUpdate) {
        setActivePowerUps({ ...activeEffectsRef.current });
      }

      // Decrement laser gun trigger timer
      if (paddle.laserCooldown > 0) {
        paddle.laserCooldown--;
      }

      // Shoot automated if holding mouse click or pressing space with lasers active
      if (activeEffectsRef.current.laser > 0 && stateRef.current.shootPressed) {
        shootLasers();
      }

      // 3. Move Laser Bullets
      const bullets = bulletsRef.current;
      for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];
        bullet.y -= bullet.speed;

        // Bullets vs Bricks Collision
        let bulletDestroyed = false;
        const bricks = bricksRef.current;
        for (let j = 0; j < bricks.length; j++) {
          const brick = bricks[j];
          if (brick.isDestroyed) continue;

          if (
            bullet.x < brick.x + brick.width &&
            bullet.x + bullet.width > brick.x &&
            bullet.y < brick.y + brick.height &&
            bullet.y + bullet.height > brick.y
          ) {
            // Collision!
            bulletDestroyed = true;
            if (brick.type !== BrickType.GOLD) {
              brick.hits--;
              audio.playBrickHit(brick.hits);
              if (brick.hits <= 0) {
                brick.isDestroyed = true;
                setScore(s => s + brick.value);
                createParticles(brick.x + brick.width / 2, brick.y + brick.height / 2, brick.color, 12);
                spawnPowerUp(brick.x + brick.width / 2, brick.y + brick.height / 2);

                if (brick.type === BrickType.EXPLOSIVE) {
                  triggerExplosionAt(brick.x + brick.width / 2, brick.y + brick.height / 2);
                }
              } else {
                // Cracks/sparks
                createParticles(bullet.x, bullet.y, brick.color, 4);
              }
            } else {
              // Gold brick withstands laser hits with hard sparks
              createParticles(bullet.x, bullet.y, '#facc15', 3);
            }
            break;
          }
        }

        if (bulletDestroyed || bullet.y < 0) {
          bullets.splice(i, 1);
        }
      }

      // 4. Move Balls and Handle collisions
      const balls = ballsRef.current;
      for (let i = balls.length - 1; i >= 0; i--) {
        const ball = balls[i];

        // If ball is stuck on paddle, anchor it to paddle center
        if (ball.id === stuckBallIdRef.current) {
          ball.x = paddle.x + paddle.width / 2;
          ball.y = paddle.y - ball.radius;
          continue;
        }

        ball.x += ball.dx;
        ball.y += ball.dy;

        // Left/Right walls rebound with snappy sound and tiny visual sparkles
        if (ball.x - ball.radius < 10) {
          ball.x = 10 + ball.radius;
          ball.dx = -ball.dx;
          audio.playWallBounce();
          createParticles(ball.x - ball.radius, ball.y, 'rgba(255, 255, 255, 0.3)', 3);
        } else if (ball.x + ball.radius > GAME_WIDTH - 10) {
          ball.x = GAME_WIDTH - 10 - ball.radius;
          ball.dx = -ball.dx;
          audio.playWallBounce();
          createParticles(ball.x + ball.radius, ball.y, 'rgba(255, 255, 255, 0.3)', 3);
        }

        // Top wall rebound
        if (ball.y - ball.radius < 10) {
          ball.y = 10 + ball.radius;
          ball.dy = -ball.dy;
          audio.playWallBounce();
          createParticles(ball.x, ball.y - ball.radius, 'rgba(255, 255, 255, 0.3)', 3);
        }

        // Bottom wall trigger (Loss or shield rescue)
        if (ball.y + ball.radius > GAME_HEIGHT) {
          if (activeEffectsRef.current.shield) {
            // Shield triggers to rescue!
            activeEffectsRef.current.shield = false;
            setActivePowerUps(prev => ({ ...prev, shield: false }));
            ball.dy = -Math.abs(ball.dy);
            ball.y = paddle.y - 12; // bounce upwards
            audio.playPaddleHit();
            createParticles(ball.x, GAME_HEIGHT - 10, '#14b8a6', 20); // teal shield spark explosion
          } else {
            // Drop ball
            balls.splice(i, 1);
            if (balls.length === 0) {
              // Dead! Handle lives
              audio.playBallLost();
              const remainingLives = stateRef.current.lives - 1;
              setLives(remainingLives);

              if (remainingLives <= 0) {
                // Terminate game
                audio.playGameOver();
                setGameState(GameState.GAME_OVER);
                onGameOver();
              } else {
                // Spawn fresh ball on top paddle
                resetBallOnPaddle();
              }
            }
            continue;
          }
        }

        // Ball VS Paddle rebound
        if (
          ball.x + ball.radius > paddle.x &&
          ball.x - ball.radius < paddle.x + paddle.width &&
          ball.y + ball.radius > paddle.y &&
          ball.y - ball.radius < paddle.y + paddle.height
        ) {
          // Verify vertical path is heading down
          if (ball.dy > 0) {
            // Under spring/elastic powerup, trigger a gorgeous splash of high-action pink particles and bonus score!
            if (activeEffectsRef.current.sticky) {
              createParticles(ball.x, paddle.y, '#ec4899', 16);
              setScore(s => s + 15);
            }

            audio.playPaddleHit();

            // Calculate exact landing relative position to steer the ball direction
            const relativeIntersectX = (paddle.x + paddle.width / 2) - ball.x;
            const normalizedIntersectX = relativeIntersectX / (paddle.width / 2); // between -1 and 1
            const bounceAngle = (normalizedIntersectX * Math.PI) / 3.2; // max ~56 degrees angle deflection

            ball.dx = -Math.sin(bounceAngle) * ball.speed;
            ball.dy = -Math.cos(bounceAngle) * ball.speed;
            
            // Add custom paddle velocity influence to make the bounce feel highly sprightly and responsive!
            if (paddle.vx !== undefined && Math.abs(paddle.vx) > 0) {
              ball.dx += paddle.vx * 0.35;
              
              // Normalize to prevent ball from losing its standard core stage velocity or going too extreme
              const magnitude = Math.hypot(ball.dx, ball.dy);
              if (magnitude > 0) {
                ball.dx = (ball.dx / magnitude) * ball.speed;
                ball.dy = (ball.dy / magnitude) * ball.speed;
              }
            }

            // Safe guard to prevent immediate horizontal locks
            if (Math.abs(ball.dy) < 1.8) {
              ball.dy = ball.dy < 0 ? -1.8 : 1.8;
              
              // Normalize velocity magnitudes again
              const magnitude = Math.hypot(ball.dx, ball.dy);
              if (magnitude > 0) {
                ball.dx = (ball.dx / magnitude) * ball.speed;
                ball.dy = (ball.dy / magnitude) * ball.speed;
              }
            }

            // Reposition ball top of paddle to avoid glitchy double overlaps
            ball.y = paddle.y - ball.radius;
          }
        }

        // Ball VS Bricks Collision physics
        const bricks = bricksRef.current;
        for (let j = 0; j < bricks.length; j++) {
          const brick = bricks[j];
          if (brick.isDestroyed) continue;

          // Simple AABB vs Circle collision check
          const closestX = Math.max(brick.x, Math.min(ball.x, brick.x + brick.width));
          const closestY = Math.max(brick.y, Math.min(ball.y, brick.y + brick.height));

          const distanceX = ball.x - closestX;
          const distanceY = ball.y - closestY;
          const distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);

          if (distanceSquared < (ball.radius * ball.radius)) {
            // Hit! Trigger damage
            let damaged = false;

            if (brick.type !== BrickType.GOLD) {
              brick.hits--;
              damaged = true;
              audio.playBrickHit(brick.hits);

              if (brick.hits <= 0) {
                brick.isDestroyed = true;
                setScore(s => s + brick.value);
                createParticles(brick.x + brick.width / 2, brick.y + brick.height / 2, brick.color, 15);
                spawnPowerUp(brick.x + brick.width / 2, brick.y + brick.height / 2);

                if (brick.type === BrickType.EXPLOSIVE) {
                  triggerExplosionAt(brick.x + brick.width / 2, brick.y + brick.height / 2);
                }
              } else {
                createParticles(closestX, closestY, brick.color, 5);
              }
            } else {
              // Golden metal block clinks
              audio.playBrickHit(5);
              createParticles(closestX, closestY, '#facc15', 4);
            }

            // Normal reflection logic
            // Check which edge we collided with
            const fromLeft = ball.x < brick.x;
            const fromRight = ball.x > brick.x + brick.width;
            const fromTop = ball.y < brick.y;
            const fromBottom = ball.y > brick.y + brick.height;

            if (fromLeft || fromRight) {
              ball.dx = -ball.dx;
              // Reposition safely outside
              ball.x = fromLeft ? brick.x - ball.radius : brick.x + brick.width + ball.radius;
            } else if (fromTop || fromBottom) {
              ball.dy = -ball.dy;
              ball.y = fromTop ? brick.y - ball.radius : brick.y + brick.height + ball.radius;
            } else {
              // Fallback default invert vertical
              ball.dy = -ball.dy;
            }

            break; // Stop checking other bricks for this ball on this frame
          }
        }
      }

      // 5. Move and Collect PowerUps
      const powerUps = powerUpsRef.current;
      for (let i = powerUps.length - 1; i >= 0; i--) {
        const pw = powerUps[i];
        pw.y += pw.speed;

        // Check catch by Paddle
        if (
          pw.x + pw.width > paddle.x &&
          pw.x < paddle.x + paddle.width &&
          pw.y + pw.height > paddle.y &&
          pw.y < paddle.y + paddle.height
        ) {
          collectPowerUp(pw);
          powerUps.splice(i, 1);
          continue;
        }

        // Drop below screen boundary
        if (pw.y > GAME_HEIGHT) {
          powerUps.splice(i, 1);
        }
      }

      // 6. Update Particle systems
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.dx;
        p.y += p.dy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
        }
      }

      // 7. Check Stage Cleared condition
      // A stage is cleared if all breakable blocks (non-GOLD) are destroyed
      const remainingBreakable = bricksRef.current.filter(b => !b.isDestroyed && b.type !== BrickType.GOLD);
      if (remainingBreakable.length === 0 && bricksRef.current.length > 0) {
        audio.playStageClear();
        setGameState(GameState.STAGE_CLEAR);
        onStageClear();
      }
    };

    // Frame Draw Renders
    const renderGame = (c: CanvasRenderingContext2D) => {
      // Clear entire board
      c.fillStyle = '#050508';
      c.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      // Draw Grid Wall Outline retro aesthetics
      c.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      c.lineWidth = 1.5;
      c.strokeRect(10, 10, GAME_WIDTH - 20, GAME_HEIGHT - 10);

      // Draw Laser Shield Line at bottom
      if (activeEffectsRef.current.shield) {
        c.strokeStyle = '#14b8a6';
        c.lineWidth = 4;
        c.shadowColor = '#14b8a6';
        c.shadowBlur = 10;
        c.beginPath();
        c.moveTo(10, GAME_HEIGHT - 10);
        c.lineTo(GAME_WIDTH - 10, GAME_HEIGHT - 10);
        c.stroke();
        
        // Reset path shadows
        c.shadowBlur = 0;
      }

      // Draw bricks
      const bricks = bricksRef.current;
      bricks.forEach((brick) => {
        if (brick.isDestroyed) return;

        // Flat fill color
        c.fillStyle = brick.color;
        c.fillRect(brick.x, brick.y, brick.width, brick.height);

        // Highlight top boundary edge
        c.fillStyle = 'rgba(255, 255, 255, 0.25)';
        c.fillRect(brick.x, brick.y, brick.width, 3);

        // Dark shadow bottom edge
        c.fillStyle = 'rgba(0, 0, 0, 0.45)';
        c.fillRect(brick.x, brick.y + brick.height - 3, brick.width, 3);

        // Render dynamic crumbling / weathering ("ボロボロ") based on current health level
        if (brick.hits < brick.maxHits) {
          const rng = getSeededRandom(brick.id);
          const damageLevel = brick.maxHits - brick.hits;

          if (damageLevel === 1) {
            // Level 1 Damage: Single jagged crack + 1 chipped corner + 1 small edge bite
            drawJaggedCrack(c, brick.x, brick.y, brick.width, brick.height, rng);
            
            const corner = Math.floor(rng() * 4);
            const cornerSizeX = 8 + rng() * 6;
            const cornerSizeY = 6 + rng() * 4;
            drawJaggedCorner(c, brick.x, brick.y, brick.width, brick.height, corner, cornerSizeX, cornerSizeY, rng);

            const edge = Math.floor(rng() * 4);
            const edgeSize = 4 + rng() * 3;
            drawJaggedEdge(c, brick.x, brick.y, brick.width, brick.height, edge, edgeSize, rng);
          } else if (damageLevel >= 2) {
            // Level 2+ Damage: Massive spiderweb crack lines + 2 to 3 severely chipped corners + 2 edge bites + internal crumbly holes
            drawJaggedCrack(c, brick.x, brick.y, brick.width, brick.height, rng);
            drawJaggedCrack(c, brick.x, brick.y, brick.width, brick.height, rng);

            // Severely chip off 3 of the 4 corners
            const allCorners = [0, 1, 2, 3].sort(() => rng() - 0.5);
            const cornersToChip = allCorners.slice(0, 3);
            cornersToChip.forEach((cr) => {
              const cornerSizeX = 14 + rng() * 8;
              const cornerSizeY = 10 + rng() * 5;
              drawJaggedCorner(c, brick.x, brick.y, brick.width, brick.height, cr, cornerSizeX, cornerSizeY, rng);
            });

            // Deeply chip off 2 random edges
            const allEdges = [0, 1, 2, 3].sort(() => rng() - 0.5);
            const edgesToChip = allEdges.slice(0, 2);
            edgesToChip.forEach((ed) => {
              const edgeSize = 6 + rng() * 4;
              drawJaggedEdge(c, brick.x, brick.y, brick.width, brick.height, ed, edgeSize, rng);
            });

            // Draw internal crumbly empty hollows/holes in the brick
            const numHoles = 1 + Math.floor(rng() * 2);
            for (let h = 0; h < numHoles; h++) {
              const holeSize = 3.5 + rng() * 4;
              drawInternalHole(c, brick.x, brick.y, brick.width, brick.height, holeSize, rng);
            }
          }
        }

        // Draw special symbol overlays for EXPLOSIVE or GOLD bricks
        if (brick.type === BrickType.EXPLOSIVE) {
          c.fillStyle = '#ffffff';
          c.font = 'bold 11px monospace';
          c.textAlign = 'center';
          c.fillText('✦', brick.x + brick.width / 2, brick.y + brick.height / 2 + 4);
        } else if (brick.type === BrickType.GOLD) {
          c.fillStyle = '#fef08a'; // hyper gold reflection core
          c.fillRect(brick.x + brick.width / 4, brick.y + 4, brick.width / 2, brick.height - 8);
        }
      });

      // Draw Laser Bullets
      const bullets = bulletsRef.current;
      bullets.forEach((bullet) => {
        c.fillStyle = '#f87171'; // Neon red bolts
        c.shadowColor = '#f87171';
        c.shadowBlur = 8;
        c.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        c.shadowBlur = 0; // reset
      });

      // Draw PowerUps Capsule
      const powerUps = powerUpsRef.current;
      powerUps.forEach((pw) => {
        // Glowing Neon Pill capsule
        c.fillStyle = pw.color;
        c.shadowColor = pw.color;
        c.shadowBlur = 10;
        
        c.beginPath();
        c.roundRect(pw.x, pw.y, pw.width, pw.height, 10);
        c.fill();
        
        c.shadowBlur = 0;

        // Label initial representing type
        c.fillStyle = '#0a0f1d';
        c.font = 'bold 9px Arial';
        c.textAlign = 'center';
        let label = '?';
        switch (pw.type) {
          case PowerUpType.MULTI_BALL: label = '3B'; break;
          case PowerUpType.EXPAND: label = '↔'; break;
          case PowerUpType.SHRINK: label = '→←'; break;
          case PowerUpType.SLOW: label = 'S'; break;
          case PowerUpType.FAST: label = 'F'; break;
          case PowerUpType.LASER: label = 'L'; break;
          case PowerUpType.STICKY: label = 'M'; break;
          case PowerUpType.SHIELD: label = '⛨'; break;
          case PowerUpType.EXTRA_LIFE: label = '❤'; break;
        }
        c.fillText(label, pw.x + pw.width / 2, pw.y + pw.height / 2 + 3);
      });

      // Draw Paddle
      const paddle = paddleRef.current;
      c.fillStyle = paddle.color;
      
      // Rounded futuristic capsule paddle
      c.beginPath();
      c.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 6);
      c.fill();

      // Side caps details for laser turrets if LASER powerup active
      if (activeEffectsRef.current.laser > 0) {
        c.fillStyle = '#eab308'; // Glowing ammo yellow
        c.fillRect(paddle.x + 8, paddle.y - 4, 6, 4);
        c.fillRect(paddle.x + paddle.width - 14, paddle.y - 4, 6, 4);
      }

      // Grid reflection highlight
      c.fillStyle = 'rgba(255, 255, 255, 0.25)';
      c.fillRect(paddle.x + 4, paddle.y + 2, paddle.width - 8, 3);

      // Draw Balls
      const balls = ballsRef.current;
      balls.forEach((ball) => {
        // Shiny glowing metallic spherical colors
        const gradient = c.createRadialGradient(
          ball.x - 2, ball.y - 2, 1,
          ball.x, ball.y, ball.radius
        );
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.4, '#e2e8f0');
        gradient.addColorStop(1, '#64748b');

        c.fillStyle = gradient;
        
        // Dynamic Fireball visual sparks
        if (activeEffectsRef.current.sticky) {
          // Magnetized visual halo
          c.shadowColor = '#ec4899';
          c.shadowBlur = 10;
        }

        c.beginPath();
        c.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;

        // Sticky visual line highlight for direction when stuck
        if (ball.id === stuckBallIdRef.current) {
          c.strokeStyle = '#f43f5e';
          c.lineWidth = 1;
          c.setLineDash([4, 2]);
          c.beginPath();
          c.moveTo(ball.x, ball.y);
          c.lineTo(ball.x, ball.y - 40);
          c.stroke();
          c.setLineDash([]); // clear
        }
      });

      // Draw Particles
      const particles = particlesRef.current;
      particles.forEach((p) => {
        c.fillStyle = `rgba(${hexToRgb(p.color)}, ${p.alpha})`;
        c.fillRect(p.x, p.y, p.size, p.size);
      });

      // HUD & Overlay messaging for starts, pauses, or over
      if (stateRef.current.gameState === GameState.PAUSED) {
        c.fillStyle = 'rgba(5, 5, 8, 0.82)';
        c.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        c.fillStyle = '#a78bfa';
        c.font = 'bold 22px sans-serif';
        c.textAlign = 'center';
        c.fillText('PAUSE [ 一時停止中 ]', GAME_WIDTH / 2, GAME_HEIGHT / 2);
        c.font = '12px sans-serif';
        c.fillStyle = '#94a3b8';
        c.fillText('Pキーまたは再開ボタンでゲームに戻ります', GAME_WIDTH / 2, GAME_HEIGHT / 2 + 35);
      }
    };

    // Helper hex to rgb convert
    const hexToRgb = (hex: string) => {
      const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
      const normalizedHex = hex.replace(shorthandRegex, (_, r, g, b) => r + r + g + g + b + b);
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(normalizedHex);
      return result 
        ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
        : '255, 255, 255';
    };

    // Only initialize the stage elements if none are currently loaded.
    // This prevents the pausing, resuming, or score-updates from resetting block states
    if (bricksRef.current.length === 0) {
      initStage();
    }
    gameLoop();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [stage, gameState]);

  // Re-start and Reset current stage completely
  const handleRestart = () => {
    audio.playPaddleHit();
    setScore(0);
    setLives(3);
    setGameState(GameState.PLAYING);
    initStage();
  };

  // Exit game and go back to home screen
  const handleGoHome = () => {
    audio.playPaddleHit();
    setGameState(GameState.START);
  };

  // Handle manual game pause toggling
  const handleTogglePause = () => {
    if (gameState === GameState.PLAYING) {
      setGameState(GameState.PAUSED);
    } else if (gameState === GameState.PAUSED) {
      setGameState(GameState.PLAYING);
    }
  };

  const toggleSoundState = () => {
    const nextState = audio.toggleSound();
    setSoundOn(nextState);
  };

  return (
    <div ref={containerRef} className="flex flex-col items-center w-full">
      {/* Sound Controller & Quick Pause Header */}
      <div className="flex flex-wrap items-center justify-between w-full mb-4 bg-white/[0.03] backdrop-blur-md p-3 rounded-2xl border border-white/10 shadow-md">
        <div className="flex items-center gap-3">
          <button
            onClick={toggleSoundState}
            id="toggle-sound-btn"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition text-zinc-400 hover:text-purple-400 cursor-pointer"
            title="サウンド切替"
          >
            {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          
          <button
            onClick={() => setShowHowTo(!showHowTo)}
            id="show-how-to-btn"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition text-xs text-zinc-300 font-sans cursor-pointer"
          >
            <HelpCircle size={14} className="text-blue-400" />
            <span>操作方法</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={handleGoHome}
            id="go-home-btn"
            className="flex items-center gap-1 py-1.5 px-2 sm:px-3 bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white rounded-xl text-[10px] sm:text-xs font-sans font-semibold transition cursor-pointer"
            title="ホームに戻る"
          >
            <Home size={12} className="text-zinc-400" />
            <span>HOME</span>
          </button>

          <button
            onClick={handleRestart}
            id="restart-game-btn"
            className="flex items-center gap-1 py-1.5 px-2 sm:px-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 hover:text-rose-100 rounded-xl text-[10px] sm:text-xs font-sans font-semibold transition cursor-pointer"
            title="リスタートする"
          >
            <RefreshCw size={12} className="text-rose-400" />
            <span>RESTART</span>
          </button>

          {gameState === GameState.PLAYING && (
            <button
              onClick={handleTogglePause}
              id="pause-btn"
              className="flex items-center gap-1 py-1.5 px-2 sm:px-3 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 text-purple-300 rounded-xl text-[10px] sm:text-xs font-sans font-semibold transition cursor-pointer"
            >
              <Pause size={12} />
              <span>PAUSE</span>
            </button>
          )}

          {gameState === GameState.PAUSED && (
            <button
              onClick={handleTogglePause}
              id="resume-btn"
              className="flex items-center gap-1 py-1.5 px-2 sm:px-3 bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/20 text-teal-300 rounded-xl text-[10px] sm:text-xs font-sans font-semibold transition animate-pulse cursor-pointer"
            >
              <Play size={12} />
              <span>RESUME</span>
            </button>
          )}
        </div>
      </div>

      {showHowTo && (
        <div className="w-full bg-white/[0.04] backdrop-blur-md border border-white/10 p-5 rounded-3xl mb-4 text-zinc-300 text-xs leading-relaxed font-sans shadow-lg font-sans">
          <p className="font-bold text-blue-400 mb-2 text-[13px] font-sans">【ゲームの操作方法】</p>
          <ul className="list-disc pl-5 space-y-1.5 text-zinc-400 font-sans">
            <li><strong>パドル操作（PC・キーボード）:</strong> <strong>[A][D]キー</strong> または <strong>左右矢印キー</strong> でパドルを左右に動かします。</li>
            <li><strong>ボール射出・シューティング:</strong> <strong>[Space]キー</strong> でボールを射出。クリックでもレーザー連射（獲得時）や射出が可能です。</li>
            <li><strong>一時停止:</strong> <strong>[P]キー</strong>、または右上のボタンで一時停止と再開をトグルします。</li>
            <li><strong>タッチ操作（スマホ・タブレット等）:</strong> 画面を左右にドラッグしてパドルを操作できます。</li>
          </ul>
        </div>
      )}

      {/* Main Game Screen Board */}
      <div className="relative border border-white/10 rounded-[24px] overflow-hidden bg-white/[0.02] backdrop-blur-xl w-full flex items-center justify-center shadow-2xl">
        <canvas
          ref={canvasRef}
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          onMouseMove={handleMouseMove}
          onTouchMove={handleTouchMove}
          onClick={handleCanvasClick}
          className="w-full aspect-[80/55] cursor-none block shadow-[0_4px_30px_rgba(0,0,0,0.6)]"
          id="game-board-canvas"
        />

        {/* Floating Indicator Panel for active powerups */}
        <div className="absolute top-4 left-6 flex flex-col gap-2 pointer-events-none font-sans">
          {activePowerUps.expand > 0 && (
            <div className="flex items-center gap-2 bg-emerald-500/10 backdrop-blur-md border border-emerald-500/20 px-3 py-1.5 rounded-xl text-[10px] text-emerald-300 animate-pulse shadow-md">
              <Zap size={11} className="text-emerald-400" />
              <span>パドル拡大 (WIDE PADDLE): {Math.ceil(activePowerUps.expand / 60)}s</span>
            </div>
          )}
          {activePowerUps.shrink > 0 && (
            <div className="flex items-center gap-2 bg-red-500/10 backdrop-blur-md border border-red-500/20 px-3 py-1.5 rounded-xl text-[10px] text-red-300 animate-pulse shadow-md">
              <Zap size={11} className="text-red-400" />
              <span>パドル縮小 (NARROW PADDLE): {Math.ceil(activePowerUps.shrink / 60)}s</span>
            </div>
          )}
          {activePowerUps.laser > 0 && (
            <div className="flex items-center gap-2 bg-purple-500/10 backdrop-blur-md border border-purple-500/20 px-3 py-1.5 rounded-xl text-[10px] text-purple-300 animate-pulse shadow-md">
              <Zap size={11} className="text-purple-400" />
              <span>レーザー連射 (LASER WEAPON): {Math.ceil(activePowerUps.laser / 60)}s</span>
            </div>
          )}
          {activePowerUps.sticky && (
            <div className="flex items-center gap-2 bg-pink-500/10 backdrop-blur-md border border-pink-500/20 px-3 py-1.5 rounded-xl text-[10px] text-pink-300 shadow-md">
              <Flame size={11} className="text-pink-400" />
              <span>スプリングパドル (SPRINGY PADDLE): 永続</span>
            </div>
          )}
          {activePowerUps.shield && (
            <div className="flex items-center gap-2 bg-teal-500/10 backdrop-blur-md border border-teal-500/20 px-3 py-1.5 rounded-xl text-[10px] text-teal-300 shadow-md">
              <ShieldAlert size={11} className="text-teal-400" />
              <span>ボトムシールド (SAFETY BARRIER): 1回のみ保護</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
