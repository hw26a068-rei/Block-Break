/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Stage, BrickType } from '../types';

export const STAGES: Stage[] = [
  {
    stageNumber: 1,
    name: 'CLASSIC RECTANGLE',
    gridRows: 5,
    gridCols: 10,
    ballSpeed: 4.5,
    description: '基本のステージ。ボールのスピードに慣れよう！',
    brickLayout: [
      'N', 'N', 'N', 'N', 'N', 'N', 'N', 'N', 'N', 'N',
      'M', 'M', 'M', 'M', 'M', 'M', 'M', 'M', 'M', 'M',
      'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H',
      'E', '.', '.', '.', '.', '.', '.', '.', '.', 'E',
      '.', '.', '.', '.', '.', '.', '.', '.', '.', '.',
    ],
  },
  {
    stageNumber: 2,
    name: 'SPACE INVADER',
    gridRows: 7,
    gridCols: 10,
    ballSpeed: 5.0,
    description: 'インベーダー現る！爆発ブロックを巻き込んで一網打尽に。',
    brickLayout: [
      '.', '.', 'H', '.', '.', '.', '.', 'H', '.', '.',
      '.', '.', '.', 'H', '.', '.', 'H', '.', '.', '.',
      '.', 'M', 'M', 'E', 'M', 'M', 'E', 'M', 'M', '.',
      'N', 'N', 'N', 'N', 'G', 'G', 'N', 'N', 'N', 'N',
      'H', 'H', '.', 'H', 'H', 'H', 'H', '.', 'H', 'H',
      'H', '.', '.', '.', '.', '.', '.', '.', '.', 'H',
      '.', 'E', '.', '.', '.', '.', '.', '.', 'E', '.',
    ],
  },
  {
    stageNumber: 3,
    name: 'PYRAMID VAULT',
    gridRows: 7,
    gridCols: 11,
    ballSpeed: 5.5,
    description: 'ピラミッド状に重なり合った強固なブロック群。',
    brickLayout: [
      '.', '.', '.', '.', '.', 'G', '.', '.', '.', '.', '.',
      '.', '.', '.', '.', 'H', 'E', 'H', '.', '.', '.', '.',
      '.', '.', '.', 'H', 'M', 'M', 'M', 'H', '.', '.', '.',
      '.', '.', 'H', 'M', 'N', 'N', 'N', 'M', 'H', '.', '.',
      '.', 'H', 'M', 'N', '.', 'E', '.', 'N', 'M', 'H', '.',
      'H', 'M', 'N', '.', '.', 'G', '.', '.', 'N', 'M', 'H',
      'E', '.', '.', '.', '.', 'G', '.', '.', '.', '.', 'E',
    ],
  },
  {
    stageNumber: 4,
    name: 'CHEVRON STREAK',
    gridRows: 6,
    gridCols: 10,
    ballSpeed: 6.0,
    description: 'V字のパターン。斜めからの反射角をうまく計算しよう。',
    brickLayout: [
      'G', '.', '.', '.', '.', '.', '.', '.', '.', 'G',
      'M', 'H', '.', '.', '.', '.', '.', '.', 'H', 'M',
      '.', 'M', 'H', 'E', '.', '.', 'E', 'H', 'M', '.',
      '.', '.', 'M', 'H', 'N', 'N', 'H', 'M', '.', '.',
      '.', '.', '.', 'M', 'H', 'H', 'M', '.', '.', '.',
      '.', '.', '.', '.', 'E', 'E', '.', '.', '.', '.',
    ],
  },
  {
    stageNumber: 5,
    name: 'MINEFIELD CROSS',
    gridRows: 7,
    gridCols: 12,
    ballSpeed: 6.5,
    description: '爆発物が大量に配置された超危険地帯！連鎖反応を楽しもう！',
    brickLayout: [
      'E', '.', 'N', 'N', 'N', 'E', 'E', 'N', 'N', 'N', '.', 'E',
      '.', 'E', '.', 'H', '.', 'G', 'G', '.', 'H', '.', 'E', '.',
      'N', '.', 'E', '.', 'H', 'M', 'M', 'H', '.', 'E', '.', 'N',
      'N', 'H', '.', 'E', '.', 'N', 'N', '.', 'E', '.', 'H', 'N',
      'N', '.', 'E', '.', 'H', 'M', 'M', 'H', '.', 'E', '.', 'N',
      '.', 'E', '.', 'H', '.', 'G', 'G', '.', 'H', '.', 'E', '.',
      'E', '.', 'N', 'N', 'N', 'E', 'E', 'N', 'N', 'N', '.', 'E',
    ],
  },
  {
    stageNumber: 6,
    name: 'METALLIC FORTRESS',
    gridRows: 8,
    gridCols: 12,
    ballSpeed: 7.0,
    description: '最終防衛要塞。タフなゴールドブロックに囲まれたコアを壊せ！',
    brickLayout: [
      'G', 'G', 'H', 'M', 'E', 'E', 'E', 'E', 'M', 'H', 'G', 'G',
      'G', 'H', 'H', 'H', 'M', 'E', 'E', 'M', 'H', 'H', 'H', 'G',
      'G', 'H', '.', '.', '.', '.', '.', '.', '.', '.', 'H', 'G',
      'G', 'M', '.', 'E', 'E', 'E', 'E', 'E', 'E', '.', 'M', 'G',
      'G', 'M', '.', 'E', 'N', 'N', 'N', 'N', 'E', '.', 'M', 'G',
      'G', 'H', '.', '.', '.', '.', '.', '.', '.', '.', 'H', 'G',
      'G', 'H', 'H', 'H', 'M', 'E', 'E', 'M', 'H', 'H', 'H', 'G',
      'G', 'G', 'H', 'M', 'E', 'N', 'N', 'E', 'M', 'H', 'G', 'G',
    ],
  },
];

export const getBrickTypeAndHits = (char: string): { type: BrickType, maxHits: number, color: string, value: number } | null => {
  switch (char) {
    case 'N':
      return { type: BrickType.NORMAL, maxHits: 1, color: '#f87171', value: 100 }; // Light Red / Ruby
    case 'M':
      return { type: BrickType.MEDIUM, maxHits: 2, color: '#fb923c', value: 200 }; // Orange / Amber
    case 'H':
      return { type: BrickType.HARD, maxHits: 3, color: '#38bdf8', value: 400 }; // Cyan / Sapphire
    case 'G':
      return { type: BrickType.GOLD, maxHits: 5, color: '#facc15', value: 800 }; // Yellow / Golden Gold
    case 'E':
      return { type: BrickType.EXPLOSIVE, maxHits: 1, color: '#c084fc', value: 300 }; // Purple / Plasma Amethyst
    default:
      return null;
  }
};
