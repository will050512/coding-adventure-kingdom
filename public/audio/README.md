# 音效資源指南

## 推薦來源

### OpenGameArt.org
免費遊戲音效資源，適合我們的教育遊戲風格。

## 所需音效列表

### 音效 (SFX)
放置位置: `public/audio/sfx/`

| 檔名 | 用途 | 推薦來源 |
|------|------|----------|
| click.mp3 | UI 按鈕點擊 | [UI Sounds](https://opengameart.org/content/ui-sounds-pack-1) |
| hover.mp3 | 按鈕懸停 | 同上 |
| success.mp3 | 完成關卡 | [512 Sound Effects](https://opengameart.org/content/512-sound-effects-8-bit-style) |
| error.mp3 | 程式執行錯誤 | 同上 |
| level-up.mp3 | 升級 | [Level Up](https://opengameart.org/content/level-up-sound-effects) |
| achievement.mp3 | 獲得成就 | 同上 |
| coin.mp3 | 獲得金幣 | [Coin Sounds](https://opengameart.org/content/coin-sounds) |
| star.mp3 | 獲得星星 | 同上 |
| open-chest.mp3 | 開寶箱 | [Chest Open](https://opengameart.org/content/chest-open-sounds) |
| equip.mp3 | 裝備物品 | [Equipment](https://opengameart.org/content/equipment-sounds) |
| step.mp3 | 角色移動 | [Footsteps](https://opengameart.org/content/footsteps-sounds) |
| turn.mp3 | 角色轉向 | 自製或合成 |
| collect.mp3 | 收集物品 | [Collect Sounds](https://opengameart.org/content/pickup-coin-sounds) |
| mascot-popup.mp3 | 愛米彈出 | 可愛 pop 音效 |

### 背景音樂 (BGM)
放置位置: `public/audio/bgm/`

| 檔名 | 場景 | 風格建議 |
|------|------|----------|
| menu.mp3 | 主選單 | 輕快、神秘 |
| forest.mp3 | 邏輯森林 | 自然、探索 |
| temple.mp3 | 函數神殿 | 神聖、冒險 |
| castle.mp3 | 物件城堡 | 雄偉、挑戰 |

## 音效格式要求

- **格式**: MP3 或 OGG (優先 MP3)
- **採樣率**: 44100 Hz
- **位元率**: 128-192 kbps (音樂) / 64-128 kbps (音效)
- **時長**: 
  - 音效: 0.1-2 秒
  - BGM: 60-180 秒（循環）

## 備選方案：使用免費 CDN

如果不想下載文件，可以使用線上 CDN：

```typescript
// 在 audioManager.ts 中修改路徑
const soundFiles = {
  click: 'https://cdn.pixabay.com/audio/...',
  // ...
};
```

## 授權

確保使用的音效符合以下條件之一：
- CC0 (公共領域)
- CC BY (需標註作者)
- CC BY-SA
- MIT License

**不要使用**有商業限制的音效！
