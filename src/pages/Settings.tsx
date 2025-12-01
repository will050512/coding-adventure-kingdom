import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, Button, useToast } from '@/components/ui';
import { useSettingsStore } from '@/stores';
import { exportData, importData, resetAllData } from '@/services/database';

export const Settings: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { settings, updateSettings, toggleSound, toggleMusic, setVolume, togglePython, resetTutorials, tutorialProgress } = useSettingsStore();
  const { showToast } = useToast();
  
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showTutorialResetConfirm, setShowTutorialResetConfirm] = useState(false);
  const [importError, setImportError] = useState('');
  const [devMode, setDevMode] = useState(() => localStorage.getItem('devMode') === 'true');

  useEffect(() => {
    i18n.changeLanguage(settings.language);
  }, [settings.language, i18n]);

  const handleLanguageChange = (lang: 'zh-TW' | 'zh-CN' | 'en') => {
    updateSettings({ language: lang });
    i18n.changeLanguage(lang);
  };

  const handleExport = async () => {
    try {
      const data = await exportData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `coding-adventure-save-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('匯出失敗:', error);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const success = await importData(text);
      if (success) {
        window.location.reload();
      } else {
        setImportError('匯入失敗，請確認檔案格式正確');
      }
    } catch (error) {
      setImportError('匯入失敗');
    }
  };

  const handleReset = async () => {
    await resetAllData();
    setShowResetConfirm(false);
    navigate('/');
    window.location.reload();
  };

  return (
    <div className="min-h-screen p-4 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <h1 className="text-3xl font-bold text-white mb-8">{t('settings.title')}</h1>

        {/* 語言設定 */}
        <Card className="mb-4">
          <h2 className="text-lg font-semibold text-white mb-4">🌐 {t('settings.language')}</h2>
          <div className="flex gap-2 flex-wrap">
            {[
              { code: 'zh-TW', label: '繁體中文', flag: '🇹🇼' },
              { code: 'zh-CN', label: '简体中文', flag: '🇨🇳' },
              { code: 'en', label: 'English', flag: '🇺🇸' },
            ].map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code as 'zh-TW' | 'zh-CN' | 'en')}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-xl transition-all
                  ${settings.language === lang.code
                    ? 'bg-indigo-500/30 border-2 border-indigo-500'
                    : 'bg-white/5 border border-white/20 hover:bg-white/10'
                  }
                `}
              >
                <span>{lang.flag}</span>
                <span className="text-white">{lang.label}</span>
              </button>
            ))}
          </div>
        </Card>

        {/* 音效設定 */}
        <Card className="mb-4">
          <h2 className="text-lg font-semibold text-white mb-4">🔊 音效設定</h2>
          
          <div className="space-y-4">
            {/* 音效開關 */}
            <div className="flex items-center justify-between">
              <span className="text-slate-300">{t('settings.sound')}</span>
              <button
                onClick={toggleSound}
                className={`
                  w-14 h-8 rounded-full transition-colors relative
                  ${settings.soundEnabled ? 'bg-indigo-500' : 'bg-slate-600'}
                `}
              >
                <motion.div
                  animate={{ x: settings.soundEnabled ? 24 : 4 }}
                  className="absolute top-1 w-6 h-6 bg-white rounded-full"
                />
              </button>
            </div>

            {/* 音樂開關 */}
            <div className="flex items-center justify-between">
              <span className="text-slate-300">{t('settings.music')}</span>
              <button
                onClick={toggleMusic}
                className={`
                  w-14 h-8 rounded-full transition-colors relative
                  ${settings.musicEnabled ? 'bg-indigo-500' : 'bg-slate-600'}
                `}
              >
                <motion.div
                  animate={{ x: settings.musicEnabled ? 24 : 4 }}
                  className="absolute top-1 w-6 h-6 bg-white rounded-full"
                />
              </button>
            </div>

            {/* 音量調整 */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-300">{t('settings.volume')}</span>
                <span className="text-white font-medium">{Math.round(settings.volume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.volume * 100}
                onChange={(e) => setVolume(Number(e.target.value) / 100)}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer
                         [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 
                         [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full 
                         [&::-webkit-slider-thumb]:bg-indigo-500"
              />
            </div>
          </div>
        </Card>

        {/* Python 模式 */}
        <Card className="mb-4">
          <h2 className="text-lg font-semibold text-white mb-4">🐍 {t('settings.pythonMode')}</h2>
          <p className="text-sm text-slate-400 mb-4">{t('settings.pythonModeDesc')}</p>
          
          <div className="flex items-center justify-between">
            <span className="text-slate-300">Python 城堡</span>
            <button
              onClick={togglePython}
              className={`
                w-14 h-8 rounded-full transition-colors relative
                ${settings.pythonEnabled ? 'bg-indigo-500' : 'bg-slate-600'}
              `}
            >
              <motion.div
                animate={{ x: settings.pythonEnabled ? 24 : 4 }}
                className="absolute top-1 w-6 h-6 bg-white rounded-full"
              />
            </button>
          </div>
        </Card>

        {/* 開發者工具 */}
        <Card className="mb-4">
          <h2 className="text-lg font-semibold text-white mb-4">🛠️ 開發者工具</h2>
          
          <div className="space-y-4">
            {/* 開發者模式開關 */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-slate-300">開發者模式</span>
                <p className="text-xs text-slate-500">啟用後可使用地圖編輯器等開發工具</p>
              </div>
              <button
                onClick={() => {
                  const newValue = !devMode;
                  setDevMode(newValue);
                  localStorage.setItem('devMode', String(newValue));
                  showToast('success', newValue ? '✅ 開發者模式已啟用' : '🔒 開發者模式已關閉');
                }}
                className={`
                  w-14 h-8 rounded-full transition-colors relative
                  ${devMode ? 'bg-amber-500' : 'bg-slate-600'}
                `}
              >
                <motion.div
                  animate={{ x: devMode ? 24 : 4 }}
                  className="absolute top-1 w-6 h-6 bg-white rounded-full"
                />
              </button>
            </div>
            
            {/* 地圖編輯器入口 */}
            {devMode && (
              <Button
                variant="ghost"
                fullWidth
                onClick={() => navigate('/map-editor')}
                className="border-amber-500/50 text-amber-300 hover:bg-amber-500/20"
              >
                🗺️ 地圖編輯器
              </Button>
            )}
          </div>
        </Card>

        {/* 資料管理 */}
        <Card className="mb-4">
          <h2 className="text-lg font-semibold text-white mb-4">💾 資料管理</h2>
          
          <div className="space-y-3">
            {/* 重置新手教學 */}
            <div className="p-3 bg-white/5 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="text-white font-medium">📚 新手教學</span>
                  <p className="text-xs text-slate-400 mt-1">
                    已完成 {Object.keys(tutorialProgress.completedTutorials).length} 個教學
                  </p>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowTutorialResetConfirm(true)}
                >
                  重置教學
                </Button>
              </div>
            </div>
            
            <Button variant="ghost" fullWidth onClick={handleExport}>
              📤 {t('settings.exportData')}
            </Button>
            
            <label className="block">
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                className="hidden"
              />
              <div className="btn-primary w-full py-3 text-center cursor-pointer rounded-full
                           bg-white/10 border border-white/20 text-white hover:bg-white/20">
                📥 {t('settings.importData')}
              </div>
            </label>
            
            {importError && <p className="text-sm text-red-400">{importError}</p>}
            
            <Button variant="danger" fullWidth onClick={() => setShowResetConfirm(true)}>
              🗑️ {t('settings.resetData')}
            </Button>
          </div>
        </Card>

        {/* 重置確認對話框 */}
        {showResetConfirm && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <Card className="max-w-sm">
              <h3 className="text-lg font-bold text-white mb-2">確認重置</h3>
              <p className="text-slate-300 mb-4">{t('settings.resetConfirm')}</p>
              <div className="flex gap-3">
                <Button variant="ghost" onClick={() => setShowResetConfirm(false)}>
                  {t('common.cancel')}
                </Button>
                <Button variant="danger" onClick={handleReset}>
                  {t('common.confirm')}
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* 教學重置確認對話框 */}
        {showTutorialResetConfirm && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <Card className="max-w-sm">
              <h3 className="text-lg font-bold text-white mb-2">📚 重置新手教學</h3>
              <p className="text-slate-300 mb-4">
                確定要重置所有新手教學嗎？重置後，進入關卡時會再次顯示教學引導。
              </p>
              <div className="flex gap-3">
                <Button variant="ghost" onClick={() => setShowTutorialResetConfirm(false)}>
                  取消
                </Button>
                <Button 
                  variant="warning" 
                  onClick={() => {
                    resetTutorials();
                    setShowTutorialResetConfirm(false);
                    showToast('success', '✅ 新手教學已重置');
                  }}
                >
                  確認重置
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* 返回按鈕 */}
        <Button variant="ghost" onClick={() => navigate(-1)}>
          ← {t('common.back')}
        </Button>
      </motion.div>

      {/* 底部導航列 */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur border-t border-white/10">
        <div className="flex justify-around py-3">
          {[
            { icon: '🗺️', label: t('nav.map'), path: '/map' },
            { icon: '👤', label: t('nav.character'), path: '/character' },
            { icon: '🛒', label: t('nav.shop'), path: '/shop' },
            { icon: '🏆', label: t('nav.achievements'), path: '/achievements' },
            { icon: '⚙️', label: t('nav.settings'), path: '/settings', active: true },
          ].map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg transition-colors
                ${item.active ? 'text-indigo-400' : 'text-slate-400 hover:text-white'}`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="text-xs">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default Settings;
