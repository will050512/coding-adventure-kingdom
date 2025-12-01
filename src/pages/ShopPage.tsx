import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
// Modal not used - purchase flow is inline
import { shopItems, shopItemsByCategory, type ShopItem } from '@/data/shop';
import { usePlayerStore } from '@/stores/playerStore';
import { audioManager } from '@/services/audioManager';

const categoryInfo: Record<string, { name: string; icon: string }> = {
  hat: { name: '帽子', icon: '🎩' },
  outfit: { name: '服裝', icon: '👕' },
  accessory: { name: '配件', icon: '💍' },
  weapon: { name: '武器', icon: '⚔️' },
  mount: { name: '坐騎', icon: '🐴' },
  consumable: { name: '消耗品', icon: '🧪' },
};

const rarityColors: Record<string, { bg: string; border: string; text: string }> = {
  common: { bg: 'bg-gray-500/20', border: 'border-gray-400', text: 'text-gray-300' },
  rare: { bg: 'bg-blue-500/20', border: 'border-blue-400', text: 'text-blue-300' },
  epic: { bg: 'bg-purple-500/20', border: 'border-purple-400', text: 'text-purple-300' },
  legendary: { bg: 'bg-amber-500/20', border: 'border-amber-400', text: 'text-amber-300' },
};

