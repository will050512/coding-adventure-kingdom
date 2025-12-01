import { useRef, useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import type { OnMount, OnChange } from '@monaco-editor/react';
import type { editor } from 'monaco-editor';

interface MonacoEditorProps {
  value: string;
  language?: 'javascript' | 'python';
  onChange?: (value: string) => void;
  readOnly?: boolean;
  theme?: 'light' | 'dark' | 'adventure';
  className?: string;
  lineNumbers?: boolean;
  minimap?: boolean;
  fontSize?: number;
}

// 自定義冒險主題
const adventureTheme: editor.IStandaloneThemeData = {
  base: 'vs',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '6B7280', fontStyle: 'italic' },
    { token: 'keyword', foreground: '8B5CF6', fontStyle: 'bold' },
    { token: 'string', foreground: '059669' },
    { token: 'number', foreground: 'D97706' },
    { token: 'function', foreground: '2563EB' },
    { token: 'variable', foreground: 'DC2626' },
    { token: 'type', foreground: '0891B2' },
  ],
  colors: {
    'editor.background': '#FEFEFE',
    'editor.foreground': '#1F2937',
    'editor.lineHighlightBackground': '#F3F4F6',
    'editor.selectionBackground': '#DDD6FE',
    'editorCursor.foreground': '#8B5CF6',
    'editorLineNumber.foreground': '#9CA3AF',
    'editorLineNumber.activeForeground': '#8B5CF6',
    'editor.inactiveSelectionBackground': '#E5E7EB',
  },
};

// 友善的錯誤訊息對照表
const friendlyErrors: Record<string, string> = {
  'SyntaxError: Unexpected token': '語法錯誤：意外的符號',
  'SyntaxError: Unexpected identifier': '語法錯誤：意外的識別字',
  'SyntaxError: missing': '語法錯誤：缺少',
  'ReferenceError': '參考錯誤：變數未定義',
  'TypeError': '型別錯誤：操作不被允許',
  'unexpected end of input': '程式碼不完整，可能缺少括號或分號',
  'is not defined': '未定義，請先宣告變數或函式',
  'is not a function': '不是函式，無法呼叫',
};

export function MonacoEditor({
  value,
  language = 'javascript',
  onChange,
  readOnly = false,
  theme = 'adventure',
  className = '',
  lineNumbers = true,
  minimap = false,
  fontSize = 16,
}: MonacoEditorProps) {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // 處理編輯器載入
  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;

    // 註冊自定義主題
    monaco.editor.defineTheme('adventure', adventureTheme);
    
    if (theme === 'adventure') {
      monaco.editor.setTheme('adventure');
    }

    // 註冊遊戲 API 自動完成
    registerGameCompletions(monaco, language);

    // 設定編輯器選項
    editor.updateOptions({
      fontSize,
      fontFamily: "'Fira Code', 'Consolas', monospace",
      fontLigatures: true,
      tabSize: 2,
      wordWrap: 'on',
      automaticLayout: true,
      scrollBeyondLastLine: false,
      suggestOnTriggerCharacters: true,
      quickSuggestions: true,
      acceptSuggestionOnEnter: 'on',
    });

    setIsLoaded(true);
  };

  // 處理程式碼變更
  const handleChange: OnChange = (newValue) => {
    if (onChange && newValue !== undefined) {
      onChange(newValue);
    }
  };

  // 註冊遊戲 API 自動完成
  function registerGameCompletions(monaco: typeof import('monaco-editor'), lang: string) {
    const gameCommands = [
      {
        label: lang === 'python' ? 'move_forward' : 'moveForward',
        kind: monaco.languages.CompletionItemKind.Function,
        insertText: lang === 'python' ? 'move_forward(${1:steps})' : 'moveForward(${1:steps});',
        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        documentation: '向前移動指定步數',
      },
      {
        label: lang === 'python' ? 'turn_left' : 'turnLeft',
        kind: monaco.languages.CompletionItemKind.Function,
        insertText: lang === 'python' ? 'turn_left()' : 'turnLeft();',
        documentation: '向左轉',
      },
      {
        label: lang === 'python' ? 'turn_right' : 'turnRight',
        kind: monaco.languages.CompletionItemKind.Function,
        insertText: lang === 'python' ? 'turn_right()' : 'turnRight();',
        documentation: '向右轉',
      },
      {
        label: 'collect',
        kind: monaco.languages.CompletionItemKind.Function,
        insertText: lang === 'python' ? 'collect()' : 'collect();',
        documentation: '收集當前位置的寶物',
      },
      {
        label: 'attack',
        kind: monaco.languages.CompletionItemKind.Function,
        insertText: lang === 'python' ? 'attack()' : 'attack();',
        documentation: '攻擊前方的敵人',
      },
    ];

    monaco.languages.registerCompletionItemProvider(lang, {
      provideCompletionItems: (model, position) => {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };

        return {
          suggestions: gameCommands.map((cmd) => ({
            ...cmd,
            range,
          })),
        };
      },
    });
  }

  // 取得友善的錯誤訊息
  const getFriendlyError = (error: string): string => {
    for (const [key, message] of Object.entries(friendlyErrors)) {
      if (error.includes(key)) {
        return message;
      }
    }
    return error;
  };

  // 驗證程式碼
  const validateCode = async () => {
    if (!editorRef.current) return [];

    const code = editorRef.current.getValue();
    const markers: editor.IMarkerData[] = [];

    if (language === 'javascript') {
      try {
        new Function(code);
      } catch (error) {
        if (error instanceof SyntaxError) {
          const message = getFriendlyError(error.message);
          markers.push({
            severity: 8, // Error
            message: `🔴 ${message}`,
            startLineNumber: 1,
            startColumn: 1,
            endLineNumber: 1,
            endColumn: 1,
          });
        }
      }
    }

    return markers;
  };

  // 當程式碼變更時驗證
  useEffect(() => {
    if (isLoaded && editorRef.current) {
      const timeout = setTimeout(async () => {
        const markers = await validateCode();
        const model = editorRef.current?.getModel();
        if (model) {
          import('monaco-editor').then((monaco) => {
            monaco.editor.setModelMarkers(model, 'validation', markers);
          });
        }
      }, 500);

      return () => clearTimeout(timeout);
    }
  }, [value, isLoaded]); // eslint-disable-line react-hooks/exhaustive-deps

  // 對應主題
  const monacoTheme = theme === 'dark' ? 'vs-dark' : theme === 'adventure' ? 'adventure' : 'light';

  return (
    <div className={`relative w-full h-full min-h-[300px] rounded-lg overflow-hidden border border-gray-200 ${className}`}>
      <Editor
        height="100%"
        language={language}
        value={value}
        onChange={handleChange}
        onMount={handleEditorMount}
        theme={monacoTheme}
        loading={
          <div className="flex items-center justify-center h-full bg-gray-50">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
          </div>
        }
        options={{
          readOnly,
          lineNumbers: lineNumbers ? 'on' : 'off',
          minimap: { enabled: minimap },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          fontSize,
          tabSize: 2,
          wordWrap: 'on',
        }}
      />
      
      {/* 語言標籤 */}
      <div className="absolute top-2 right-2 px-2 py-1 bg-gray-100 rounded text-xs font-medium text-gray-600">
        {language === 'python' ? '🐍 Python' : '📜 JavaScript'}
      </div>
    </div>
  );
}

export default MonacoEditor;
