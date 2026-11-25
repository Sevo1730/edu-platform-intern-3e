'use client';
import { useState } from 'react';
import { motion } from 'motion/react';
import { useGame } from '../context/GameContext';
import { Avatar } from '../types';
import { ShoppingCart, Check, Lock, Sparkles, Loader2 } from 'lucide-react';

const characterAnimations: Record<string, { label: string; src: string }[]> = {
  '1': [
    { label: 'Chill', src: '/monkey/monkeyChill.gif' },
    { label: 'Punch', src: '/monkey/monkeyPunch.gif' },
    { label: 'Run', src: '/monkey/monkeyRun.gif' },
    { label: 'Side Run', src: '/monkey/monkeyRunside.gif' },
    { label: 'Throw', src: '/monkey/monkeyThrow.gif' },
  ],
  '2': [
    { label: 'Chill', src: '/caveman/cavemanChill.gif' },
    { label: 'Punch', src: '/caveman/cavemanPunch.gif' },
    { label: 'Run', src: '/caveman/cavemanRun.gif' },
    { label: 'Side Run', src: '/caveman/cavemanSideRun.gif' },
    { label: 'Throw', src: '/caveman/cavemanThrow.gif' },
  ],
  '3': [
    { label: 'Chill', src: '/knight/knightChill.gif' },
    { label: 'Punch', src: '/knight/knightPunch.gif' },
    { label: 'Run', src: '/knight/knightRun.gif' },
    { label: 'Side Run', src: '/knight/knightSideRun.gif' },
    { label: 'Throw', src: '/knight/knightThrow.gif' },
  ],
  '4': [
    { label: 'Chill', src: '/worker/officeChill.gif' },
    { label: 'Punch', src: '/worker/officePunch.gif' },
    { label: 'Run', src: '/worker/officeRun.gif' },
    { label: 'Side Run', src: '/worker/officeRunSide.gif' },
    { label: 'Throw', src: '/worker/officeThrow.gif' },
  ],
  '5': [
    { label: 'Chill', src: '/cyberman/cyberChill.gif' },
    { label: 'Punch', src: '/cyberman/cyberPunch.gif' },
    { label: 'Run', src: '/cyberman/cyberRun.gif' },
    { label: 'Side Run', src: '/cyberman/cyberRunSide.gif' },
    { label: 'Throw', src: '/cyberman/cyberThrow.gif' },
  ],
};

