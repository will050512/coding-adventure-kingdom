import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { EditorSwitcher } from '@/components/Editor';
import { Button, ConceptBadge, DifficultyBadge } from '@/components/ui';
import { Modal } from '@/components/ui/Modal';
import { StarRating } from '@/components/ui/StarRating';
import { GameCanvas, type GameCanvasHandle } from '@/game';
import { Mascot, useMascot } from '@/components/Mascot';
import { getErrorDialog } from '@/components/Mascot/mascotData';
import { TutorialDialog, HighlightOverlay } from '@/components/Tutorial/TutorialSystem';
import { useTutorial } from '@/components/Tutorial/useTutorial';
import { TUTORIAL_SEQUENCES } from '@/components/Tutorial/tutorialData';
import { runJavaScript } from '@/services/jsRunner';
import { runPython, isPyodideLoaded, loadPyodide } from '@/services/pythonRunner';
import { usePlayerStore } from '@/stores/playerStore';
import { useGameStore } from '@/stores/gameStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { audioManager } from '@/services/audioManager';
import { levelsById } from '@/data';
import type { Level, TestCase, MapConfig } from '@/types';

export function LevelPage() {
  const { region, levelId } = useParams<{ region: string; levelId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  const { addXP, addCoins } = usePlayerStore();
  const { completeLevel, setCurrentLevel } = useGameStore();
  const { markTutorialComplete, isTutorialCompleted } = useSettingsStore();
  
  // 遊戲畫布 ref
  const gameCanvasRef = useRef<GameCanvasHandle>(null);
  
  const [level, setLevel] = useState<Level | null>(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState<'javascript' | 'python'>('javascript');
  const [isRunning, setIsRunning] = useState(false);
  const [output, setOutput] = useState<string[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [stars, setStars] = useState(0);
  const [pythonLoading, setPythonLoading] = useState(false);
  const [testResults, setTestResults] = useState<Array<{ passed: boolean; description: string }>>([]);
  const [currentMapConfig, setCurrentMapConfig] = useState<MapConfig | undefined>();
  
  // 吉祥物狀態
  const mascot = useMascot();
  
  // 教學系統 - 根據關卡選擇教學序列
  const getTutorialSequence = () => {
    if (!level) return TUTORIAL_SEQUENCES['level-1-intro'];
    if (level.id === 'logic-1') return TUTORIAL_SEQUENCES['level-1-intro'];
    if (level.id === 'js-16' || level.order === 16) return TUTORIAL_SEQUENCES['js-temple-intro'];
    if (level.id === 'python-31' || level.order === 31) return TUTORIAL_SEQUENCES['python-castle-intro'];
    return TUTORIAL_SEQUENCES['level-1-intro'];
  };
  
  const tutorial = useTutorial(getTutorialSequence());
  
  // 取得區域主題背景
  const getRegionTheme = () => {
    if (!level) return 'bg-forest';
    switch (level.region) {
      case 'logic-forest': return 'bg-forest';
      case 'js-temple': return 'bg-temple';
      case 'python-castle': return 'bg-castle';
      default: return 'bg-forest';
    }
  };
  
  // 關卡開始時顯示吉祥物歡迎訊息和教學
  useEffect(() => {
    if (level && level.order === 1) {
      // 第一關顯示歡迎訊息
      mascot.showMessage('歡迎來到程式冒險王國！讓我們開始學習程式的魔法吧！', 'happy');
      
      // 首次進入第一關時啟動教學
      if (!isTutorialCompleted('level-1-intro')) {
        setTimeout(() => tutorial.start(), 1500);
      }
    } else if (level && (level.id === 'js-16' || level.order === 16)) {
      // JS 神殿入口教學
      if (!isTutorialCompleted('js-temple-intro')) {
        mascot.showMessage('歡迎來到 JavaScript 神殿！', 'celebrating');
        setTimeout(() => tutorial.start(), 1500);
      } else {
        mascot.triggerDialog('level_start');
      }
    } else if (level && (level.id === 'python-31' || level.order === 31)) {
      // Python 城堡入口教學
      if (!isTutorialCompleted('python-castle-intro')) {
        mascot.showMessage('歡迎來到 Python 城堡！', 'celebrating');
        setTimeout(() => tutorial.start(), 1500);
      } else {
        mascot.triggerDialog('level_start');
      }
    } else if (level) {
      mascot.triggerDialog('level_start');
    }
  }, [level]);
  
  // 教學完成時標記
  useEffect(() => {
    if (tutorial.isCompleted && level) {
      const tutorialId = getTutorialSequence().id;
      markTutorialComplete(tutorialId);
    }
  }, [tutorial.isCompleted, level]);

  // 載入關卡
  useEffect(() => {
    // 從資料檔載入關卡
    // 支援兩種 URL 格式：/level/:region/:levelId 和 /level/:levelId
    const levelKey = levelId || 'logic-1';
    const levelData = levelsById[levelKey];
    
    if (!levelData) {
      // 如果找不到關卡，導航回地圖
      console.warn(`Level not found: ${levelKey}`);
      navigate('/map');
      return;
    }
    
    setLevel(levelData);
    setCode(levelData.starterCode);
    setLanguage(levelData.language || 'javascript');
    setCurrentLevel(levelData.id);
    
    // 重設執行狀態
    setOutput([]);
    setTestResults([]);
    setShowSuccess(false);
    setStars(0);
    
    // 設置地圖配置（現在所有關卡都有 mapConfig）
    setCurrentMapConfig(levelData.mapConfig);
    
    // 預載 Python（如果關卡支援）
    if (levelData.language === 'python' || levelData.editorMode === 'both') {
      loadPyodide().catch(() => {});
    }
  }, [region, levelId, setCurrentLevel, navigate]);

  // 處理語言切換
  const handleLanguageChange = useCallback(async (newLanguage: 'javascript' | 'python') => {
    if (newLanguage === 'python' && !isPyodideLoaded()) {
      setPythonLoading(true);
      try {
        await loadPyodide();
      } finally {
        setPythonLoading(false);
      }
    }
    setLanguage(newLanguage);
  }, []);

  // 執行程式碼
  const runCode = useCallback(async () => {
    if (!level) return;
    
    setIsRunning(true);
    setOutput([]);
    setTestResults([]);
    
    // 重設遊戲狀態
    gameCanvasRef.current?.resetLevel();
    
    try {
      // 模擬遊戲環境的輸出
      let result: { success: boolean; result?: string; output: string; error?: string };
      if (language === 'python') {
        result = await runPython(code);
      } else {
        // 包裝 JS 程式碼以捕獲遊戲動作
        const wrappedCode = `
let _output = [];
function moveForward(steps = 1) { _output.push("向前走 " + steps + " 步"); }
function turnLeft() { _output.push("向左轉"); }
function turnRight() { _output.push("向右轉"); }
function collect() { _output.push("收集寶物"); }
function attack() { _output.push("攻擊！"); }

${code}

_output.join("\\n");
`;
        result = await runJavaScript(wrappedCode);
      }

      if (result.success) {
        // 取得輸出：優先使用 result（函數返回值），否則使用 output（console.log）
        const outputText = (result.result || result.output || '').trim();
        setOutput(outputText ? outputText.split('\n') : []);
        
        // 在遊戲畫面中執行動畫
        let gameState = { goalReached: false, collectedItems: [] as string[] };
        if (gameCanvasRef.current && outputText) {
          try {
            await gameCanvasRef.current.executeOutput(outputText);
            // 取得遊戲狀態（用於 movement 類型關卡驗證）
            const state = gameCanvasRef.current.getState?.();
            gameState = {
              goalReached: state?.goalReached || false,
              collectedItems: state?.collectedItems || [],
            };
          } catch (gameError) {
            console.warn('Game execution warning:', gameError);
          }
        }
        
        // 根據關卡類型進行驗證
        const levelType = level.levelType || 'output';
        let testResults: Array<{ passed: boolean; description: string }> = [];
        
        if (levelType === 'movement') {
          // 移動類關卡：雙重驗證（文字輸出 + 位置到達）
          const textTestResults = level.testCases.map((testCase: TestCase) => {
            const passed = outputText === testCase.expected.trim();
            return { passed, description: testCase.description };
          });
          
          // 位置驗證
          const positionPassed = gameState.goalReached;
          
          // 收集物驗證（如果有收集物）
          const collectiblesCount = currentMapConfig?.collectibles?.length || 0;
          const collectiblesPassed = collectiblesCount === 0 || gameState.collectedItems.length >= collectiblesCount;
          
          // 組合所有測試結果
          testResults = [
            ...textTestResults,
            { passed: positionPassed, description: '角色到達終點' },
          ];
          
          if (collectiblesCount > 0) {
            testResults.push({
              passed: collectiblesPassed,
              description: `收集所有寶物 (${gameState.collectedItems.length}/${collectiblesCount})`
            });
          }
        } else {
          // 輸出類/計算類關卡：僅驗證文字輸出
          testResults = level.testCases.map((testCase: TestCase) => {
            const passed = outputText === testCase.expected.trim();
            return { passed, description: testCase.description };
          });
        }
        
        setTestResults(testResults);
        
        // 檢查是否通過所有測試
        const allPassed = testResults.every(r => r.passed);
        
        if (allPassed) {
          audioManager.play('success');
          
          // 吉祥物慶祝
          mascot.triggerDialog('success');
          
          // 計算星星
          const codeLength = code.trim().length;
          const solutionLength = level.solution.length;
          let earnedStars = 1;
          
          if (codeLength <= solutionLength * 1.5) earnedStars = 2;
          if (codeLength <= solutionLength * 1.2) earnedStars = 3;
          
          // BOSS 關卡額外獎勵
          if (level.isBoss) {
            earnedStars = 3; // BOSS 關卡通關即獲得 3 星
          }
          
          setStars(earnedStars);
          
          // 發放獎勵
          addXP(level.xpReward * earnedStars);
          addCoins(level.coinReward * earnedStars);
          
          // 標記關卡完成
          completeLevel(level.id, earnedStars, code);
          
          // 顯示成功彈窗
          setTimeout(() => setShowSuccess(true), 500);
        } else {
          audioManager.play('error');
          // 吉祥物鼓勵
          mascot.triggerDialog('fail');
        }
      } else {
        setOutput([`❌ ${result.error}`]);
        audioManager.play('error');
        // 根據錯誤類型顯示對應的吉祥物提示
        const errorDialog = getErrorDialog(result.error || '');
        mascot.showMessage(errorDialog.text, errorDialog.mood);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '執行錯誤';
      setOutput([`❌ ${errorMessage}`]);
      audioManager.play('error');
      // 根據錯誤類型顯示對應的吉祥物提示
      const errorDialog = getErrorDialog(errorMessage);
      mascot.showMessage(errorDialog.text, errorDialog.mood);
    } finally {
      setIsRunning(false);
    }
  }, [code, language, level, currentMapConfig, addXP, addCoins, completeLevel, mascot]);

  // 重設程式碼
  const resetCode = useCallback(() => {
    if (level) {
      setCode(level.starterCode);
      setOutput([]);
      setTestResults([]);
    }
  }, [level]);

  // 下一關
  const nextLevel = useCallback(() => {
    if (!level) return;
    
    // 使用 levelsById 來找下一關
    const currentRegion = level.region;
    const nextOrder = level.order + 1;
    
    // 搜尋同區域的下一關
    const nextLevelData = Object.values(levelsById).find(
      l => l.region === currentRegion && l.order === nextOrder
    );
    
    if (nextLevelData) {
      navigate(`/level/${nextLevelData.region}/${nextLevelData.id}`);
    } else {
      // 沒有下一關，返回地圖
      navigate('/map');
    }
  }, [level, navigate]);

  if (!level) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${getRegionTheme()} p-4`}>
      <div className="max-w-7xl mx-auto">
        {/* 頂部導航 */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => navigate('/map')}
            className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
          >
            <span>←</span>
            <span>{t('level.backToMap', '返回地圖')}</span>
          </button>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-white/60">
              {t('level.level', '關卡')} {level.order}
            </span>
            <span className="font-bold text-lg text-white">{level.title}</span>
          </div>
          
          <button
            onClick={() => setShowHint(true)}
            className="px-4 py-2 text-amber-300 hover:bg-amber-500/20 rounded-lg transition-colors border border-amber-500/30"
          >
            💡 {t('level.hint', '提示')}
          </button>
        </div>

        {/* 主要內容 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* 左側：題目與遊戲區 */}
          <div className="space-y-4">
            {/* 題目說明 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6"
            >
              <h2 className="text-xl font-bold mb-2 text-white">{level.title}</h2>
              <p className="text-slate-300 mb-4">{level.description}</p>
              
              <div className="flex flex-wrap gap-2 mb-4">
                {level.concepts.map((concept, index) => (
                  <ConceptBadge key={index} concept={concept} />
                ))}
              </div>
              
              <div className="flex items-center gap-4 text-sm text-slate-400">
                <span className="flex items-center gap-1">
                  難度: <DifficultyBadge level={level.difficulty} />
                </span>
                <span>🎁 {level.xpReward} XP</span>
                <span>💰 {level.coinReward}</span>
              </div>
            </motion.div>

            {/* 遊戲畫面 - Phaser Canvas */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card overflow-hidden p-2 game-canvas"
            >
              <GameCanvas
                ref={gameCanvasRef}
                mapConfig={currentMapConfig}
                onGoalReached={() => {
                  console.log('Goal reached in game!');
                }}
                onError={(message) => {
                  setOutput((prev) => [...prev, `⚠️ ${message}`]);
                  // 碰撞錯誤提示
                  const errorDialog = getErrorDialog(message);
                  mascot.showMessage(errorDialog.text, errorDialog.mood);
                }}
                className="w-full aspect-video rounded-xl"
              />
            </motion.div>

            {/* 輸出區 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="output-panel p-4 min-h-[120px]"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-white font-medium">{t('level.output', '執行結果')}</h3>
                {testResults.length > 0 && output.length > 0 && (
                  <span className={`text-sm ${testResults.every(r => r.passed) ? 'text-green-400' : 'text-red-400'}`}>
                    {testResults.filter(r => r.passed).length}/{testResults.length} {t('level.testsPassed', '測試通過')}
                  </span>
                )}
              </div>
              
              <div className="font-mono text-sm space-y-1">
                {output.length === 0 ? (
                  <p className="text-slate-500">{t('level.noOutput', '點擊「執行程式」按鈕來查看結果...')}</p>
                ) : (
                  output.map((line, index) => (
                    <motion.p
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={line.startsWith('❌') || line.startsWith('⚠️') ? 'text-red-400' : 'text-green-400'}
                    >
                      {line}
                    </motion.p>
                  ))
                )}
              </div>
              
              {/* 測試結果 - 只有執行後才顯示 */}
              {testResults.length > 0 && output.length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
                  {testResults.map((result, index) => (
                    <div
                      key={index}
                      className={`flex items-center gap-2 text-sm ${result.passed ? 'text-green-400' : 'text-red-400'}`}
                    >
                      <span>{result.passed ? '✅' : '❌'}</span>
                      <span>{result.description}</span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* 右側：編輯器 */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col h-[calc(100vh-8rem)]"
          >
            {/* Python 載入提示 */}
            {pythonLoading && (
              <div className="mb-2 p-3 glass-card-light text-blue-300 text-sm flex items-center gap-2">
                <div className="loading-dots">
                  <span></span><span></span><span></span>
                </div>
                {t('level.loadingPython', '正在載入 Python 環境...')}
              </div>
            )}
            
            {/* 編輯器 */}
            <div className="flex-1 min-h-0 editor-container">
              <EditorSwitcher
                initialCode={code}
                language={language}
                onLanguageChange={handleLanguageChange}
                onCodeChange={setCode}
                showLanguageSelector={level.editorMode === 'both'}
                allowedModes={level.editorMode === 'code' ? ['code'] : level.editorMode === 'blockly' ? ['blocks'] : ['blocks', 'code']}
              />
            </div>
            
            {/* 控制按鈕 */}
            <div className="flex items-center justify-between mt-4 gap-3">
              <Button 
                variant="ghost" 
                onClick={resetCode}
                className="border-slate-500 text-slate-200 hover:bg-slate-700"
              >
                🔄 {t('level.reset', '重置程式碼')}
              </Button>
              
              <Button
                variant="success"
                onClick={runCode}
                disabled={isRunning || pythonLoading}
                className="run-button px-8"
              >
                {isRunning ? (
                  <>
                    <span className="animate-spin mr-2">⚙️</span>
                    {t('level.running', '執行中...')}
                  </>
                ) : (
                  <>▶️ {t('level.run', '執行程式')}</>
                )}
              </Button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* 提示彈窗 */}
      <Modal
        isOpen={showHint}
        onClose={() => setShowHint(false)}
        title={`💡 ${t('level.hint', '提示')}`}
      >
        <p className="text-slate-300">{level.hint}</p>
      </Modal>

      {/* 成功彈窗 */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="glass-card p-8 max-w-md w-full text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="text-6xl mb-4"
              >
                🎉
              </motion.div>
              
              <h2 className="text-2xl font-bold mb-2 text-white">{t('level.success', '恭喜過關！')}</h2>
              
              <div className="my-6">
                <StarRating rating={stars} maxRating={3} size="lg" animated />
              </div>
              
              <div className="flex justify-center gap-6 mb-6 text-lg">
                <div className="text-center">
                  <p className="text-indigo-400 font-bold">+{level.xpReward * stars}</p>
                  <p className="text-sm text-slate-400">XP</p>
                </div>
                <div className="text-center">
                  <p className="text-amber-400 font-bold">+{level.coinReward * stars}</p>
                  <p className="text-sm text-slate-400">{t('common.coins', '金幣')}</p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setShowSuccess(false);
                    navigate('/map');
                  }}
                  className="flex-1"
                >
                  {t('level.backToMap', '返回地圖')}
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    setShowSuccess(false);
                    nextLevel();
                  }}
                  className="flex-1"
                >
                  {t('level.nextLevel', '下一關')} →
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* 吉祥物愛米 */}
      {mascot.isVisible && (
        <Mascot
          mood={mascot.mood}
          message={mascot.message || undefined}
          onMessageClose={mascot.hideMessage}
          position="bottom-right"
          size="medium"
          interactive
          onClick={() => mascot.triggerDialog('idle')}
        />
      )}
      
      {/* 教學系統 */}
      <AnimatePresence>
        {tutorial.isActive && tutorial.currentStep && (
          <HighlightOverlay targetSelector={tutorial.currentStep.targetSelector}>
            <TutorialDialog
              step={tutorial.currentStep}
              currentIndex={tutorial.currentStepIndex}
              totalSteps={tutorial.totalSteps}
              onNext={tutorial.next}
              onSkip={tutorial.skip}
              onClose={tutorial.close}
            />
          </HighlightOverlay>
        )}
      </AnimatePresence>
    </div>
  );
}

export default LevelPage;
