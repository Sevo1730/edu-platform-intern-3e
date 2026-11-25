'use client';
import { useState } from 'react';
import { motion } from 'motion/react';
import { useGame } from '../context/GameContext';
import CharacterDisplay from '../_components/CharacterDisplay';
import { useRouter } from 'next/navigation';
import {
  Target,
  CheckCircle2,
  Circle,
  ArrowRight,
  Zap,
  Gamepad2,
  Loader2,
} from 'lucide-react';

export default function Home() {
  const { character, dailyTasks, completeTask, games, isLoaded } = useGame();
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [claimingId, setClaimingId] = useState<string | null>(null);

  if (!isLoaded) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 animate-pulse">
        <div className="h-20 bg-slate-800/80 border-2 border-slate-700 rounded-xl mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-slate-800/80 border-4 border-slate-700 rounded-2xl p-8">
              <div className="w-40 h-40 bg-slate-700 rounded-xl mx-auto mb-6" />
              <div className="h-5 w-32 bg-slate-700 rounded mx-auto mb-2" />
              <div className="h-4 w-20 bg-slate-700 rounded mx-auto" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="h-24 bg-slate-800/80 border-2 border-slate-700 rounded-xl" />
              <div className="h-24 bg-slate-800/80 border-2 border-slate-700 rounded-xl" />
            </div>
          </div>
          <div className="lg:col-span-2 bg-slate-800/80 border-2 border-slate-700 rounded-xl p-6 space-y-4">
            <div className="h-6 w-40 bg-slate-700 rounded mb-4" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="bg-slate-900/50 border-2 border-slate-700 rounded-xl p-4"
              >
                <div className="flex space-x-4">
                  <div className="w-12 h-12 bg-slate-700 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-32 bg-slate-700 rounded" />
                    <div className="h-3 w-48 bg-slate-700 rounded" />
                    <div className="h-2 bg-slate-700 rounded-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="h-20 bg-slate-800/80 border-2 border-slate-700 rounded-xl mb-8" />
        <div className="bg-slate-800/80 border-2 border-slate-700 rounded-xl p-6 space-y-3">
          <div className="h-5 w-36 bg-slate-700 rounded mb-4" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-14 bg-slate-900/50 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  const completedTasksCount = dailyTasks.filter((t) => t.completed).length;
  const totalTasksCount = dailyTasks.length;
  const completionPercentage = (completedTasksCount / totalTasksCount) * 100;
  const mostPlayedGame = [...games].sort(
    (a, b) => b.hoursPlayed - a.hoursPlayed,
  )[0];

  const warnings = [];
  if (character.level >= 20) {
    warnings.push({
      message: `Level ${character.level} — You're doing great!`,
      icon: '⭐',
    });
  }
  if (mostPlayedGame.hoursPlayed >= 30) {
    warnings.push({
      message: `${mostPlayedGame.hoursPlayed}h on ${mostPlayedGame.name} — Take a break!`,
      icon: '⏰ ',
    });
  }

  const handleCompleteTask = async (taskId: string) => {
    if (claimingId) return;
    const task = dailyTasks.find((t) => t.id === taskId);
    if (!task || task.completed) return;
    setClaimingId(taskId);
    try {
      await completeTask(taskId);
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Most Played Game & Warnings */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="bg-gradient-to-r from-purple-900/40 to-blue-900/40 backdrop-blur-md border-2 border-purple-500/50 rounded-xl p-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center space-x-4">
              <Gamepad2 className="w-8 h-8 text-purple-400" />
              <div>
                <div className="text-sm text-gray-400">Most Played</div>
                <div className="text-xl font-bold text-white">
                  {mostPlayedGame.name}
                </div>
                <div className="text-sm text-purple-300">
                  {mostPlayedGame.hoursPlayed} hours played
                </div>
              </div>
            </div>

            {character.role === 'BOSS' && character.communityInviteCode && (
              <div className="rounded-xl border border-white/10 bg-slate-950/40 px-4 py-3">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-400">
                  Invite Code
                </div>
                <div className="mt-1 text-lg font-bold tracking-[0.24em] text-white">
                  {character.communityInviteCode}
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Character Display */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1"
        >
          <CharacterDisplay showDetails={true} />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6 grid grid-cols-2 gap-4"
          >
            <div
              onClick={() => router.push('/shop')}
              className="bg-slate-800/80 backdrop-blur-sm border-2 border-yellow-500/50 rounded-xl p-4 text-center cursor-pointer hover:border-yellow-500 transition-all group"
            >
              <motion.div whileHover={{ scale: 1.1 }} className="text-3xl mb-2">
                💰
              </motion.div>
              <div className="text-2xl font-bold text-yellow-400">
                {character.coins}
              </div>
              <div className="text-xs text-gray-400 group-hover:text-white transition-colors">
                Coins
              </div>
            </div>
            <div
              onClick={() => router.push('/shop')}
              className="bg-slate-800/80 backdrop-blur-sm border-2 border-purple-500/50 rounded-xl p-4 text-center cursor-pointer hover:border-purple-500 transition-all group"
            >
              <motion.div
                whileHover={{ scale: 1.1, rotate: 180 }}
                className="text-3xl mb-2"
              >
                ⭐
              </motion.div>
              <div className="text-2xl font-bold text-purple-400">
                {character.xp}
              </div>
              <div className="text-xs text-gray-400 group-hover:text-white transition-colors">
                XP
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Daily Tasks */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2"
        >
          <div className="bg-slate-800/80 backdrop-blur-sm border-2 border-purple-500/50 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <Target className="w-8 h-8 text-purple-400" />
                <div>
                  <h2 className="text-2xl font-bold text-white">Daily Tasks</h2>
                  <p className="text-sm text-gray-400">
                    Complete tasks to earn XP and coins
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">
                  {completedTasksCount}/{totalTasksCount}
                </div>
                <div className="text-xs text-gray-400">Completed</div>
              </div>
            </div>

            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Overall Progress</span>
                <span className="text-sm font-semibold text-purple-400">
                  {Math.round(completionPercentage)}%
                </span>
              </div>
              <div className="h-3 bg-slate-900 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${completionPercentage}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-purple-600 to-blue-600 rounded-full"
                />
              </div>
            </div>

            {/* Game Filter Buttons */}
            <div className="flex flex-wrap gap-2 mb-4">
              {[
                { id: 'all', label: 'All', icon: '🎮' },
                { id: 'typeracer', label: 'TypeRacer', icon: '⌨️' },
                { id: 'space-shooter', label: 'Space Shooter', icon: '🚀' },
                { id: 'turbo-racing', label: 'Running Man', icon: '🏎️' },
                { id: 'zen-puzzle', label: 'Pixelaxing', icon: '🧘' },
              ].map((filter) => (
                <motion.button
                  key={filter.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    activeFilter === filter.id
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-700 text-gray-300 hover:bg-slate-600 hover:text-white'
                  }`}
                >
                  <span>{filter.icon}</span>
                  <span>{filter.label}</span>
                </motion.button>
              ))}
            </div>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
              {dailyTasks.filter(
                (task) =>
                  activeFilter === 'all' || task.gameId === activeFilter,
              ).length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-3xl mb-2">📋</div>
                  <p className="text-sm">No tasks for this game</p>
                </div>
              )}
              {dailyTasks
                .filter(
                  (task) =>
                    activeFilter === 'all' || task.gameId === activeFilter,
                )
                .map((task, index) => {
                  const game = games.find((g) => g.id === task.gameId);
                  const progress = task.progress || 0;
                  const maxProgress = task.maxProgress || 1;
                  const taskProgress = (progress / maxProgress) * 100;

                  const difficultyStyle =
                    {
                      EASY: 'bg-green-500/20 text-green-400 border border-green-500/30',
                      MEDIUM:
                        'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
                      HARD: 'bg-red-500/20 text-red-400 border border-red-500/30',
                    }[task.difficulty] ?? '';

                  const hoursLeft = task.expiresAt
                    ? Math.max(
                        0,
                        Math.round(
                          (new Date(task.expiresAt).getTime() - Date.now()) /
                            (1000 * 60 * 60),
                        ),
                      )
                    : null;

                  return (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      className={`bg-slate-900/50 border-2 rounded-xl p-4 transition-all ${
                        task.completed
                          ? 'border-green-500/50 opacity-75'
                          : 'border-slate-700 hover:border-purple-500/50'
                      }`}
                    >
                      <div className="flex items-start space-x-4">
                        <div className="text-4xl">{task.icon}</div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <div className="flex items-center space-x-2 mb-1">
                                <h3 className="text-lg font-semibold text-white">
                                  {task.title}
                                </h3>
                                <span
                                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${difficultyStyle}`}
                                >
                                  {task.difficulty}
                                </span>
                              </div>
                              <p className="text-sm text-gray-400 mb-1">
                                {task.description}
                              </p>
                              <div className="flex items-center space-x-3">
                                <p className="text-xs text-purple-300">
                                  {game?.name}
                                </p>
                                {hoursLeft !== null && !task.completed && (
                                  <p
                                    className={`text-xs ${hoursLeft <= 6 ? 'text-red-400' : 'text-gray-500'}`}
                                  >
                                    ⏱ {hoursLeft}h left
                                  </p>
                                )}
                              </div>
                            </div>
                            {task.completed ? (
                              <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0" />
                            ) : (
                              <Circle className="w-6 h-6 text-gray-600 flex-shrink-0" />
                            )}
                          </div>

                          {!task.completed && task.maxProgress && (
                            <div className="mb-3">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs text-gray-400">
                                  Progress
                                </span>
                                <span className="text-xs font-semibold text-purple-400">
                                  {progress}/{maxProgress}
                                </span>
                              </div>
                              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${taskProgress}%` }}
                                  className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
                                />
                              </div>
                            </div>
                          )}

                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center space-x-1">
                                <Zap className="w-4 h-4 text-purple-400" />
                                <span className="text-sm font-semibold text-purple-400">
                                  +{task.xpReward} XP
                                </span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <span className="text-sm">💰</span>
                                <span className="text-sm font-semibold text-yellow-400">
                                  +{task.coinReward}
                                </span>
                              </div>
                            </div>
                            {!task.completed && taskProgress >= 100 && (
                              <motion.button
                                whileHover={{ scale: claimingId ? 1 : 1.05 }}
                                whileTap={{ scale: claimingId ? 1 : 0.95 }}
                                onClick={() => handleCompleteTask(task.id)}
                                disabled={!!claimingId}
                                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white py-2 px-4 rounded-lg text-sm font-semibold flex items-center space-x-2 disabled:opacity-70"
                              >
                                {claimingId === task.id ? (
                                  <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Claiming...</span>
                                  </>
                                ) : (
                                  <>
                                    <span>Claim</span>
                                    <ArrowRight className="w-4 h-4" />
                                  </>
                                )}
                              </motion.button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