export function ShopPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { player, addCoins } = usePlayerStore();
  
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);

  // 模擬已購買的物品
  const [purchasedItems, setPurchasedItems] = useState<Set<string>>(new Set());

  // 過濾商品
  const filteredItems = useMemo(() => {
    if (selectedCategory === 'all') return shopItems.filter(item => item.price > 0);
    return shopItemsByCategory[selectedCategory]?.filter(item => item.price > 0) || [];
  }, [selectedCategory]);

  // 檢查是否可購買
  const canPurchase = (item: ShopItem): boolean => {
    if (!player) return false;
    if (purchasedItems.has(item.id)) return false;
    if (player.coins < item.price) return false;
    
    if (item.requirement) {
      if (item.requirement.level && player.level < item.requirement.level) return false;
      // 其他條件檢查...
    }
    
    return true;
  };

  // 購買物品
  const handlePurchase = () => {
    if (!selectedItem || !player || !canPurchase(selectedItem)) return;
    
    // 扣除金幣
    addCoins(-selectedItem.price);
    
    // 添加到已購買
    setPurchasedItems(prev => new Set([...prev, selectedItem.id]));
    
    // 播放音效
    audioManager.play('success');
    
    // 顯示成功訊息
    setPurchaseSuccess(true);
    setTimeout(() => {
      setPurchaseSuccess(false);
      setShowPurchaseModal(false);
      setSelectedItem(null);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-900 via-orange-900 to-red-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* 頂部導航 */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
          >
            <span>←</span>
            <span>{t('common.back', '返回')}</span>
          </button>
          
          <h1 className="text-2xl font-bold text-white">🏪 {t('shop.title', '商店')}</h1>
          
          <div className="flex items-center gap-2 bg-black/30 px-4 py-2 rounded-full">
            <span className="text-amber-400">💰</span>
            <span className="text-white font-bold">{player?.coins || 0}</span>
          </div>
        </div>

        {/* 分類標籤 */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selectedCategory === 'all'
                ? 'bg-white text-gray-900'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            🛒 全部
          </button>
          {Object.entries(categoryInfo).map(([key, { name, icon }]) => (
            <button
              key={key}
              onClick={() => setSelectedCategory(key)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedCategory === key
                  ? 'bg-white text-gray-900'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {icon} {name}
            </button>
          ))}
        </div>

        {/* 商品網格 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {filteredItems.map((item, index) => {
            const isPurchased = purchasedItems.has(item.id);
            const canBuy = canPurchase(item);
            const colors = rarityColors[item.rarity];
            
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card
                  variant="glass"
                  className={`p-4 cursor-pointer transition-all hover:scale-105 border-2 ${colors.border} ${colors.bg} ${
                    isPurchased ? 'opacity-50' : ''
                  }`}
                  onClick={() => {
                    setSelectedItem(item);
                    setShowPurchaseModal(true);
                  }}
                >
                  <div className="text-center">
                    <span className="text-4xl">{item.icon}</span>
                    <h3 className="text-white font-medium mt-2 text-sm">{item.name}</h3>
                    
                    <div className={`text-xs mt-1 ${colors.text}`}>
                      {item.rarity === 'legendary' ? '傳說' :
                       item.rarity === 'epic' ? '史詩' :
                       item.rarity === 'rare' ? '稀有' : '普通'}
                    </div>
                    
                    <div className="flex items-center justify-center gap-1 mt-2">
                      <span className="text-amber-400">💰</span>
                      <span className={`font-bold ${canBuy ? 'text-white' : 'text-red-400'}`}>
                        {item.price}
                      </span>
                    </div>
                    
                    {isPurchased && (
                      <div className="mt-2 text-green-400 text-xs">✓ 已購買</div>
                    )}
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* 購買確認彈窗 */}
        <AnimatePresence>
          {showPurchaseModal && selectedItem && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
              onClick={() => !purchaseSuccess && setShowPurchaseModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className={`${rarityColors[selectedItem.rarity].bg} border-2 ${rarityColors[selectedItem.rarity].border} rounded-2xl p-6 max-w-sm w-full shadow-2xl backdrop-blur-xl`}
                onClick={(e) => e.stopPropagation()}
              >
                {purchaseSuccess ? (
                  <div className="text-center py-8">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring' }}
                      className="text-6xl"
                    >
                      🎉
                    </motion.div>
                    <p className="text-white text-xl font-bold mt-4">購買成功！</p>
                  </div>
                ) : (
                  <>
                    <div className="text-center">
                      <span className="text-6xl">{selectedItem.icon}</span>
                      <h3 className="text-xl font-bold text-white mt-4">{selectedItem.name}</h3>
                      <p className="text-white/80 mt-2 text-sm">{selectedItem.description}</p>
                      
                      {/* 屬性加成 */}
                      {selectedItem.stats && (
                        <div className="mt-4 p-3 bg-black/20 rounded-lg text-sm">
                          <p className="text-white/60 mb-2">屬性加成</p>
                          <div className="flex flex-wrap justify-center gap-2">
                            {selectedItem.stats.xpBonus && (
                              <span className="text-blue-300">XP +{selectedItem.stats.xpBonus}%</span>
                            )}
                            {selectedItem.stats.coinBonus && (
                              <span className="text-amber-300">金幣 +{selectedItem.stats.coinBonus}%</span>
                            )}
                            {selectedItem.stats.hintDiscount && (
                              <span className="text-green-300">提示 -{selectedItem.stats.hintDiscount}%</span>
                            )}
                          </div>
                        </div>
                      )}
                      
                      {/* 需求條件 */}
                      {selectedItem.requirement && (
                        <div className="mt-3 text-xs text-white/60">
                          {selectedItem.requirement.level && (
                            <p>需要等級 {selectedItem.requirement.level}</p>
                          )}
                          {selectedItem.requirement.achievement && (
                            <p>需要成就：{selectedItem.requirement.achievement}</p>
                          )}
                        </div>
                      )}
                      
                      {/* 價格 */}
                      <div className="mt-4 flex items-center justify-center gap-2 text-xl">
                        <span className="text-amber-400">💰</span>
                        <span className="text-white font-bold">{selectedItem.price}</span>
                      </div>
                      
                      {player && player.coins < selectedItem.price && (
                        <p className="text-red-400 text-sm mt-2">金幣不足！</p>
                      )}
                    </div>
                    
                    <div className="flex gap-3 mt-6">
                      <Button
                        variant="secondary"
                        onClick={() => setShowPurchaseModal(false)}
                        className="flex-1"
                      >
                        取消
                      </Button>
                      <Button
                        variant="primary"
                        onClick={handlePurchase}
                        disabled={!canPurchase(selectedItem)}
                        className="flex-1"
                      >
                        購買
                      </Button>
                    </div>
                  </>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default ShopPage;
