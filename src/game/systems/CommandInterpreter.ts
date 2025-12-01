/**
 * 指令解析器
 * 將使用者程式碼的輸出轉換為遊戲指令佇列
 */

import type { GameCommand } from '../scenes/LevelScene';

// 指令模式匹配
const COMMAND_PATTERNS = {
  moveForward: /向前走\s*(\d+)\s*步/,
  turnLeft: /向左轉/,
  turnRight: /向右轉/,
  collect: /收集/,
  attack: /攻擊/,
};

/**
 * 解析程式執行輸出，轉換為遊戲指令
 * @param output 程式執行的輸出字串
 * @returns 遊戲指令陣列
 */
export function parseCommands(output: string): GameCommand[] {
  if (!output || typeof output !== 'string') {
    return [];
  }

  const commands: GameCommand[] = [];
  const lines = output.split('\n').filter(line => line.trim());

  for (const line of lines) {
    const trimmedLine = line.trim();
    
    // 嘗試匹配各種指令
    const moveMatch = trimmedLine.match(COMMAND_PATTERNS.moveForward);
    if (moveMatch) {
      const steps = parseInt(moveMatch[1], 10) || 1;
      commands.push({ type: 'moveForward', steps });
      continue;
    }

    if (COMMAND_PATTERNS.turnLeft.test(trimmedLine)) {
      commands.push({ type: 'turnLeft' });
      continue;
    }

    if (COMMAND_PATTERNS.turnRight.test(trimmedLine)) {
      commands.push({ type: 'turnRight' });
      continue;
    }

    if (COMMAND_PATTERNS.collect.test(trimmedLine)) {
      commands.push({ type: 'collect' });
      continue;
    }

    if (COMMAND_PATTERNS.attack.test(trimmedLine)) {
      commands.push({ type: 'attack' });
      continue;
    }
  }

  return commands;
}

/**
 * 驗證指令序列
 * @param commands 指令陣列
 * @returns 是否有效
 */
export function validateCommands(commands: GameCommand[]): boolean {
  return commands.length > 0 && commands.every(cmd => {
    switch (cmd.type) {
      case 'moveForward':
        return typeof cmd.steps === 'number' && cmd.steps > 0 && cmd.steps <= 10;
      case 'turnLeft':
      case 'turnRight':
      case 'collect':
      case 'attack':
        return true;
      default:
        return false;
    }
  });
}

/**
 * 將指令轉換回可讀字串（用於除錯）
 * @param commands 指令陣列
 * @returns 可讀字串
 */
export function commandsToString(commands: GameCommand[]): string {
  return commands.map(cmd => {
    switch (cmd.type) {
      case 'moveForward':
        return `向前走 ${cmd.steps} 步`;
      case 'turnLeft':
        return '向左轉';
      case 'turnRight':
        return '向右轉';
      case 'collect':
        return '收集寶物';
      case 'attack':
        return '攻擊！';
      default:
        return '未知指令';
    }
  }).join('\n');
}

/**
 * 預測指令執行後的最終位置
 * @param commands 指令陣列
 * @param startX 起始 X 座標
 * @param startY 起始 Y 座標
 * @param startDirection 起始方向 (0=上, 1=右, 2=下, 3=左)
 * @returns 最終位置和方向
 */
export function predictFinalPosition(
  commands: GameCommand[],
  startX: number,
  startY: number,
  startDirection: number
): { x: number; y: number; direction: number } {
  let x = startX;
  let y = startY;
  let direction = startDirection;

  const directionVectors = [
    { x: 0, y: -1 },  // 上
    { x: 1, y: 0 },   // 右
    { x: 0, y: 1 },   // 下
    { x: -1, y: 0 },  // 左
  ];

  for (const cmd of commands) {
    switch (cmd.type) {
      case 'moveForward': {
        const vec = directionVectors[direction];
        x += vec.x * cmd.steps;
        y += vec.y * cmd.steps;
        break;
      }
      case 'turnLeft':
        direction = (direction - 1 + 4) % 4;
        break;
      case 'turnRight':
        direction = (direction + 1) % 4;
        break;
    }
  }

  return { x, y, direction };
}
