'use client';
import { motion } from 'motion/react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useGame } from '../../../context/GameContext';
import { Trophy, ArrowLeft, Lock, CheckCircle2, Star, Target, Zap } from 'lucide-react';

export default function GameAchievements() {
  const { gameId } = useParams<{ gameId: string }>();
  const { games } = useGame();

  const game = games.find((g) => g.id === gameId);

  if (!game) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold text-white mb-4">Game Not Found</h1>
        <Link href="/games">
          <button className="bg-purple-600 hover:bg-purple-500 text-white py-2 px-6 rounded-lg">
            Back to Games
          </button>
        </Link>
      </div>
    );
  }

  const generateAchievements = (gameCategory: string, total: number, earned: number) => {
    const icons = ['🎯', '⭐', '🎯', '⚡', '🔥', '🏆', '🎮', '🏅', '💎', '✨'];
    const templates: Record<string, { name: string; description: string; difficulty: string }[]> = {
      typing: [
        { name: 'Speed Demon', description: 'Type 100 WPM', difficulty: 'legendary' },
        { name: 'Accuracy Master', description: 'Achieve 100% accuracy', difficulty: 'epic' },
        { name: 'First Words', description: 'Complete your first typing test', difficulty: 'common' },
        { name: 'Marathon Typer', description: 'Type for 1 hour straight', difficulty: 'rare' },
        { name: 'Perfect Round', description: 'Complete a test with no errors', difficulty: 'rare' },
      ],
      action: [
        { name: 'Marksman', description: 'Hit 100 consecutive shots', difficulty: 'legendary' },
        { name: 'First Blood', description: 'Get your first elimination', difficulty: 'common' },
        { name: 'Ace', description: 'Complete a level without taking damage', difficulty: 'epic' },
        { name: 'Combo Master', description: 'Achieve a 50x combo', difficulty: 'rare' },
        { name: 'Survivor', description: 'Complete 10 levels', difficulty: 'rare' },
      ],
      racing: [
        { name: 'Speed King', description: 'Win 50 races', difficulty: 'legendary' },
        { name: 'First Victory', description: 'Win your first race', difficulty: 'common' },
        { name: 'Perfect Lap', description: 'Complete a lap without collisions', difficulty: 'rare' },
        { name: 'Drifter', description: 'Drift for 10,000 meters total', difficulty: 'epic' },
        { name: 'Collector', description: 'Unlock 5 different cars', difficulty: 'rare' },
      ],
      relaxing: [
        { name: 'Zen Master', description: 'Complete 100 meditation sessions', difficulty: 'legendary' },
        { name: 'First Steps', description: 'Complete your first session', difficulty: 'common' },
        { name: 'Peaceful Mind', description: 'Meditate for 1 hour total', difficulty: 'rare' },
        { name: 'Garden Keeper', description: 'Plant 50 virtual plants', difficulty: 'epic' },
        { name: 'Mindful', description: 'Complete 10 sessions', difficulty: 'rare' },
      ],
    };

    const categoryTemplates = templates[gameCategory] || templates.relaxing;
    return Array.from({ length: total }, (_, i) => {
      const template = categoryTemplates[i % categoryTemplates.length];
      return {
        id: `${gameId}-achievement-${i}`,
        name: template.name,
        description: template.description,
        icon: icons[i % icons.length],
        earned: i < earned,
        difficulty: template.difficulty,
        points: template.difficulty === 'legendary' ? 100 : template.difficulty === 'epic' ? 50 : template.difficulty === 'rare' ? 25 : 10,
      };
    });
  };

  const achievements = generateAchievements(game.category, game.achievements.total, game.achievements.earned);
  const earnedAchievements = achievements.filter((a) => a.earned);
  const lockedAchievements = achievements.filter((a) => !a.earned);
  const totalPoints = earnedAchievements.reduce((sum, a) => sum + a.points, 0);
  const maxPoints = achievements.reduce((sum, a) => sum + a.points, 0);

  const difficultyColors: Record<string, string> = {
    common: 'text-gray-400 bg-gray-600',
    rare: 'text-blue-400 bg-blue-600',
    epic: 'text-purple-400 bg-purple-600',
    legendary: 'text-yellow-400 bg-gradient-to-r from-yellow-500 to-orange-500',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <Link href="/games">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="mb-6 flex items-center space-x-2 text-purple-400 hover:text-purple-300"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Games</span>
          </motion.button>
        </Link>

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">{game.name} Achievements</h1>
          <p className="text-gray-400">Unlock all achievements to become a master!</p>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
      >
        <div className="bg-slate-800/80 backdrop-blur-sm border-2 border-yellow-500/50 rounded-xl p-4 text-center">
          <Trophy className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">{game.achievements.earned}/{game.achievements.total}</div>
          <div className="text-xs text-gray-400">Achievements</div>
        </div>
        <div className="bg-slate-800/80 backdrop-blur-sm border-2 border-purple-500/50 rounded-xl p-4 text-center">
          <Star className="w-8 h-8 text-purple-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">{totalPoints}/{maxPoints}</div>
          <div className="text-xs text-gray-400">Points</div>
        </div>
        <div className="bg-slate-800/80 backdrop-blur-sm border-2 border-green-500/50 rounded-xl p-4 text-center">
          <Target className="w-8 h-8 text-green-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">{Math.round((game.achievements.earned / game.achievements.total) * 100)}%</div>
          <div className="text-xs text-gray-400">Complete</div>
        </div>
        <div className="bg-slate-800/80 backdrop-blur-sm border-2 border-blue-500/50 rounded-xl p-4 text-center">
          <Zap className="w-8 h-8 text-blue-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">{lockedAchievements.length}</div>
          <div className="text-xs text-gray-400">Remaining</div>
        </div>
      </motion.div>

      {/* Unlocked */}
      {earnedAchievements.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center space-x-2">
            <CheckCircle2 className="w-6 h-6 text-green-400" />
            <span>Unlocked ({earnedAchievements.length})</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {earnedAchievements.map((achievement, index) => (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + index * 0.05 }}
                whileHover={{ scale: 1.03, y: -5 }}
                className="bg-slate-800/80 backdrop-blur-sm border-2 border-green-500/50 rounded-xl p-6 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-20 h-20 bg-green-500/10 rounded-full blur-2xl" />
                <div className="relative">
                  <div className="flex items-start justify-between mb-3">
                    <div className="text-5xl">{achievement.icon}</div>
                    <CheckCircle2 className="w-6 h-6 text-green-400" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-1">{achievement.name}</h3>
                  <p className="text-sm text-gray-400 mb-3">{achievement.description}</p>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase ${difficultyColors[achievement.difficulty]}`}>
                      {achievement.difficulty}
                    </span>
                    <span className="text-yellow-400 font-bold">+{achievement.points} pts</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Locked */}
      {lockedAchievements.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center space-x-2">
            <Lock className="w-6 h-6 text-gray-400" />
            <span>Locked ({lockedAchievements.length})</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lockedAchievements.map((achievement, index) => (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + index * 0.05 }}
                whileHover={{ scale: 1.03, y: -5 }}
                className="bg-slate-800/80 backdrop-blur-sm border-2 border-slate-700 rounded-xl p-6 opacity-75"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="text-5xl grayscale">{achievement.icon}</div>
                  <Lock className="w-6 h-6 text-gray-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-1">{achievement.name}</h3>
                <p className="text-sm text-gray-400 mb-3">{achievement.description}</p>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase ${difficultyColors[achievement.difficulty]}`}>
                    {achievement.difficulty}
                  </span>
                  <span className="text-gray-400 font-bold">{achievement.points} pts</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
