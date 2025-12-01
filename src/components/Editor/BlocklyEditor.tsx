import { useEffect, useRef, useState, useCallback } from 'react';
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import { pythonGenerator } from 'blockly/python';
import 'blockly/blocks';

// 繁體中文語言包
import * as zhHant from 'blockly/msg/zh-hant';

interface BlocklyEditorProps {
  initialXml?: string;
  language?: 'javascript' | 'python';
  onChange?: (code: string, xml: string) => void;
  readOnly?: boolean;
  toolboxConfig?: Blockly.utils.toolbox.ToolboxDefinition;
  className?: string;
}

// 預設工具箱配置
const defaultToolbox: Blockly.utils.toolbox.ToolboxDefinition = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category',
      name: '🎮 遊戲指令',
      colour: '#5C81A6',
      contents: [
        { kind: 'block', type: 'game_move_forward' },
        { kind: 'block', type: 'game_turn_left' },
        { kind: 'block', type: 'game_turn_right' },
        { kind: 'block', type: 'game_collect' },
        { kind: 'block', type: 'game_attack' },
      ],
    },
    {
      kind: 'category',
      name: '🔄 邏輯',
      colour: '#5CA65C',
      contents: [
        { kind: 'block', type: 'controls_if' },
        { kind: 'block', type: 'logic_compare' },
        { kind: 'block', type: 'logic_operation' },
        { kind: 'block', type: 'logic_negate' },
        { kind: 'block', type: 'logic_boolean' },
      ],
    },
    {
      kind: 'category',
      name: '🔁 迴圈',
      colour: '#5CA6A6',
      contents: [
        { kind: 'block', type: 'controls_repeat_ext' },
        { kind: 'block', type: 'controls_whileUntil' },
        { kind: 'block', type: 'controls_for' },
        { kind: 'block', type: 'controls_forEach' },
        { kind: 'block', type: 'controls_flow_statements' },
      ],
    },
    {
      kind: 'category',
      name: '🔢 數學',
      colour: '#5C68A6',
      contents: [
        { kind: 'block', type: 'math_number' },
        { kind: 'block', type: 'math_arithmetic' },
        { kind: 'block', type: 'math_single' },
        { kind: 'block', type: 'math_random_int' },
        { kind: 'block', type: 'math_modulo' },
      ],
    },
    {
      kind: 'category',
      name: '📝 文字',
      colour: '#A65C81',
      contents: [
        { kind: 'block', type: 'text' },
        { kind: 'block', type: 'text_join' },
        { kind: 'block', type: 'text_length' },
        { kind: 'block', type: 'text_print' },
        { kind: 'block', type: 'text_prompt_ext' },
      ],
    },
    {
      kind: 'category',
      name: '📦 變數',
      colour: '#A65CA6',
      custom: 'VARIABLE',
    },
    {
      kind: 'category',
      name: '🔧 函式',
      colour: '#A6745C',
      custom: 'PROCEDURE',
    },
  ],
};

// 註冊自定義遊戲積木
function registerCustomBlocks() {
  // 向前移動
  Blockly.Blocks['game_move_forward'] = {
    init: function(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('🚶 向前走')
        .appendField(new Blockly.FieldNumber(1, 1, 10), 'STEPS')
        .appendField('步');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(230);
      this.setTooltip('讓角色向前移動指定步數');
    },
  };

  javascriptGenerator.forBlock['game_move_forward'] = function(block: Blockly.Block) {
    const steps = block.getFieldValue('STEPS');
    return `moveForward(${steps});\n`;
  };

  pythonGenerator.forBlock['game_move_forward'] = function(block: Blockly.Block) {
    const steps = block.getFieldValue('STEPS');
    return `move_forward(${steps})\n`;
  };

  // 左轉
  Blockly.Blocks['game_turn_left'] = {
    init: function(this: Blockly.Block) {
      this.appendDummyInput().appendField('⬅️ 左轉');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(230);
      this.setTooltip('讓角色向左轉');
    },
  };

  javascriptGenerator.forBlock['game_turn_left'] = function() {
    return 'turnLeft();\n';
  };

  pythonGenerator.forBlock['game_turn_left'] = function() {
    return 'turn_left()\n';
  };

  // 右轉
  Blockly.Blocks['game_turn_right'] = {
    init: function(this: Blockly.Block) {
      this.appendDummyInput().appendField('➡️ 右轉');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(230);
      this.setTooltip('讓角色向右轉');
    },
  };

  javascriptGenerator.forBlock['game_turn_right'] = function() {
    return 'turnRight();\n';
  };

  pythonGenerator.forBlock['game_turn_right'] = function() {
    return 'turn_right()\n';
  };

  // 收集
  Blockly.Blocks['game_collect'] = {
    init: function(this: Blockly.Block) {
      this.appendDummyInput().appendField('💎 收集寶物');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(60);
      this.setTooltip('收集當前位置的寶物');
    },
  };

  javascriptGenerator.forBlock['game_collect'] = function() {
    return 'collect();\n';
  };

  pythonGenerator.forBlock['game_collect'] = function() {
    return 'collect()\n';
  };

  // 攻擊
  Blockly.Blocks['game_attack'] = {
    init: function(this: Blockly.Block) {
      this.appendDummyInput().appendField('⚔️ 攻擊');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(0);
      this.setTooltip('攻擊前方的敵人');
    },
  };

  javascriptGenerator.forBlock['game_attack'] = function() {
    return 'attack();\n';
  };

  pythonGenerator.forBlock['game_attack'] = function() {
    return 'attack()\n';
  };
}

