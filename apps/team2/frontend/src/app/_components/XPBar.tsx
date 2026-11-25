'use client';
import { motion } from 'motion/react';
import { useGame } from '../context/GameContext';
import { Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function XPBar() {
  const { character } = useGame();
  const router = useRouter();
  const progress = (character.xp / character.xpToNextLevel) * 100;

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      onClick={() => router.push('/shop')}
      className="cursor-pointer"
      title="Click to visit shop and boost your XP!"
    >
      <div className="bg-slate-800/80 backdrop-blur-sm border-2 border-purple-500/50 rounded-xl p-4 shadow-xl">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <span className="text-white font-semibold">Experience</span>
          </div>
          <span className="text-purple-300 text-sm">
            {character.xp} / {character.xpToNextLevel} XP
          </span>
        </div>

        <div className="relative h-8 bg-slate-900/50 rounded-full overflow-hidden border border-purple-500/30">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-purple-500 via-purple-400 to-blue-500 shadow-lg"
          >
            <motion.div
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
            />
          </motion.div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white font-bold text-sm drop-shadow-lg z-10">
              {progress.toFixed(1)}%
            </span>
          </div>
        </div>

        <div className="mt-2 text-center text-xs text-purple-300">
          {character.xpToNextLevel - character.xp} XP to Level {character.level + 1}
        </div>
      </div>
    </motion.div>
  );
}
