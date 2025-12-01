import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button, Card } from '@/components/ui';
import { usePlayerStore } from '@/stores';
import type { AvatarConfig } from '@/types';

const SKIN_TONES = ['#FFDBB4', '#EDB98A', '#D08B5B', '#AE5D29', '#614335', '#3B2219'];
const HAIR_COLORS = ['#090806', '#2C222B', '#71635A', '#B7A69E', '#D6C4C2', '#CABFB1', '#A55728', '#B55239'];

export const CreateCharacter: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { createNewPlayer, isLoading } = usePlayerStore();

  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<AvatarConfig>({
    gender: 'male',
    skinTone: 1,
    hairStyle: 1,
    hairColor: 1,
  });
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    // 驗證名稱
    if (!name.trim()) {
      setError(t('character.create.error.nameRequired'));
      return;
    }
    if (name.length > 20) {
      setError(t('character.create.error.nameTooLong'));
      return;
    }

    try {
      await createNewPlayer(name.trim(), avatar);
      navigate('/map');
    } catch (err) {
      setError('創建角色失敗，請重試');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl"
      >
        <Card className="p-8">
          <h1 className="text-3xl font-bold text-center mb-8">
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              {t('character.create.title')}
            </span>
          </h1>

          <div className="grid md:grid-cols-2 gap-8">
            {/* 角色預覽 */}
            <div className="flex flex-col items-center justify-center">
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="relative"
              >
                {/* 簡化的角色預覽 */}
                <div
                  className="w-32 h-32 rounded-full flex items-center justify-center text-6xl"
                  style={{ backgroundColor: SKIN_TONES[avatar.skinTone - 1] }}
                >
                  {avatar.gender === 'male' ? '🧙‍♂️' : '🧙‍♀️'}
                </div>
                <div
                  className="absolute -top-4 left-1/2 -translate-x-1/2 w-16 h-8 rounded-t-full"
                  style={{ backgroundColor: HAIR_COLORS[avatar.hairColor - 1] }}
                />
              </motion.div>
              {name && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-4 text-xl font-semibold text-white"
                >
                  {name}
                </motion.p>
              )}
            </div>

            {/* 自訂選項 */}
            <div className="space-y-6">
              {/* 名稱輸入 */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  {t('character.create.nickname')}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                  }}
                  placeholder={t('character.create.nicknamePlaceholder')}
                  maxLength={20}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl 
                           text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500
                           transition-colors"
                />
                {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
              </div>

              {/* 性別選擇 */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  {t('character.create.gender')}
                </label>
                <div className="flex gap-3">
                  {(['male', 'female'] as const).map((gender) => (
                    <button
                      key={gender}
                      onClick={() => setAvatar({ ...avatar, gender })}
                      className={`
                        flex-1 py-3 px-4 rounded-xl border transition-all
                        ${avatar.gender === gender
                          ? 'bg-indigo-500/30 border-indigo-500 text-white'
                          : 'bg-white/5 border-white/20 text-slate-400 hover:bg-white/10'
                        }
                      `}
                    >
                      {gender === 'male' ? '👨 ' : '👩 '}
                      {t(`character.create.${gender}`)}
                    </button>
                  ))}
                </div>
              </div>

              {/* 膚色選擇 */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  {t('character.create.skinTone')}
                </label>
                <div className="flex gap-2">
                  {SKIN_TONES.map((color, index) => (
                    <button
                      key={color}
                      onClick={() => setAvatar({ ...avatar, skinTone: index + 1 })}
                      className={`
                        w-10 h-10 rounded-full border-2 transition-all
                        ${avatar.skinTone === index + 1
                          ? 'border-indigo-500 scale-110'
                          : 'border-transparent hover:scale-105'
                        }
                      `}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {/* 髮色選擇 */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  {t('character.create.hairColor')}
                </label>
                <div className="flex gap-2 flex-wrap">
                  {HAIR_COLORS.map((color, index) => (
                    <button
                      key={color}
                      onClick={() => setAvatar({ ...avatar, hairColor: index + 1 })}
                      className={`
                        w-10 h-10 rounded-full border-2 transition-all
                        ${avatar.hairColor === index + 1
                          ? 'border-indigo-500 scale-110'
                          : 'border-transparent hover:scale-105'
                        }
                      `}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 確認按鈕 */}
          <div className="mt-8 flex justify-center">
            <Button
              variant="primary"
              size="lg"
              onClick={handleSubmit}
              isLoading={isLoading}
              disabled={!name.trim()}
            >
              {t('character.create.confirm')} ✨
            </Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

export default CreateCharacter;
