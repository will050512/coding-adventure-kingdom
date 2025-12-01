import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { 
  Home, 
  CreateCharacter, 
  WorldMap, 
  Settings, 
  LevelPage,
  CharacterPage,
  ShopPage,
  AchievementsPage,
  MapEditorPage 
} from '@/pages'
import { usePlayerStore, useGameStore } from '@/stores'
import { ToastProvider } from '@/components/ui/Toast'
import { audioManager } from '@/services/audioManager'

function App() {
  const { loadPlayer, player, isLoading: playerLoading } = usePlayerStore()
  const { loadProgress } = useGameStore()

  // 初始化
  useEffect(() => {
    loadPlayer()
    loadProgress()
    
    // 初始化音效系統（需要用戶互動後才能播放）
    const handleFirstInteraction = () => {
      audioManager.init()
      document.removeEventListener('click', handleFirstInteraction)
    }
    document.addEventListener('click', handleFirstInteraction)

    return () => {
      document.removeEventListener('click', handleFirstInteraction)
    }
  }, [loadPlayer, loadProgress])

  // 載入中
  if (playerLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🏰</div>
          <p className="text-white text-lg">載入中...</p>
        </div>
      </div>
    )
  }

  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create" element={
          player ? <Navigate to="/map" replace /> : <CreateCharacter />
        } />
        <Route path="/map" element={
          player ? <WorldMap /> : <Navigate to="/" replace />
        } />
        <Route path="/settings" element={<Settings />} />
        <Route path="/character" element={
          player ? <CharacterPage /> : <Navigate to="/" replace />
        } />
        <Route path="/shop" element={
          player ? <ShopPage /> : <Navigate to="/" replace />
        } />
        <Route path="/achievements" element={
          player ? <AchievementsPage /> : <Navigate to="/" replace />
        } />
        <Route path="/level/:region/:levelId" element={
          player ? <LevelPage /> : <Navigate to="/" replace />
        } />
        <Route path="/level/:levelId" element={
          player ? <LevelPage /> : <Navigate to="/" replace />
        } />
        {/* 開發者工具 - 地圖編輯器 */}
        <Route path="/map-editor" element={<MapEditorPage />} />
        {/* 404 重導向 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  )
}

export default App
