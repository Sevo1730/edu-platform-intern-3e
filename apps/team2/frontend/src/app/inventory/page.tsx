'use client';
import { motion } from 'motion/react';
import { useGame } from '../context/GameContext';
import { Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function Inventory() {
  const { character, avatars, switchAvatar, isLoaded } = useGame();

  if (!isLoaded) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 animate-pulse">
        <div className="text-center mb-8">
          <div className="h-10 w-56 bg-slate-700 rounded-xl mx-auto mb-2" />
          <div className="h-4 w-48 bg-slate-700 rounded mx-auto" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-slate-800/80 border-2 border-slate-700 rounded-xl p-6">
              <div className="w-24 h-24 bg-slate-700 rounded-xl mx-auto mb-4" />
              <div className="h-4 w-24 bg-slate-700 rounded mx-auto mb-3" />
              <div className="h-10 w-full bg-slate-700 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  const router = useRouter();

  // Only real avatars with GIF images
  const ownedAvatars = avatars.filter((a) => a.owned && a.image !== '');

  const handleSwitch = (avatarId: string) => switchAvatar(avatarId);

  const rarityColors = {
    common:    { border: 'border-gray-500/50',   glow: 'from-gray-500/20 to-gray-600/20',     badge: 'bg-gray-600' },
    rare:      { border: 'border-blue-500/50',    glow: 'from-blue-500/20 to-blue-600/20',     badge: 'bg-blue-600' },
    epic:      { border: 'border-purple-500/50',  glow: 'from-purple-500/20 to-purple-600/20', badge: 'bg-purple-600' },
    legendary: { border: 'border-yellow-500/50',  glow: 'from-yellow-500/20 to-orange-600/20', badge: 'bg-gradient-to-r from-yellow-500 to-orange-500' },
  };

  const isCurrentAvatar = (avatarId: string) => character.currentAvatarId === avatarId;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Avatar Collection</h1>
        <p className="text-gray-400">View and switch between your avatars</p>
      </motion.div>

      {ownedAvatars.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {ownedAvatars.map((avatar, index) => {
            const isActive = isCurrentAvatar(avatar.id);
            const colors = rarityColors[avatar.rarity];
            return (
              <motion.div
                key={avatar.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.05, rotate: 2 }}
                onClick={() => !isActive && handleSwitch(avatar.id)}
                className={`relative bg-slate-800/80 backdrop-blur-sm border-2 rounded-xl p-6 cursor-pointer transition-all ${
                  isActive ? 'border-green-500 shadow-lg shadow-green-500/30' : colors.border
                }`}
              >
                {/* Rarity badge */}
                <div className={`absolute -top-3 left-1/2 -translate-x-1/2 ${colors.badge} text-white text-xs font-bold px-4 py-1 rounded-full uppercase shadow-lg`}>
                  {avatar.rarity}
                </div>

                {isActive && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-3 -right-3 bg-green-500 rounded-full px-3 py-1 text-xs font-bold text-white shadow-lg">
                    Active ✓
                  </motion.div>
                )}

                <div className="text-center mt-4">
                  {/* GIF avatar */}
                  <div className={`relative inline-block mb-4 p-2 rounded-xl bg-gradient-to-br ${colors.glow}`}>
                    <motion.img
                      src={avatar.image}
                      alt={avatar.name}
                      animate={isActive ? { scale: [1, 1.05, 1] } : {}}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-24 h-24 object-contain mx-auto"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  </div>

                  <h3 className="text-lg font-bold text-white mb-3">{avatar.name}</h3>

                  {!isActive ? (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-lg font-semibold flex items-center justify-center space-x-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Select</span>
                    </motion.button>
                  ) : (
                    <div className="w-full bg-green-600 text-white py-2 rounded-lg font-semibold text-center">
                      Active
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
          <div className="text-6xl mb-4">📦</div>
          <div className="text-xl text-gray-400 mb-2">No avatars in your collection</div>
          <div className="text-sm text-gray-500 mb-4">Visit the shop to purchase avatars!</div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push('/shop')}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white py-2 px-6 rounded-lg font-semibold"
          >
            Visit Shop
          </motion.button>
        </motion.div>
      )}

      {/* Collection Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-12 bg-slate-800/80 backdrop-blur-sm border-2 border-purple-500/50 rounded-xl p-6"
      >
        <h3 className="text-xl font-bold text-white mb-4 text-center">Your Collection</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-3xl font-bold text-white">{ownedAvatars.length}</div>
            <div className="text-sm text-gray-400">Owned Avatars</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-gray-400">{ownedAvatars.filter((a) => a.rarity === 'common').length}</div>
            <div className="text-sm text-gray-400">Common</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-blue-400">{ownedAvatars.filter((a) => a.rarity === 'rare').length}</div>
            <div className="text-sm text-gray-400">Rare</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-purple-400">{ownedAvatars.filter((a) => a.rarity === 'epic').length}</div>
            <div className="text-sm text-gray-400">Epic</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
