'use client';
import { motion } from 'motion/react';
import { Achievement } from '../types';

interface AchievementBadgeProps {
  achievement: Achievement;
  index: number;
}

export default function AchievementBadge({ achievement, index }: AchievementBadgeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.1, rotate: 5 }}
      title={`${achievement.name} — ${achievement.description}${achievement.earned && achievement.earnedDate ? ` (Earned: ${achievement.earnedDate})` : !achievement.earned ? ' (Not yet earned)' : ''}`}
      className={`relative w-20 h-20 rounded-xl flex items-center justify-center text-4xl transition-all cursor-default ${
        achievement.earned
          ? 'bg-gradient-to-br from-yellow-400/20 to-orange-500/20 border-2 border-yellow-500/50 shadow-lg'
          : 'bg-slate-800/50 border-2 border-slate-700 grayscale opacity-50'
      }`}
    >
      {achievement.earned && (
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 bg-yellow-400/10 rounded-xl blur-md"
        />
      )}
      <span className="relative z-10">{achievement.icon}</span>
      {achievement.earned && (
        <div className="absolute -top-1 -right-1 bg-green-500 rounded-full w-5 h-5 flex items-center justify-center">
          <span className="text-xs text-white">✓</span>
        </div>
      )}
    </motion.div>
  );
}
