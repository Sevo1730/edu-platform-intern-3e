'use client';
import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Gamepad2, ShoppingBag, Users, Activity } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { motion } from 'motion/react';
import { useState } from 'react';
import EmployeeActivityModal from './EmployeeActivityModal';

export default function Navigation() {
  const pathname = usePathname();
  const { character, currentAvatar, employeeActivities, isLoaded } = useGame();
  const [showActivityModal, setShowActivityModal] = useState(false);
  const isClerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  const navItems = [
    { path: '/homepage', label: 'Home', icon: Home },
    { path: '/games', label: 'Games', icon: Gamepad2 },
    { path: '/friends', label: 'Friends', icon: Users },
    { path: '/shop', label: 'Shop', icon: ShoppingBag },
    // { path: '/inventory', label: 'Inventory', icon: Package }, // deactivated - duplicates shop
  ];

  const isBoss = character.role === 'BOSS';
  const canOpenActivity = isLoaded && isBoss;

  return (
    <>
      <nav className="bg-slate-900/80 backdrop-blur-md border-b border-purple-500/30 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <div className="flex items-center space-x-3">
                {isLoaded ? (
                  <>
                    <img
                      src={currentAvatar.image}
                      alt={currentAvatar.name}
                      className="w-10 h-10 object-contain"
                      style={{ imageRendering: 'pixelated' }}
                    />
                    <div>
                      <div className="font-semibold text-white">{character.name}</div>
                      <div className="text-xs text-purple-300">Level {character.level}</div>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center space-x-3 animate-pulse">
                    <div className="w-10 h-10 bg-slate-700 rounded-lg" />
                    <div className="space-y-1">
                      <div className="w-24 h-3 bg-slate-700 rounded" />
                      <div className="w-14 h-2 bg-slate-700 rounded" />
                    </div>
                  </div>
                )}
              </div>

              <div className="hidden md:flex space-x-1">
                {navItems.map((item) => {
                  const isActive = pathname === item.path;
                  const Icon = item.icon;
                  return (
                    <Link key={item.path} href={item.path}>
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
                          isActive ? 'bg-purple-600 text-white' : 'text-gray-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {/* Coins */}
              <div className="bg-slate-800 px-3 py-1.5 rounded-lg flex items-center space-x-1.5">
                <span className="text-lg">💰</span>
                <span className="text-yellow-400 font-semibold text-sm">{character.coins.toLocaleString()}</span>
              </div>

              {/* Level + XP badge */}
              {isLoaded && (
                <div className="relative group">
                  <div className="bg-slate-800 px-3 py-1.5 rounded-lg flex items-center space-x-2 cursor-default">
                    {/* Level circle */}
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs font-bold">{character.level}</span>
                    </div>
                    {/* XP text */}
                    <span className="text-gray-300 text-xs font-medium whitespace-nowrap">
                      {character.xp.toLocaleString()}<span className="text-gray-500">/{character.xpToNextLevel.toLocaleString()}XP</span>
                    </span>
                  </div>

                  {/* XP Tooltip */}
                  <div className="absolute top-full right-0 mt-2 hidden group-hover:block z-50 w-56">
                    <div className="bg-slate-900 border border-purple-500/30 rounded-xl p-4 shadow-xl">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                          <span className="text-white text-xs font-bold">{character.level}</span>
                        </div>
                        <span className="text-white font-semibold text-sm">Level {character.level}</span>
                      </div>
                      {/* XP progress bar */}
                      <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden mb-2">
                        <div
                          className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
                          style={{ width: `${Math.min((character.xp / character.xpToNextLevel) * 100, 100)}%` }}
                        />
                      </div>
                      <p className="text-gray-400 text-xs">
                        {character.xp.toLocaleString()} / {character.xpToNextLevel.toLocaleString()} XP to next level
                      </p>
                    </div>
                    <div className="absolute bottom-full right-4 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-slate-900" />
                  </div>
                </div>
              )}

              {isClerkEnabled && (
                <div className="rounded-full border border-purple-500/30 bg-slate-800/90 p-1">
                  <UserButton />
                </div>
              )}

              {canOpenActivity && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowActivityModal(true)}
                  className="bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg flex items-center space-x-2 transition-colors group relative"
                  title="View Employee Activity"
                >
                  <Activity className="w-5 h-5 text-purple-400 group-hover:text-purple-300" />
                  <span className="hidden lg:inline text-sm text-gray-300 group-hover:text-white">
                    Activity
                  </span>
                  <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block">
                    <div className="bg-slate-800 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap shadow-lg border border-purple-500/30">
                      View Employee Activity
                      <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-800"></div>
                    </div>
                  </div>
                </motion.button>
              )}
            </div>
          </div>

          {/* Mobile Navigation */}
          <div className="md:hidden flex justify-around pb-2">
            {navItems.map((item) => {
              const isActive = pathname === item.path;
              const Icon = item.icon;
              return (
                <Link key={item.path} href={item.path}>
                  <motion.div
                    whileTap={{ scale: 0.9 }}
                    className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg ${
                      isActive ? 'text-purple-400' : 'text-gray-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-xs">{item.label}</span>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {showActivityModal && (
        <EmployeeActivityModal
          employees={employeeActivities}
          isOpen={showActivityModal}
          onClose={() => setShowActivityModal(false)}
          isLoaded={isLoaded}
          inviteCode={isBoss ? character.communityInviteCode : null}
          communityName={character.communityName}
          role={character.role}
        />
      )}
    </>
  );
}
