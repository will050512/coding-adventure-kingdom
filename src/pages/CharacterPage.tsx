import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { usePlayerStore } from '../stores/playerStore';
import { CharacterAvatar, defaultCharacter } from '../components/Character';
import { shopItems } from '../data';

type TabType = 'stats' | 'equipment' | 'customize';

export function CharacterPage() {
  const navigate = useNavigate();
  const { player, equipItem, unequipItem } = usePlayerStore();
  const [activeTab, setActiveTab] = useState<TabType>('stats');

  // 模擬角色資料（實際應從 player store 取得）
  const characterData = player?.character || defaultCharacter;

  // 取得玩家擁有的物品
  const ownedItems = shopItems.filter(item => 
    player?.inventory?.includes(item.id)
  );

  // 取得已裝備的物品
  const equippedItems = player?.equipment || {};

  // 計算角色屬性
  const baseStats = {
    attack: 10,
    defense: 10,
    magic: 10,
    speed: 10,
    luck: 10,
  };

  // 加上裝備加成
  const calculateTotalStats = () => {
    const stats = { ...baseStats };
    Object.values(equippedItems).forEach((itemId: unknown) => {
      const item = shopItems.find(i => i.id === itemId);
      if (item?.stats) {
        Object.entries(item.stats).forEach(([stat, value]) => {
          if (stat in stats) {
            stats[stat as keyof typeof stats] += value;
          }
        });
      }
    });
    return stats;
  };

  const totalStats = calculateTotalStats();

  // 裝備分類
  const equipmentSlots = [
    { key: 'hat', name: '帽子', icon: '🎩' },
    { key: 'outfit', name: '服裝', icon: '👔' },
    { key: 'accessory', name: '飾品', icon: '💍' },
    { key: 'weapon', name: '武器', icon: '⚔️' },
    { key: 'mount', name: '坐騎', icon: '🐴' },
    { key: 'pet', name: '寵物', icon: '🐾' },
  ];

  const handleEquip = (slot: string, itemId: string) => {
    equipItem?.(slot, itemId);
  };

  const handleUnequip = (slot: string) => {
    unequipItem?.(slot);
  };

  const tabs: { key: TabType; label: string; icon: string }[] = [
    { key: 'stats', label: '屬性', icon: '📊' },
    { key: 'equipment', label: '裝備', icon: '🎒' },
    { key: 'customize', label: '自訂', icon: '🎨' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900 p-4">
      {/* 標題列 */}
      <div className="max-w-6xl mx-auto mb-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            ← 返回
          </button>
          <h1 className="text-3xl font-bold text-white">
            👤 {player?.name || '冒險者'} 的角色
          </h1>
          <div className="w-24" /> {/* Spacer */}
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 角色預覽 */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20"
          >
            <h2 className="text-xl font-bold text-white mb-4 text-center">角色預覽</h2>
            
            {/* 角色顯示 */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="w-48 h-48 rounded-full bg-gradient-to-br from-purple-500/30 to-blue-500/30 flex items-center justify-center">
                  <CharacterAvatar
                    character={characterData}
                    equipment={equippedItems}
                    size="xl"
                  />
                </div>
                {/* 等級徽章 */}
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
                  <div className="px-4 py-1 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full text-white font-bold text-sm">
                    Lv. {player?.level || 1}
                  </div>
                </div>
              </div>
            </div>

            {/* 經驗值條 */}
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-300 mb-1">
                <span>經驗值</span>
                <span>{player?.xp || 0} / {(player?.level || 1) * 100}</span>
              </div>
              <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-400"
                  initial={{ width: 0 }}
                  animate={{ 
                    width: `${((player?.xp || 0) / ((player?.level || 1) * 100)) * 100}%` 
                  }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                />
              </div>
            </div>

            {/* 金幣顯示 */}
            <div className="flex items-center justify-center gap-2 text-yellow-400 text-xl font-bold">
              <span>🪙</span>
              <span>{player?.coins?.toLocaleString() || 0}</span>
            </div>
          </motion.div>
        </div>

        {/* 主要內容區 */}
        <div className="lg:col-span-2">
          {/* 分頁標籤 */}
          <div className="flex gap-2 mb-4">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                  activeTab === tab.key
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* 分頁內容 */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20"
            >
              {/* 屬性面板 */}
              {activeTab === 'stats' && (
                <div>
                  <h3 className="text-xl font-bold text-white mb-4">角色屬性</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(totalStats).map(([stat, value]) => {
                      const statInfo = {
                        attack: { name: '攻擊力', icon: '⚔️', color: 'from-red-500 to-orange-500' },
                        defense: { name: '防禦力', icon: '🛡️', color: 'from-blue-500 to-cyan-500' },
                        magic: { name: '魔力', icon: '✨', color: 'from-purple-500 to-pink-500' },
                        speed: { name: '速度', icon: '💨', color: 'from-green-500 to-emerald-500' },
                        luck: { name: '幸運', icon: '🍀', color: 'from-yellow-500 to-amber-500' },
                      }[stat];

                      const baseValue = baseStats[stat as keyof typeof baseStats];
                      const bonus = value - baseValue;

                      return (
                        <motion.div
                          key={stat}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="bg-white/5 rounded-xl p-4"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">{statInfo?.icon}</span>
                              <span className="text-white font-medium">{statInfo?.name}</span>
                            </div>
                            <div className="text-right">
                              <span className="text-2xl font-bold text-white">{value}</span>
                              {bonus > 0 && (
                                <span className="text-green-400 text-sm ml-1">(+{bonus})</span>
                              )}
                            </div>
                          </div>
                          <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                            <motion.div
                              className={`h-full bg-gradient-to-r ${statInfo?.color}`}
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(value, 100)}%` }}
                              transition={{ duration: 0.5, delay: 0.1 }}
                            />
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* 進度統計 */}
                  <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: '完成關卡', value: player?.completedLevels?.length || 0, icon: '🏆' },
                      { label: '獲得星星', value: player?.totalStars || 0, icon: '⭐' },
                      { label: '解鎖成就', value: player?.achievements?.length || 0, icon: '🎖️' },
                      { label: '收集物品', value: player?.inventory?.length || 0, icon: '🎁' },
                    ].map(stat => (
                      <div
                        key={stat.label}
                        className="bg-white/5 rounded-xl p-4 text-center"
                      >
                        <div className="text-3xl mb-1">{stat.icon}</div>
                        <div className="text-2xl font-bold text-white">{stat.value}</div>
                        <div className="text-sm text-gray-400">{stat.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 裝備面板 */}
              {activeTab === 'equipment' && (
                <div>
                  <h3 className="text-xl font-bold text-white mb-4">裝備管理</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {equipmentSlots.map(slot => {
                      const equippedItemId = equippedItems[slot.key as keyof typeof equippedItems];
                      const equippedItem = shopItems.find(i => i.id === equippedItemId);
                      const availableItems = ownedItems.filter(i => i.category === slot.key);

                      return (
                        <div
                          key={slot.key}
                          className="bg-white/5 rounded-xl p-4"
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <span className="text-2xl">{slot.icon}</span>
                            <span className="text-white font-medium">{slot.name}</span>
                          </div>

                          {/* 已裝備物品 */}
                          <div className="bg-black/20 rounded-lg p-3 mb-3">
                            {equippedItem ? (
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="text-2xl">{equippedItem.icon}</span>
                                  <div>
                                    <div className="text-white text-sm font-medium">
                                      {equippedItem.name}
                                    </div>
                                    {equippedItem.stats && (
                                      <div className="text-xs text-gray-400">
                                        {Object.entries(equippedItem.stats)
                                          .map(([k, v]) => `${k} +${v}`)
                                          .join(', ')}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <button
                                  onClick={() => handleUnequip(slot.key)}
                                  className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-sm hover:bg-red-500/30"
                                >
                                  卸下
                                </button>
                              </div>
                            ) : (
                              <div className="text-gray-500 text-center py-2">
                                未裝備
                              </div>
                            )}
                          </div>

                          {/* 可用物品列表 */}
                          {availableItems.length > 0 && (
                            <div className="space-y-2 max-h-32 overflow-y-auto">
                              {availableItems
                                .filter(item => item.id !== equippedItemId)
                                .map(item => (
                                  <button
                                    key={item.id}
                                    onClick={() => handleEquip(slot.key, item.id)}
                                    className="w-full flex items-center justify-between p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                                  >
                                    <div className="flex items-center gap-2">
                                      <span>{item.icon}</span>
                                      <span className="text-white text-sm">{item.name}</span>
                                    </div>
                                    <span className="text-green-400 text-xs">裝備</span>
                                  </button>
                                ))}
                            </div>
                          )}

                          {availableItems.length === 0 && !equippedItem && (
                            <div className="text-center">
                              <button
                                onClick={() => navigate('/shop')}
                                className="text-purple-400 text-sm hover:text-purple-300"
                              >
                                前往商店購買 →
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 自訂面板 */}
              {activeTab === 'customize' && (
                <div>
                  <h3 className="text-xl font-bold text-white mb-4">外觀自訂</h3>
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🎨</div>
                    <p className="text-gray-400 mb-4">
                      角色外觀自訂功能開發中...
                    </p>
                    <button
                      onClick={() => navigate('/create-character')}
                      className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
                    >
                      重新創建角色
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default CharacterPage;
