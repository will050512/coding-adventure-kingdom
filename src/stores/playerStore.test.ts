import { describe, it, expect, beforeEach } from 'vitest'
import { usePlayerStore, getXPForNextLevel, getCurrentLevelProgress } from '@/stores/playerStore'

describe('Player Store', () => {
  beforeEach(() => {
    // 重置 store
    usePlayerStore.setState({ player: null, isLoading: false })
  })

  describe('XP Calculations', () => {
    it('should return correct XP for level 2', () => {
      expect(getXPForNextLevel(1)).toBe(100)
    })

    it('should return correct XP for level 5', () => {
      expect(getXPForNextLevel(4)).toBe(800)
    })

    it('should return 5000 for levels above 10', () => {
      expect(getXPForNextLevel(15)).toBe(5000)
    })
  })

  describe('Level Progress', () => {
    it('should calculate current level progress correctly', () => {
      const progress = getCurrentLevelProgress(150, 2)
      expect(progress.current).toBe(50) // 150 - 100 = 50
      expect(progress.required).toBe(250) // XP needed for level 3
    })

    it('should handle level 1 with no XP', () => {
      const progress = getCurrentLevelProgress(0, 1)
      expect(progress.current).toBe(0)
      expect(progress.required).toBe(100)
    })
  })

  describe('Store State', () => {
    it('should have null player initially', () => {
      const state = usePlayerStore.getState()
      expect(state.player).toBeNull()
    })

    it('should not be loading initially after reset', () => {
      const state = usePlayerStore.getState()
      expect(state.isLoading).toBe(false)
    })
  })
})
