import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import BlocklyEditor from './BlocklyEditor';
import MonacoEditor from './MonacoEditor';

type EditorMode = 'blocks' | 'code';
type Language = 'javascript' | 'python';

interface EditorSwitcherProps {
  initialCode?: string;
  initialXml?: string;
  language?: Language;
  onLanguageChange?: (language: Language) => void;
  onCodeChange?: (code: string) => void;
  onXmlChange?: (xml: string) => void;
  readOnly?: boolean;
  className?: string;
  showLanguageSelector?: boolean;
  allowedModes?: EditorMode[];
}

export function EditorSwitcher({
  initialCode = '',
  initialXml,
  language: propLanguage = 'javascript',
  onLanguageChange,
  onCodeChange,
  onXmlChange,
  readOnly = false,
  className = '',
  showLanguageSelector = true,
  allowedModes = ['blocks', 'code'],
}: EditorSwitcherProps) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<EditorMode>(allowedModes[0]);
  const [language, setLanguage] = useState<Language>(propLanguage);
  const [code, setCode] = useState(initialCode);
  const [xml, setXml] = useState(initialXml || '');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingMode, setPendingMode] = useState<EditorMode | null>(null);

  // 同步語言屬性
  useEffect(() => {
    setLanguage(propLanguage);
  }, [propLanguage]);

  // 同步 initialCode 屬性
  useEffect(() => {
    if (initialCode !== code) {
      setCode(initialCode);
    }
  }, [initialCode]); // eslint-disable-line react-hooks/exhaustive-deps

  // 處理積木編輯器變更
  const handleBlocklyChange = useCallback((newCode: string, newXml: string) => {
    setCode(newCode);
    setXml(newXml);
    onCodeChange?.(newCode);
    onXmlChange?.(newXml);
  }, [onCodeChange, onXmlChange]);

  // 處理程式碼編輯器變更
  const handleMonacoChange = useCallback((newCode: string) => {
    setCode(newCode);
    onCodeChange?.(newCode);
  }, [onCodeChange]);

  // 處理語言切換
  const handleLanguageChange = (newLanguage: Language) => {
    setLanguage(newLanguage);
    onLanguageChange?.(newLanguage);
  };

  // 處理模式切換
  const handleModeSwitch = (newMode: EditorMode) => {
    if (newMode === mode) return;

    // 如果從積木切換到程式碼，直接切換
    if (mode === 'blocks' && newMode === 'code') {
      setMode(newMode);
      return;
    }

    // 如果從程式碼切換到積木，顯示確認對話框（因為手寫程式碼無法完美轉回積木）
    if (mode === 'code' && newMode === 'blocks') {
      if (code.trim()) {
        setPendingMode(newMode);
        setShowConfirmModal(true);
      } else {
        setMode(newMode);
      }
      return;
    }

    setMode(newMode);
  };

  // 確認切換
  const confirmSwitch = () => {
    if (pendingMode) {
      setMode(pendingMode);
      setPendingMode(null);
    }
    setShowConfirmModal(false);
  };

  // 取消切換
  const cancelSwitch = () => {
    setPendingMode(null);
    setShowConfirmModal(false);
  };

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* 工具列 */}
      <div className="flex items-center justify-between p-2 bg-slate-800 rounded-t-lg border border-b-0 border-slate-600">
        {/* 模式切換 */}
        <div className="flex items-center gap-1 p-1 bg-slate-700 rounded-lg">
          {allowedModes.includes('blocks') && (
            <button
              onClick={() => handleModeSwitch('blocks')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                mode === 'blocks'
                  ? 'bg-indigo-500 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-600 hover:text-white'
              }`}
            >
              🧱 {t('editor.blocks', '積木')}
            </button>
          )}
          {allowedModes.includes('code') && (
            <button
              onClick={() => handleModeSwitch('code')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                mode === 'code'
                  ? 'bg-indigo-500 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-600 hover:text-white'
              }`}
            >
              💻 {t('editor.code', '程式碼')}
            </button>
          )}
        </div>

        {/* 語言選擇 */}
        {showLanguageSelector && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-400">{t('editor.language', '語言')}:</span>
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value as Language)}
              className="px-3 py-1.5 text-sm rounded-md border border-slate-600 bg-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="javascript">📜 JavaScript</option>
              <option value="python">🐍 Python</option>
            </select>
          </div>
        )}
      </div>

      {/* 編輯器區域 */}
      <div className="flex-1 relative bg-slate-900 rounded-b-lg border border-slate-600 overflow-hidden">
        <AnimatePresence mode="wait">
          {mode === 'blocks' ? (
            <motion.div
              key="blockly"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0"
            >
              <BlocklyEditor
                initialXml={xml}
                language={language}
                onChange={handleBlocklyChange}
                readOnly={readOnly}
              />
            </motion.div>
          ) : (
            <motion.div
              key="monaco"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0"
            >
              <MonacoEditor
                value={code}
                language={language}
                onChange={handleMonacoChange}
                readOnly={readOnly}
                theme="adventure"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 確認對話框 */}
      <AnimatePresence>
        {showConfirmModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={cancelSwitch}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-800 border border-slate-600 rounded-xl p-6 max-w-md mx-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-white mb-2">
                ⚠️ {t('editor.switchWarning.title', '切換到積木模式？')}
              </h3>
              <p className="text-slate-300 mb-6">
                {t('editor.switchWarning.message', '手動編寫的程式碼可能無法完全轉換為積木。建議先儲存你的程式碼。')}
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={cancelSwitch}
                  className="px-4 py-2 text-slate-300 hover:bg-slate-700 rounded-lg transition-colors"
                >
                  {t('common.cancel', '取消')}
                </button>
                <button
                  onClick={confirmSwitch}
                  className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
                >
                  {t('common.confirm', '確認切換')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default EditorSwitcher;
