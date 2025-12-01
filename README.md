# 🏰 程式冒險王國 | Coding Adventure Kingdom

<div align="center">

**透過遊戲學習程式設計！闘關、解謎、收集裝備，在冒險中掌握 JavaScript 和 Python。**

[![Live Demo](https://img.shields.io/badge/🎮_Live_Demo-Play_Now-7c3aed?style=for-the-badge)](https://your-username.github.io/coding-adventure-kingdom)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)
[![Made with React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=for-the-badge&logo=typescript)](https://typescriptlang.org)

[English](#english) | [繁體中文](#繁體中文) | [简体中文](#简体中文)

</div>

---

## 🌟 特色功能

### 🎯 遊戲化學習體驗
- **角色創建系統** - 自訂你的冒險者外觀
- **三大區域冒險** - 邏輯森林、JavaScript 神殿、Python 城堡
- **45+ 精心設計關卡** - 由淺入深的程式概念教學
- **成就系統** - 解鎖 25+ 種成就徽章
- **裝備商店** - 使用金幣購買 50+ 種裝備

### 💻 雙編輯器模式
- **積木編輯器 (Blockly)** - 適合程式新手，拖拉積木學習邏輯
- **程式碼編輯器 (Monaco)** - VS Code 等級的編輯體驗，支援自動補全

### 🌐 多語言支援
- 繁體中文 (zh-TW)
- 简体中文 (zh-CN)  
- English (en)

### 📱 PWA 支援
- 離線使用
- 安裝到桌面
- 響應式設計，支援手機平板

---

## 🚀 快速開始

### 線上遊玩

直接訪問：**[https://your-username.github.io/coding-adventure-kingdom](https://your-username.github.io/coding-adventure-kingdom)**

### 本地開發

```bash
# 複製專案
git clone https://github.com/your-username/coding-adventure-kingdom.git
cd coding-adventure-kingdom

# 安裝依賴
npm install

# 啟動開發伺服器
npm run dev

# 開啟瀏覽器訪問 http://localhost:5173
```

### 建置部署

```bash
# 建置生產版本
npm run build

# 預覽建置結果
npm run preview
```

---

## 🛠️ 技術架構

### 前端框架
- **React 19** - UI 框架
- **TypeScript 5.9** - 類型安全
- **Vite 7.2** - 建置工具
- **React Router 7** - 路由管理

### 狀態管理 & 資料
- **Zustand** - 輕量級狀態管理
- **Dexie (IndexedDB)** - 本地資料持久化
- **localStorage** - 設定儲存

### UI & 動畫
- **Tailwind CSS 4** - 原子化 CSS
- **Framer Motion** - 流暢動畫
- **Glass Morphism** - 現代玻璃擬態設計

### 程式碼編輯器
- **Blockly** - Google 積木式程式編輯器
- **Monaco Editor** - VS Code 核心編輯器
- **Pyodide** - 瀏覽器端 Python 執行環境 (WASM)

### 其他
- **i18next** - 國際化
- **Howler.js** - 音效管理
- **PWA (vite-plugin-pwa)** - 漸進式網頁應用

---

## 📁 專案結構

```
coding-adventure-kingdom/
├── public/
│   ├── icons/          # PWA 圖示
│   ├── sounds/         # 音效檔案
│   └── manifest.json   # PWA 設定
├── src/
│   ├── components/     # React 元件
│   │   ├── Character/  # 角色相關
│   │   ├── Editor/     # 編輯器 (Blockly/Monaco)
│   │   └── ui/         # UI 元件庫
│   ├── data/           # 遊戲資料
│   │   ├── levels.ts   # 關卡定義
│   │   ├── achievements.ts
│   │   └── shop.ts
│   ├── i18n/           # 多語言翻譯
│   ├── pages/          # 頁面元件
│   ├── services/       # 服務層
│   │   ├── database.ts # IndexedDB
│   │   ├── jsRunner.ts # JS 執行器
│   │   └── pythonRunner.ts
│   ├── stores/         # Zustand stores
│   └── types/          # TypeScript 型別
├── index.html
├── vite.config.ts
└── package.json
```

---

## 🎓 學習路徑

### 🌲 邏輯森林 (Level 1-15)
**適合對象：** 完全零基礎的初學者

- 變數與資料型別
- 基本運算
- 條件判斷 (if/else)
- 迴圈 (for/while)
- 陣列基礎

### ⛩️ JavaScript 神殿 (Level 16-30)
**適合對象：** 有基礎概念，想深入 JS

- 函數定義與呼叫
- 物件與屬性
- 陣列方法 (map, filter, reduce)
- DOM 操作基礎
- 事件處理

### 🏯 Python 城堡 (Level 31-45)
**適合對象：** 想學習第二語言

- Python 語法入門
- 列表與字典
- 函數與模組
- 檔案處理概念
- 專案實作

---

## 🌐 部署到 GitHub Pages

### 手動部署

1. 修改 `vite.config.ts` 中的 `base` 設定：
```ts
export default defineConfig({
  base: '/coding-adventure-kingdom/',
  // ...其他設定
})
```

2. 建置專案：
```bash
npm run build
```

3. 部署到 GitHub Pages：
```bash
npm run deploy
```

### 自動部署 (GitHub Actions)

專案已配置 GitHub Actions，當推送到 `main` 分支時會自動部署。

---

## 🤝 貢獻指南

歡迎任何形式的貢獻！請查看 [CONTRIBUTING.md](CONTRIBUTING.md) 了解詳情。

### 貢獻方式
- 🐛 回報 Bug
- 💡 提出新功能建議
- 📝 改善文件
- 🌐 翻譯支援
- 💻 提交程式碼

---

## 📜 授權

本專案採用 [MIT 授權](LICENSE)。

---

## 🙏 致謝

感謝以下開源專案和資源：

- [React](https://react.dev)
- [Blockly](https://developers.google.com/blockly)
- [Monaco Editor](https://microsoft.github.io/monaco-editor/)
- [Pyodide](https://pyodide.org)
- [Tailwind CSS](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion/)

詳細致謝名單請見 [CREDITS.md](CREDITS.md)。

---

<div align="center">

**🎮 開始你的程式冒險吧！**

Made with ❤️ for learners everywhere

</div>

---

<a name="english"></a>
## English

### Coding Adventure Kingdom

A gamified programming education platform that makes learning to code fun! Complete levels, solve puzzles, collect equipment, and master JavaScript and Python through adventure.

**Features:**
- 45+ carefully designed levels
- Dual editor mode (Blockly + Monaco)
- Achievement system
- Equipment shop
- Multi-language support (zh-TW, zh-CN, en)
- PWA support

**Quick Start:**
```bash
git clone https://github.com/your-username/coding-adventure-kingdom.git
cd coding-adventure-kingdom
npm install
npm run dev
```

---

<a name="简体中文"></a>
## 简体中文

### 程序冒险王国

游戏化编程教育平台，让学习编程变得有趣！通过闯关、解谜、收集装备，在冒险中掌握 JavaScript 和 Python。

**特色功能：**
- 45+ 精心设计关卡
- 双编辑器模式（Blockly + Monaco）
- 成就系统
- 装备商店
- 多语言支持（繁体中文、简体中文、英文）
- PWA 支持

**快速开始：**
```bash
git clone https://github.com/your-username/coding-adventure-kingdom.git
cd coding-adventure-kingdom
npm install
npm run dev
```
