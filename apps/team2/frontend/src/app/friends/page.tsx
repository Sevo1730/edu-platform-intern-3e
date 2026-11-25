'use client';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Search, Users, Trophy, Gamepad2 } from 'lucide-react';

export default function Friends() {
  const { friends, games, isLoaded } = useGame();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFriends = friends.filter((friend) =>
    friend.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const getGameName = (gameId: string) =>
    games.find((g) => g.id === gameId)?.name || gameId;

  const totalFriends = friends.length;
  const totalWins = friends.reduce((sum, friend) => sum + friend.wins, 0);
  const totalLosses = friends.reduce((sum, friend) => sum + friend.losses, 0);
  const totalMatches = totalWins + totalLosses;

  if (!isLoaded) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 animate-pulse">
        <div className="text-center mb-8">
          <div className="h-10 w-36 bg-slate-700 rounded-xl mx-auto mb-2" />
          <div className="h-4 w-56 bg-slate-700 rounded mx-auto" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="bg-slate-800/80 border-2 border-slate-700 rounded-xl p-4 text-center"
            >
              <div className="w-6 h-6 bg-slate-700 rounded mx-auto mb-2" />
              <div className="h-6 w-12 bg-slate-700 rounded mx-auto mb-1" />
              <div className="h-3 w-20 bg-slate-700 rounded mx-auto" />
            </div>
          ))}
        </div>
        <div className="h-14 w-full bg-slate-700 rounded-xl mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-slate-800/80 border-2 border-slate-700 rounded-xl p-6"
            >
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-14 h-14 bg-slate-700 rounded-xl" />
                <div className="space-y-2">
                  <div className="h-4 w-28 bg-slate-700 rounded" />
                  <div className="h-3 w-16 bg-slate-700 rounded" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="h-16 bg-slate-700 rounded-lg" />
                <div className="h-16 bg-slate-700 rounded-lg" />
              </div>
              <div className="h-2 bg-slate-700 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="flex items-center justify-center space-x-3 mb-2">
          <Users className="w-10 h-10 text-blue-400" />
          <h1 className="text-4xl font-bold text-white">Friends</h1>
        </div>
        <p className="text-gray-400">
          Connect and compete with your gaming friends
        </p>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
      >
        <div className="bg-slate-800/80 backdrop-blur-sm border-2 border-blue-500/50 rounded-xl p-4 text-center">
          <Users className="w-6 h-6 text-blue-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">{totalFriends}</div>
          <div className="text-xs text-gray-400">Total Friends</div>
        </div>
        <div className="bg-slate-800/80 backdrop-blur-sm border-2 border-purple-500/50 rounded-xl p-4 text-center">
          <Gamepad2 className="w-6 h-6 text-purple-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">{totalMatches}</div>
          <div className="text-xs text-gray-400">Total Matches</div>
        </div>
        <div className="bg-slate-800/80 backdrop-blur-sm border-2 border-yellow-500/50 rounded-xl p-4 text-center">
          <Trophy className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">{totalLosses}</div>
          <div className="text-xs text-gray-400">Total Wins</div>
        </div>
        <div className="bg-slate-800/80 backdrop-blur-sm border-2 border-rose-500/50 rounded-xl p-4 text-center">
          <Trophy className="w-6 h-6 text-rose-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">{totalWins}</div>
          <div className="text-xs text-gray-400">Total Losses</div>
        </div>
      </motion.div>

      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-6"
      >
        <div className="relative max-w-2xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search friends by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-800/80 backdrop-blur-sm border-2 border-purple-500/50 rounded-xl pl-12 pr-4 py-4 text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>
      </motion.div>

      {/* Friends Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFriends.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="col-span-full text-center py-12"
          >
            <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <div className="text-xl text-gray-400">
              {searchQuery
                ? 'No friends found matching your search'
                : 'No friends yet'}
            </div>
          </motion.div>
        ) : (
          filteredFriends.map((friend, index) => {
            const totalGamesPlayed = friend.gamesPlayedTogether.reduce(
              (sum, g) => sum + g.count,
              0,
            );
            const totalMatchesAgainstFriend = friend.wins + friend.losses;
            const winRate =
              totalMatchesAgainstFriend > 0
                ? Math.round(
                    (friend.wins / totalMatchesAgainstFriend) * 100,
                  )
                : 0;
            const winLossRatio =
              friend.losses > 0
                ? (friend.wins / friend.losses).toFixed(2)
                : friend.wins > 0
                  ? 'Perfect'
                  : '0.00';
            const topGame = [...friend.gamesPlayedTogether].sort(
              (a, b) => b.count - a.count,
            )[0];

            return (
              <motion.div
                key={friend.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.05 }}
                whileHover={{ scale: 1.03, y: -5 }}
                className="bg-slate-800/80 backdrop-blur-sm border-2 border-slate-700 hover:border-purple-500/50 rounded-xl p-6 transition-all"
              >
                {/* Avatar display */}
                <div className="flex flex-col items-center mb-4">
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: index * 0.3 }}
                    className="relative bg-gradient-to-br from-purple-600/20 to-blue-600/20 backdrop-blur-sm border-4 border-purple-500/50 rounded-2xl p-4 shadow-xl mb-3"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-2xl blur-lg" />
                    {friend.avatarImage ? (
                      <img
                        src={friend.avatarImage}
                        alt={friend.name}
                        className="relative w-20 h-20 object-contain"
                        style={{ imageRendering: 'pixelated' }}
                      />
                    ) : (
                      <div className="relative text-6xl w-20 h-20 flex items-center justify-center">{friend.avatar}</div>
                    )}
                  </motion.div>
                  <h3 className="text-xl font-bold text-white">{friend.name}</h3>
                  <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                    <span className="rounded-full border border-white/10 bg-slate-900/60 px-2.5 py-1 text-xs font-medium text-slate-300">
                      {friend.department ||
                        (friend.role === 'BOSS' ? 'Boss' : 'Employee')}
                    </span>
                    {friend.role === 'BOSS' && (
                      <span className="rounded-full border border-purple-400/30 bg-purple-500/10 px-2.5 py-1 text-xs font-semibold text-purple-200">
                        Boss
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-green-400">
                      {friend.wins}
                    </div>
                    <div className="text-xs text-gray-400">Wins</div>
                  </div>
                  <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-red-400">
                      {friend.losses}
                    </div>
                    <div className="text-xs text-gray-400">Losses</div>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">Win Rate</span>
                    <span className="text-sm font-semibold text-purple-400">
                      {winRate}%
                    </span>
                  </div>
                  <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${winRate}%` }}
                      transition={{ duration: 1, delay: 0.5 + index * 0.05 }}
                      className="h-full bg-gradient-to-r from-green-500 to-blue-500 rounded-full"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                    <div className="text-lg font-bold text-blue-300">
                      {totalMatchesAgainstFriend}
                    </div>
                    <div className="text-xs text-gray-400">Matches</div>
                  </div>
                  <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                    <div className="text-lg font-bold text-yellow-300">
                      {winLossRatio}
                    </div>
                    <div className="text-xs text-gray-400">W/L Ratio</div>
                  </div>
                  <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                    <div className="text-sm font-bold text-cyan-300 truncate">
                      {topGame ? getGameName(topGame.gameId) : 'N/A'}
                    </div>
                    <div className="text-xs text-gray-400">Top Game</div>
                  </div>
                </div>

                <div className="border-t border-slate-700 pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <Gamepad2 className="w-4 h-4 text-purple-400" />
                      <span className="text-sm font-semibold text-white">
                        Games Together
                      </span>
                    </div>
                    <span className="text-sm font-bold text-purple-400">
                      {totalGamesPlayed}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {[...friend.gamesPlayedTogether]
                      .sort((a, b) => b.count - a.count)
                      .slice(0, 3)
                      .map((gamePlay) => (
                        <div
                          key={`${friend.id}-${gamePlay.gameId}`}
                          className="flex items-center justify-between bg-slate-900/50 rounded-lg p-2"
                        >
                          <span className="text-sm text-gray-300">
                            {getGameName(gamePlay.gameId)}
                          </span>
                          <span className="text-sm font-semibold text-blue-400">
                            {gamePlay.count}x
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