export default function Shop() {
  const { character, avatars, purchaseAvatar, switchAvatar, isLoaded } = useGame();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  if (!isLoaded) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 animate-pulse">
        <div className="text-center mb-8">
          <div className="h-10 w-48 bg-slate-700 rounded-xl mx-auto mb-3" />
          <div className="h-4 w-64 bg-slate-700 rounded mx-auto mb-4" />
          <div className="h-12 w-40 bg-slate-700 rounded-xl mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-slate-800/80 border-2 border-slate-700 rounded-xl p-6">
              <div className="w-24 h-24 bg-slate-700 rounded-xl mx-auto mb-4" />
              <div className="h-4 w-24 bg-slate-700 rounded mx-auto mb-2" />
              <div className="h-3 w-32 bg-slate-700 rounded mx-auto mb-4" />
              <div className="h-10 w-full bg-slate-700 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Only show the 5 real avatars (ids 1–5)
  const shopAvatars = avatars.filter((a) => a.image !== '');

  const handlePurchase = async (avatar: Avatar) => {
    if (loadingId) return;
    setLoadingId(avatar.id);
    try {
      if (avatar.owned) {
        await switchAvatar(avatar.id);
      } else {
        if (character.coins < avatar.price) return;
        const success = await purchaseAvatar(avatar.id);
        if (success) await switchAvatar(avatar.id);
      }
    } finally {
      setLoadingId(null);
    }
  };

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
        <h1 className="text-4xl font-bold text-white mb-2">Avatar Shop</h1>
        <p className="text-gray-400">Choose your character and become a legend!</p>
        <div className="mt-4 inline-block bg-slate-800/80 backdrop-blur-sm border-2 border-yellow-500/50 rounded-xl px-6 py-3">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">💰</span>
            <span className="text-yellow-400 font-bold text-xl">{character.coins} Coins</span>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-8">
        {shopAvatars.map((avatar, index) => {
          const isActive = isCurrentAvatar(avatar.id);
          const colors = rarityColors[avatar.rarity];
          const canAfford = character.coins >= avatar.price;

          return (
            <motion.div
              key={avatar.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
              className={`relative bg-slate-800/80 backdrop-blur-sm border-2 rounded-xl p-6 transition-all ${
                isActive
                  ? 'border-green-500 shadow-lg shadow-green-500/30'
                  : avatar.owned || canAfford
                  ? colors.border
                  : 'border-slate-700 opacity-60'
              }`}
            >
              {/* Rarity badge */}
              <div className={`absolute -top-3 left-1/2 -translate-x-1/2 ${colors.badge} text-white text-xs font-bold px-4 py-1 rounded-full uppercase shadow-lg`}>
                {avatar.rarity}
              </div>

              {/* Status icon */}
              {isActive && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-3 -right-3 bg-green-500 rounded-full w-10 h-10 flex items-center justify-center shadow-lg">
                  <Check className="w-6 h-6 text-white" />
                </motion.div>
              )}
              {!avatar.owned && !canAfford && (
                <div className="absolute -top-3 -right-3 bg-red-500 rounded-full w-10 h-10 flex items-center justify-center shadow-lg">
                  <Lock className="w-6 h-6 text-white" />
                </div>
              )}
              {avatar.owned && !isActive && (
                <div className="absolute -top-3 -right-3 bg-blue-500 rounded-full w-10 h-10 flex items-center justify-center shadow-lg">
                  <Check className="w-6 h-6 text-white" />
                </div>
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

                <h3 className="text-lg font-bold text-white mb-1">{avatar.name}</h3>
                <p className="text-sm text-gray-400 mb-4 min-h-[40px]">{avatar.description}</p>

                {avatar.price > 0 ? (
                  <div className="flex items-center justify-center space-x-2 mb-4">
                    <span className="text-xl">💰</span>
                    <span className="text-yellow-400 font-bold text-lg">{avatar.price}</span>
                  </div>
                ) : (
                  <div className="text-green-400 font-bold mb-4">FREE</div>
                )}

                <motion.button
                  whileHover={{ scale: isActive || !canAfford || loadingId ? 1 : 1.05 }}
                  whileTap={{ scale: isActive || !canAfford || loadingId ? 1 : 0.95 }}
                  onClick={() => handlePurchase(avatar)}
                  disabled={!isLoaded || isActive || (!avatar.owned && !canAfford) || !!loadingId}
                  className={`w-full py-3 rounded-lg font-semibold transition-all ${
                    isActive
                      ? 'bg-green-600 text-white cursor-default'
                      : avatar.owned
                      ? 'bg-blue-600 hover:bg-blue-500 text-white'
                      : canAfford
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white'
                      : 'bg-slate-700 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {loadingId === avatar.id ? (
                    <span className="flex items-center justify-center space-x-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>{avatar.owned ? 'Selecting...' : 'Purchasing...'}</span>
                    </span>
                  ) : isActive ? (
                    <span className="flex items-center justify-center space-x-2"><Check className="w-5 h-5" /><span>Active</span></span>
                  ) : avatar.owned ? (
                    <span className="flex items-center justify-center space-x-2"><Sparkles className="w-5 h-5" /><span>Select</span></span>
                  ) : canAfford ? (
                    <span className="flex items-center justify-center space-x-2"><ShoppingCart className="w-5 h-5" /><span>Purchase</span></span>
                  ) : (
                    <span className="flex items-center justify-center space-x-2"><Lock className="w-5 h-5" /><span>Locked</span></span>
                  )}
                </motion.button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Character Animation Preview */}
      {(() => {
        const activeAvatar = shopAvatars.find((a) => a.id === character.currentAvatarId);
        const animations = activeAvatar ? characterAnimations[activeAvatar.id] : null;
        if (!animations) return null;
        return (
          <motion.div
            key={activeAvatar!.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-8 bg-slate-800/80 backdrop-blur-sm border-2 border-purple-500/50 rounded-xl p-6"
          >
            <h3 className="text-xl font-bold text-white mb-1 text-center">
              {activeAvatar!.name} — Animations
            </h3>
            <p className="text-sm text-gray-400 text-center mb-6">Your active character's moves</p>
            <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
              {animations.map((anim) => (
                <div key={anim.label} className="flex flex-col items-center">
                  <div className="bg-slate-900/60 rounded-xl p-3 mb-2 border border-slate-700">
                    <img
                      src={anim.src}
                      alt={anim.label}
                      className="w-20 h-20 object-contain mx-auto"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  </div>
                  <span className="text-xs text-gray-400 font-medium">{anim.label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        );
      })()}

      {/* Collection Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-slate-800/80 backdrop-blur-sm border-2 border-purple-500/50 rounded-xl p-6"
      >
        <h3 className="text-xl font-bold text-white mb-4 text-center">Your Collection</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-white">{shopAvatars.filter((a) => a.owned).length}</div>
            <div className="text-sm text-gray-400">Owned</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white">{shopAvatars.length}</div>
            <div className="text-sm text-gray-400">Total Avatars</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-400">
              {Math.round((shopAvatars.filter((a) => a.owned).length / shopAvatars.length) * 100)}%
            </div>
            <div className="text-sm text-gray-400">Collection Complete</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-400">{character.coins}</div>
            <div className="text-sm text-gray-400">Coins Available</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
