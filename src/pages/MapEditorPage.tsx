/**
 * 視覺化地圖編輯器
 * 開發者工具 - 用於快速設計關卡地圖
 * 僅在 localStorage.devMode === 'true' 時可訪問
 */

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui';
import { GameCanvas } from '@/game';
import type { MapConfig, MapTile, MapCollectible, TileTypeValue } from '@/types';
import { TileType } from '@/types';

// 磚塊類型配置
const TILE_TYPES = [
  { type: TileType.FLOOR, name: '地板', color: '#2d5a27', icon: '🟩' },
  { type: TileType.WALL, name: '牆壁', color: '#4a3728', icon: '🟫' },
  { type: TileType.START, name: '起點', color: '#4a90d9', icon: '🔵' },
  { type: TileType.GOAL, name: '終點', color: '#f1c40f', icon: '🟡' },
  { type: TileType.OBSTACLE, name: '障礙', color: '#7f8c8d', icon: '⬛' },
] as const;

// 收集物類型配置
const COLLECTIBLE_TYPES = [
  { type: 'gem' as const, name: '寶石', icon: '💎' },
  { type: 'coin' as const, name: '金幣', icon: '🪙' },
  { type: 'star' as const, name: '星星', icon: '⭐' },
];

// 方向配置
const DIRECTIONS = [
  { value: 0, name: '上', icon: '⬆️' },
  { value: 1, name: '右', icon: '➡️' },
  { value: 2, name: '下', icon: '⬇️' },
  { value: 3, name: '左', icon: '⬅️' },
];

// 主題配置
const THEMES = [
  { value: 'forest' as const, name: '森林', icon: '🌲' },
  { value: 'temple' as const, name: '神殿', icon: '⛩️' },
  { value: 'castle' as const, name: '城堡', icon: '🏰' },
];

// 難度自動建議算法
function calculateSuggestedDifficulty(
  gridWidth: number,
  gridHeight: number,
  tiles: MapTile[],
  start: { x: number; y: number },
  goal: { x: number; y: number }
): number {
  const totalTiles = gridWidth * gridHeight;
  const gridSize = gridWidth * gridHeight;
  
  // 計算障礙物數量
  const obstacleCount = tiles.filter(
    t => t.type === TileType.WALL || t.type === TileType.OBSTACLE
  ).length;
  
  // 計算曼哈頓距離作為最短路徑估計
  const minSteps = Math.abs(goal.x - start.x) + Math.abs(goal.y - start.y);
  
  // 難度計算公式
  const gridFactor = (gridSize / 100) * 1;  // 網格大小因素
  const obstacleFactor = (obstacleCount / totalTiles) * 3;  // 障礙物密度因素
  const stepsFactor = (minSteps / 10) * 2;  // 步數因素
  
  const rawDifficulty = gridFactor + obstacleFactor + stepsFactor;
  
  // 限制在 1-5 範圍
  return Math.max(1, Math.min(5, Math.ceil(rawDifficulty)));
}

