'use client';
import { motion } from 'motion/react';
import { useGame } from '../context/GameContext';

interface CharacterDisplayProps {
  showDetails?: boolean;
}

export default function CharacterDisplay({ showDetails = true }: CharacterDisplayProps) {
  const { character, currentAvatar, isLoaded } = useGame();

  if (!isLoaded) {
    return (
      <div className="relative animate-pulse">
        <div className="bg-gradient-to-br from-purple-600/10 to-blue-600/10 border-4 border-purple-500/20 rounded-2xl p-8">
          <div className="flex flex-col items-center">
            <div className="w-40 h-40 md:w-56 md:h-56 bg-slate-700/50 rounded-xl" />
            {showDetails && (
              <div className="mt-6 flex flex-col items-center gap-3">
                <div className="h-6 w-32 bg-slate-700/50 rounded-lg" />
                <div className="h-4 w-20 bg-slate-700/50 rounded-lg" />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div whileHover={{ scale: 1.05 }} className="relative">
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="relative bg-gradient-to-br from-purple-600/20 to-blue-600/20 backdrop-blur-sm border-4 border-purple-500/50 rounded-2xl p-8 shadow-2xl"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-2xl blur-xl" />

        <div className="relative flex flex-col items-center">
          {/* GIF avatar */}
          <img
            src={currentAvatar.image}
            alt={currentAvatar.name}
            className="w-40 h-40 md:w-56 md:h-56 object-contain"
            style={{ imageRendering: 'pixelated' }}
          />

          {showDetails && (
            <div className="mt-6 text-center">
              <div className="text-3xl font-bold text-white mb-2">{character.name}</div>
              <div className="text-xl text-purple-300">Level {character.level}</div>
              <div className="mt-2 text-sm text-gray-400">{currentAvatar.name}</div>
            </div>
          )}
        </div>

        {/* Level badge */}
        <motion.div
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute -top-4 -right-4 bg-gradient-to-br from-yellow-400 to-orange-500 text-black font-bold rounded-full w-16 h-16 flex items-center justify-center text-xl shadow-lg border-4 border-yellow-300"
        >
          {character.level}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