// 設定語言
Blockly.setLocale(zhHant as unknown as { [key: string]: string });

// 註冊自定義積木
registerCustomBlocks();

export function BlocklyEditor({
  initialXml,
  language = 'javascript',
  onChange,
  readOnly = false,
  toolboxConfig = defaultToolbox,
  className = '',
}: BlocklyEditorProps) {
  const blocklyRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // 生成程式碼
  const generateCode = useCallback(() => {
    if (!workspaceRef.current) return '';
    
    try {
      if (language === 'python') {
        return pythonGenerator.workspaceToCode(workspaceRef.current);
      }
      return javascriptGenerator.workspaceToCode(workspaceRef.current);
    } catch (error) {
      console.error('Code generation error:', error);
      return '';
    }
  }, [language]);

  // 取得 XML
  const getXml = useCallback(() => {
    if (!workspaceRef.current) return '';
    
    const xml = Blockly.Xml.workspaceToDom(workspaceRef.current);
    return Blockly.Xml.domToText(xml);
  }, []);

  // 初始化 Blockly
  useEffect(() => {
    if (!blocklyRef.current || workspaceRef.current) return;

    const workspace = Blockly.inject(blocklyRef.current, {
      toolbox: toolboxConfig,
      grid: {
        spacing: 20,
        length: 3,
        colour: '#ccc',
        snap: true,
      },
      zoom: {
        controls: true,
        wheel: true,
        startScale: 1.0,
        maxScale: 3,
        minScale: 0.3,
        scaleSpeed: 1.2,
      },
      trashcan: true,
      move: {
        scrollbars: true,
        drag: true,
        wheel: true,
      },
      readOnly,
      theme: Blockly.Theme.defineTheme('adventure', {
        name: 'adventure',
        base: Blockly.Themes.Classic,
        fontStyle: {
          family: 'Nunito, Noto Sans TC, sans-serif',
          weight: 'bold',
          size: 12,
        },
        startHats: true,
      }),
    });

    workspaceRef.current = workspace;

    // 載入初始 XML
    if (initialXml) {
      try {
        const xml = Blockly.utils.xml.textToDom(initialXml);
        Blockly.Xml.domToWorkspace(xml, workspace);
      } catch (error) {
        console.error('Failed to load initial XML:', error);
      }
    }

    // 監聽變更
    workspace.addChangeListener((event: Blockly.Events.Abstract) => {
      if (
        event.type === Blockly.Events.BLOCK_CHANGE ||
        event.type === Blockly.Events.BLOCK_CREATE ||
        event.type === Blockly.Events.BLOCK_DELETE ||
        event.type === Blockly.Events.BLOCK_MOVE
      ) {
        if (onChange) {
          onChange(generateCode(), getXml());
        }
      }
    });

    setIsLoaded(true);

    // 清理
    return () => {
      if (workspaceRef.current) {
        workspaceRef.current.dispose();
        workspaceRef.current = null;
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 當語言變更時重新生成程式碼
  useEffect(() => {
    if (isLoaded && onChange) {
      onChange(generateCode(), getXml());
    }
  }, [language, isLoaded, generateCode, getXml, onChange]);

  // 處理視窗大小變更
  useEffect(() => {
    const handleResize = () => {
      if (workspaceRef.current) {
        Blockly.svgResize(workspaceRef.current);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className={`relative w-full h-full min-h-[400px] ${className}`}>
      <div ref={blocklyRef} className="w-full h-full" />
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/50">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      )}
    </div>
  );
}

export default BlocklyEditor;