// BFS 路徑查找（計算實際最短路徑）
function findShortestPath(
  gridWidth: number,
  gridHeight: number,
  tiles: MapTile[],
  start: { x: number; y: number },
  goal: { x: number; y: number }
): number | null {
  const getTile = (x: number, y: number) => tiles.find(t => t.x === x && t.y === y);
  const isWalkable = (x: number, y: number) => {
    if (x < 0 || x >= gridWidth || y < 0 || y >= gridHeight) return false;
    const tile = getTile(x, y);
    if (!tile) return true; // 預設可走
    return tile.type !== TileType.WALL && tile.type !== TileType.OBSTACLE;
  };
  
  const queue: Array<{ x: number; y: number; steps: number }> = [{ ...start, steps: 0 }];
  const visited = new Set<string>();
  visited.add(`${start.x},${start.y}`);
  
  const directions = [
    { dx: 0, dy: -1 },
    { dx: 1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
  ];
  
  while (queue.length > 0) {
    const current = queue.shift()!;
    
    if (current.x === goal.x && current.y === goal.y) {
      return current.steps;
    }
    
    for (const dir of directions) {
      const nx = current.x + dir.dx;
      const ny = current.y + dir.dy;
      const key = `${nx},${ny}`;
      
      if (!visited.has(key) && isWalkable(nx, ny)) {
        visited.add(key);
        queue.push({ x: nx, y: ny, steps: current.steps + 1 });
      }
    }
  }
  
  return null; // 無法到達
}

export function MapEditorPage() {
  const navigate = useNavigate();
  const { t: _t } = useTranslation(); // eslint-disable-line @typescript-eslint/no-unused-vars
  
  // 檢查開發者模式
  useEffect(() => {
    const devMode = localStorage.getItem('devMode');
    if (devMode !== 'true') {
      navigate('/');
    }
  }, [navigate]);
  
  // 編輯器狀態
  const [gridWidth, setGridWidth] = useState(6);
  const [gridHeight, setGridHeight] = useState(6);
  const [tiles, setTiles] = useState<MapTile[]>([]);
  const [collectibles, setCollectibles] = useState<MapCollectible[]>([]);
  const [startPos, setStartPos] = useState({ x: 1, y: 1 });
  const [startDirection, setStartDirection] = useState(1); // 預設向右
  const [goalPos, setGoalPos] = useState({ x: 4, y: 4 });
  const [theme, setTheme] = useState<'forest' | 'temple' | 'castle'>('forest');
  
  // 當前選擇的工具
  const [selectedTool, setSelectedTool] = useState<TileTypeValue | 'collectible' | 'eraser'>(TileType.FLOOR);
  const [selectedCollectible, setSelectedCollectible] = useState<'gem' | 'coin' | 'star'>('gem');
  
  // 複製狀態
  const [copied, setCopied] = useState(false);
  
  // 初始化網格
  useEffect(() => {
    const newTiles: MapTile[] = [];
    for (let y = 0; y < gridHeight; y++) {
      for (let x = 0; x < gridWidth; x++) {
        // 邊界設為牆壁
        const isEdge = x === 0 || y === 0 || x === gridWidth - 1 || y === gridHeight - 1;
        const isStart = x === startPos.x && y === startPos.y;
        const isGoal = x === goalPos.x && y === goalPos.y;
        
        let type: TileTypeValue = TileType.FLOOR;
        if (isEdge) type = TileType.WALL;
        if (isStart) type = TileType.START;
        if (isGoal) type = TileType.GOAL;
        
        newTiles.push({ x, y, type });
      }
    }
    setTiles(newTiles);
    setCollectibles([]);
  }, [gridWidth, gridHeight]);
  
  // 更新起點位置
  const updateStartPos = useCallback((x: number, y: number) => {
    setStartPos({ x, y });
    setTiles(prev => prev.map(tile => {
      if (tile.type === TileType.START) {
        return { ...tile, type: TileType.FLOOR };
      }
      if (tile.x === x && tile.y === y) {
        return { ...tile, type: TileType.START };
      }
      return tile;
    }));
  }, []);
  
  // 更新終點位置
  const updateGoalPos = useCallback((x: number, y: number) => {
    setGoalPos({ x, y });
    setTiles(prev => prev.map(tile => {
      if (tile.type === TileType.GOAL) {
        return { ...tile, type: TileType.FLOOR };
      }
      if (tile.x === x && tile.y === y) {
        return { ...tile, type: TileType.GOAL };
      }
      return tile;
    }));
  }, []);
  
  // 處理格子點擊
  const handleCellClick = useCallback((x: number, y: number) => {
    if (selectedTool === 'eraser') {
      // 清除收集物
      setCollectibles(prev => prev.filter(c => c.x !== x || c.y !== y));
      // 重設為地板
      setTiles(prev => prev.map(tile => {
        if (tile.x === x && tile.y === y && tile.type !== TileType.START && tile.type !== TileType.GOAL) {
          return { ...tile, type: TileType.FLOOR };
        }
        return tile;
      }));
    } else if (selectedTool === 'collectible') {
      // 只能放在地板上
      const tile = tiles.find(t => t.x === x && t.y === y);
      if (tile && tile.type === TileType.FLOOR) {
        // 檢查是否已有收集物
        const existing = collectibles.find(c => c.x === x && c.y === y);
        if (existing) {
          // 移除
          setCollectibles(prev => prev.filter(c => c.x !== x || c.y !== y));
        } else {
          // 新增
          setCollectibles(prev => [...prev, { x, y, type: selectedCollectible }]);
        }
      }
    } else if (selectedTool === TileType.START) {
      updateStartPos(x, y);
    } else if (selectedTool === TileType.GOAL) {
      updateGoalPos(x, y);
    } else {
      // 一般磚塊
      setTiles(prev => prev.map(tile => {
        if (tile.x === x && tile.y === y) {
          // 不能覆蓋起點或終點（除非選擇的就是起點/終點）
          if (tile.type === TileType.START || tile.type === TileType.GOAL) {
            return tile;
          }
          return { ...tile, type: selectedTool as TileTypeValue };
        }
        return tile;
      }));
    }
  }, [selectedTool, selectedCollectible, tiles, collectibles, updateStartPos, updateGoalPos]);
  
  // 生成 MapConfig
  const mapConfig: MapConfig = useMemo(() => ({
    gridWidth,
    gridHeight,
    tiles,
    start: { x: startPos.x, y: startPos.y, direction: startDirection },
    goal: { x: goalPos.x, y: goalPos.y },
    collectibles: collectibles.length > 0 ? collectibles : undefined,
    theme,
  }), [gridWidth, gridHeight, tiles, startPos, startDirection, goalPos, collectibles, theme]);
  
  // 計算建議難度
  const suggestedDifficulty = useMemo(() => {
    return calculateSuggestedDifficulty(gridWidth, gridHeight, tiles, startPos, goalPos);
  }, [gridWidth, gridHeight, tiles, startPos, goalPos]);
  
  // 計算最短路徑
  const shortestPath = useMemo(() => {
    return findShortestPath(gridWidth, gridHeight, tiles, startPos, goalPos);
  }, [gridWidth, gridHeight, tiles, startPos, goalPos]);
  
  // 生成 JSON 字串
  const jsonOutput = useMemo(() => {
    // config 物件用於生成格式化輸出字串
    const _config = {
      gridWidth,
      gridHeight,
      tiles: tiles.map(t => ({ x: t.x, y: t.y, type: `TileType.${Object.keys(TileType).find(k => TileType[k as keyof typeof TileType] === t.type)}` })),
      start: { x: startPos.x, y: startPos.y, direction: startDirection },
      goal: { x: goalPos.x, y: goalPos.y },
      ...(collectibles.length > 0 && { collectibles }),
      theme,
    };
    void _config; // 保留 config 結構以供參考
    
    // 格式化輸出
    return `mapConfig: {
  gridWidth: ${gridWidth},
  gridHeight: ${gridHeight},
  tiles: [
${tiles.map(t => `    { x: ${t.x}, y: ${t.y}, type: TileType.${Object.keys(TileType).find(k => TileType[k as keyof typeof TileType] === t.type)} },`).join('\n')}
  ],
  start: { x: ${startPos.x}, y: ${startPos.y}, direction: ${startDirection} },
  goal: { x: ${goalPos.x}, y: ${goalPos.y} },${collectibles.length > 0 ? `
  collectibles: [
${collectibles.map(c => `    { x: ${c.x}, y: ${c.y}, type: '${c.type}' },`).join('\n')}
  ],` : ''}
  theme: '${theme}',
},`;
  }, [gridWidth, gridHeight, tiles, startPos, startDirection, goalPos, collectibles, theme]);
  
  // 複製到剪貼簿
  const copyToClipboard = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(jsonOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }, [jsonOutput]);
  
  // 清空地圖
  const clearMap = useCallback(() => {
    const newTiles: MapTile[] = [];
    for (let y = 0; y < gridHeight; y++) {
      for (let x = 0; x < gridWidth; x++) {
        const isEdge = x === 0 || y === 0 || x === gridWidth - 1 || y === gridHeight - 1;
        newTiles.push({ x, y, type: isEdge ? TileType.WALL : TileType.FLOOR });
      }
    }
    // 重設起點終點
    const newStartX = 1;
    const newStartY = 1;
    const newGoalX = gridWidth - 2;
    const newGoalY = gridHeight - 2;
    
    newTiles.find(t => t.x === newStartX && t.y === newStartY)!.type = TileType.START;
    newTiles.find(t => t.x === newGoalX && t.y === newGoalY)!.type = TileType.GOAL;
    
    setTiles(newTiles);
    setStartPos({ x: newStartX, y: newStartY });
    setGoalPos({ x: newGoalX, y: newGoalY });
    setCollectibles([]);
  }, [gridWidth, gridHeight]);
  
  // 取得格子顯示顏色
  const getCellColor = (tile: MapTile) => {
    const config = TILE_TYPES.find(t => t.type === tile.type);
    return config?.color || '#333';
  };
  
  // 取得格子圖示
  const getCellIcon = (x: number, y: number, tile: MapTile) => {
    // 檢查是否有收集物
    const collectible = collectibles.find(c => c.x === x && c.y === y);
    if (collectible) {
      const config = COLLECTIBLE_TYPES.find(t => t.type === collectible.type);
      return config?.icon || '';
    }
    
    const config = TILE_TYPES.find(t => t.type === tile.type);
    if (tile.type === TileType.START) {
      return DIRECTIONS.find(d => d.value === startDirection)?.icon || '🔵';
    }
    return config?.icon || '';
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 p-4">
      <div className="max-w-7xl mx-auto">
        {/* 頂部導航 */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate('/settings')}
            className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
          >
            <span>←</span>
            <span>返回設定</span>
          </button>
          
          <h1 className="text-2xl font-bold text-white">🗺️ 地圖編輯器</h1>
          
          <div className="flex items-center gap-2 text-sm">
            <span className="text-amber-400">⚠️ 開發者工具</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左側：工具面板 */}
          <div className="space-y-4">
            {/* 網格大小 */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-4"
            >
              <h3 className="text-white font-medium mb-3">📐 網格大小</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-400">寬度</label>
                  <input
                    type="range"
                    min="4"
                    max="10"
                    value={gridWidth}
                    onChange={(e) => setGridWidth(Number(e.target.value))}
                    className="w-full"
                  />
                  <span className="text-white">{gridWidth}</span>
                </div>
                <div>
                  <label className="text-sm text-slate-400">高度</label>
                  <input
                    type="range"
                    min="4"
                    max="10"
                    value={gridHeight}
                    onChange={(e) => setGridHeight(Number(e.target.value))}
                    className="w-full"
                  />
                  <span className="text-white">{gridHeight}</span>
                </div>
              </div>
            </motion.div>
            
            {/* 磚塊工具 */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-4"
            >
              <h3 className="text-white font-medium mb-3">🧱 磚塊類型</h3>
              <div className="grid grid-cols-3 gap-2">
                {TILE_TYPES.map(tile => (
                  <button
                    key={tile.type}
                    onClick={() => setSelectedTool(tile.type)}
                    className={`p-2 rounded-lg text-center transition-all ${
                      selectedTool === tile.type
                        ? 'bg-indigo-600 ring-2 ring-indigo-400'
                        : 'bg-slate-700 hover:bg-slate-600'
                    }`}
                  >
                    <div className="text-2xl">{tile.icon}</div>
                    <div className="text-xs text-slate-300">{tile.name}</div>
                  </button>
                ))}
                <button
                  onClick={() => setSelectedTool('eraser')}
                  className={`p-2 rounded-lg text-center transition-all ${
                    selectedTool === 'eraser'
                      ? 'bg-red-600 ring-2 ring-red-400'
                      : 'bg-slate-700 hover:bg-slate-600'
                  }`}
                >
                  <div className="text-2xl">🧹</div>
                  <div className="text-xs text-slate-300">清除</div>
                </button>
              </div>
            </motion.div>
            
            {/* 收集物工具 */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-4"
            >
              <h3 className="text-white font-medium mb-3">💎 收集物</h3>
              <div className="flex gap-2 mb-2">
                <button
                  onClick={() => setSelectedTool('collectible')}
                  className={`flex-1 p-2 rounded-lg text-center transition-all ${
                    selectedTool === 'collectible'
                      ? 'bg-purple-600 ring-2 ring-purple-400'
                      : 'bg-slate-700 hover:bg-slate-600'
                  }`}
                >
                  放置收集物
                </button>
              </div>
              {selectedTool === 'collectible' && (
                <div className="flex gap-2">
                  {COLLECTIBLE_TYPES.map(c => (
                    <button
                      key={c.type}
                      onClick={() => setSelectedCollectible(c.type)}
                      className={`flex-1 p-2 rounded-lg text-center transition-all ${
                        selectedCollectible === c.type
                          ? 'bg-purple-500'
                          : 'bg-slate-600 hover:bg-slate-500'
                      }`}
                    >
                      <div className="text-xl">{c.icon}</div>
                      <div className="text-xs">{c.name}</div>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
            
            {/* 起點方向 */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-4"
            >
              <h3 className="text-white font-medium mb-3">🧭 起點方向</h3>
              <div className="flex gap-2">
                {DIRECTIONS.map(dir => (
                  <button
                    key={dir.value}
                    onClick={() => setStartDirection(dir.value)}
                    className={`flex-1 p-2 rounded-lg text-center transition-all ${
                      startDirection === dir.value
                        ? 'bg-blue-600 ring-2 ring-blue-400'
                        : 'bg-slate-700 hover:bg-slate-600'
                    }`}
                  >
                    <div className="text-xl">{dir.icon}</div>
                    <div className="text-xs text-slate-300">{dir.name}</div>
                  </button>
                ))}
              </div>
            </motion.div>
            
            {/* 主題選擇 */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-card p-4"
            >
              <h3 className="text-white font-medium mb-3">🎨 地圖主題</h3>
              <div className="flex gap-2">
                {THEMES.map(t => (
                  <button
                    key={t.value}
                    onClick={() => setTheme(t.value)}
                    className={`flex-1 p-2 rounded-lg text-center transition-all ${
                      theme === t.value
                        ? 'bg-green-600 ring-2 ring-green-400'
                        : 'bg-slate-700 hover:bg-slate-600'
                    }`}
                  >
                    <div className="text-xl">{t.icon}</div>
                    <div className="text-xs text-slate-300">{t.name}</div>
                  </button>
                ))}
              </div>
            </motion.div>
            
            {/* 統計資訊 */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="glass-card p-4"
            >
              <h3 className="text-white font-medium mb-3">📊 地圖統計</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">網格大小</span>
                  <span className="text-white">{gridWidth} × {gridHeight}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">收集物數量</span>
                  <span className="text-white">{collectibles.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">最短路徑</span>
                  <span className={shortestPath !== null ? 'text-green-400' : 'text-red-400'}>
                    {shortestPath !== null ? `${shortestPath} 步` : '無法到達 ⚠️'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">建議難度</span>
                  <span className="flex items-center gap-1">
                    {Array.from({ length: suggestedDifficulty }).map((_, i) => (
                      <span key={i} className="text-amber-400">⭐</span>
                    ))}
                    <span className="text-white ml-1">({suggestedDifficulty}/5)</span>
                  </span>
                </div>
              </div>
            </motion.div>
            
            {/* 操作按鈕 */}
            <div className="flex gap-2">
              <Button
                variant="ghost"
                onClick={clearMap}
                className="flex-1"
              >
                🗑️ 清空地圖
              </Button>
              <Button
                variant="primary"
                onClick={copyToClipboard}
                className="flex-1"
              >
                {copied ? '✅ 已複製！' : '📋 複製 JSON'}
              </Button>
            </div>
          </div>
          
          {/* 中間：網格編輯器 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-4"
          >
            <h3 className="text-white font-medium mb-3">🎮 地圖編輯器</h3>
            <div 
              className="grid gap-1 mx-auto"
              style={{ 
                gridTemplateColumns: `repeat(${gridWidth}, minmax(0, 1fr))`,
                maxWidth: `${gridWidth * 50}px`
              }}
            >
              {tiles.map((tile) => (
                <button
                  key={`${tile.x}-${tile.y}`}
                  onClick={() => handleCellClick(tile.x, tile.y)}
                  className="aspect-square rounded-sm flex items-center justify-center text-lg transition-all hover:scale-105 hover:ring-2 hover:ring-white/50"
                  style={{ backgroundColor: getCellColor(tile) }}
                  title={`(${tile.x}, ${tile.y})`}
                >
                  {getCellIcon(tile.x, tile.y, tile)}
                </button>
              ))}
            </div>
            
            <div className="mt-4 text-center text-sm text-slate-400">
              點擊格子放置選擇的磚塊或收集物
            </div>
          </motion.div>
          
          {/* 右側：預覽與 JSON */}
          <div className="space-y-4">
            {/* 即時預覽 */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-4"
            >
              <h3 className="text-white font-medium mb-3">👁️ 即時預覽</h3>
              <div className="bg-slate-900 rounded-lg overflow-hidden">
                <GameCanvas
                  mapConfig={mapConfig}
                  className="w-full aspect-video"
                />
              </div>
            </motion.div>
            
            {/* JSON 輸出 */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-4"
            >
              <h3 className="text-white font-medium mb-3">📝 JSON 輸出</h3>
              <pre className="bg-slate-900 p-3 rounded-lg text-xs text-green-400 overflow-auto max-h-64 font-mono">
                {jsonOutput}
              </pre>
              <p className="mt-2 text-xs text-slate-500">
                複製此代碼到 src/data/levels.ts 的關卡定義中
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MapEditorPage;
