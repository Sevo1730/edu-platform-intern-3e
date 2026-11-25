'use client';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { UserCharacter, Avatar, DailyTask, Game, Friend, EmployeeActivity } from '../types';
import {
  initialUserCharacter,
  avatars as initialAvatars,
  games as initialGames,
  friends as initialFriends,
} from '../mockdata';

const mockEmployeeActivities: EmployeeActivity[] = [];

interface GameContextType {
  character: UserCharacter;
  avatars: Avatar[];
  currentAvatar: Avatar;
  dailyTasks: DailyTask[];
  games: Game[];
  friends: Friend[];
  employeeActivities: EmployeeActivity[];
  isLoaded: boolean;
  updateCharacter: (updates: Partial<UserCharacter>) => void;
  addXP: (amount: number) => void;
  addCoins: (amount: number) => void;
  purchaseAvatar: (avatarId: string) => Promise<boolean>;
  switchAvatar: (avatarId: string) => Promise<void>;
  completeTask: (taskId: string) => Promise<void>;
  syncTasks: () => Promise<void>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [character, setCharacter] = useState<UserCharacter>(initialUserCharacter);
  const [avatars, setAvatars] = useState<Avatar[]>(initialAvatars);
  const [dailyTasks, setDailyTasks] = useState<DailyTask[]>([]);
  const [games, setGames] = useState<Game[]>(initialGames);
  const [friends, setFriends] = useState<Friend[]>(initialFriends);
  const [employeeActivities, setEmployeeActivities] = useState<EmployeeActivity[]>(mockEmployeeActivities);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      // Auto-assign tasks if none active
      await fetch('/api/tasks/assign', { method: 'POST' }).catch(() => {});

      const results = await Promise.allSettled([
        fetch('/api/user').then((r) => r.json()),
        fetch('/api/avatars').then((r) => r.json()),
        fetch('/api/tasks').then((r) => r.json()),
        fetch('/api/games').then((r) => r.json()),
        fetch('/api/friends').then((r) => r.json()),
        fetch('/api/employees').then((r) => r.json()),
      ]);

      const [userResult, avatarsResult, tasksResult, gamesResult, friendsResult, employeesResult] = results;

      const userData = userResult.status === 'fulfilled' ? userResult.value : null;
      const avatarsData = avatarsResult.status === 'fulfilled' ? avatarsResult.value : null;
      const tasksData = tasksResult.status === 'fulfilled' ? tasksResult.value : null;
      const gamesData = gamesResult.status === 'fulfilled' ? gamesResult.value : null;
      const friendsData = friendsResult.status === 'fulfilled' ? friendsResult.value : null;
      const employeesData = employeesResult.status === 'fulfilled' ? employeesResult.value : null;

      if (userData && !userData.error) {
        setCharacter(userData);
      }

      if (avatarsData && !avatarsData.error) setAvatars(avatarsData);
      if (tasksData && !tasksData.error) setDailyTasks(tasksData);
      if (gamesData && !gamesData.error) setGames(gamesData);
      if (friendsData && !friendsData.error) setFriends(friendsData);
      if (employeesData && !employeesData.error) setEmployeeActivities(employeesData);

      setIsLoaded(true);
    };

    loadData().catch(() => {
      setIsLoaded(true); // API unavailable — keep mockdata but unblock UI
    });
  }, [pathname]);

  const currentAvatar = avatars.find((a) => a.id === character.currentAvatarId) || avatars[0];

  const updateCharacter = (updates: Partial<UserCharacter>) => {
    setCharacter((prev) => ({ ...prev, ...updates }));
  };

  const addXP = (amount: number) => {
    setCharacter((prev) => {
      let newXP = prev.xp + amount;
      let newLevel = prev.level;
      let xpToNextLevel = prev.xpToNextLevel;
      while (newXP >= xpToNextLevel) {
        newXP -= xpToNextLevel;
        newLevel++;
        xpToNextLevel = Math.floor(xpToNextLevel * 1.15);
      }
      return { ...prev, xp: newXP, level: newLevel, xpToNextLevel };
    });
  };

  const addCoins = (amount: number) => {
    setCharacter((prev) => ({ ...prev, coins: prev.coins + amount }));
  };

  const purchaseAvatar = async (avatarId: string): Promise<boolean> => {
    const avatar = avatars.find((a) => a.id === avatarId);
    if (!avatar || avatar.owned || character.coins < avatar.price) return false;

    const res = await fetch(`/api/avatars/${avatarId}/purchase`, { method: 'POST' });
    if (!res.ok) return false;

    // Update local state immediately
    setCharacter((prev) => ({ ...prev, coins: prev.coins - avatar.price }));
    setAvatars((prev) => prev.map((a) => (a.id === avatarId ? { ...a, owned: true } : a)));
    return true;
  };

  const switchAvatar = async (avatarId: string): Promise<void> => {
    const avatar = avatars.find((a) => a.id === avatarId);
    if (!avatar || !avatar.owned) return;

    await fetch(`/api/avatars/${avatarId}/switch`, { method: 'POST' });

    // Update local state immediately
    setCharacter((prev) => ({ ...prev, currentAvatarId: avatarId }));
  };

  const completeTask = async (taskId: string): Promise<void> => {
    const task = dailyTasks.find((t) => t.id === taskId);
    if (!task || task.completed) return;

    await fetch(`/api/tasks/${taskId}/complete`, { method: 'PATCH' });

    // Update local state immediately
    setDailyTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, completed: true } : t)));
    addXP(task.xpReward);
    addCoins(task.coinReward);
    setCharacter((prev) => ({ ...prev, completedTasks: [...prev.completedTasks, taskId] }));
  };

  // Sync task progress from game stats, then auto-complete finished tasks
  const syncTasks = async (): Promise<void> => {
    try {
      await fetch('/api/tasks/sync', { method: 'POST' });
      const updated: DailyTask[] = await fetch('/api/tasks').then((r) => r.json());
      if (!Array.isArray(updated)) return;
      setDailyTasks(updated);
      // Auto-complete tasks that reached their target
      for (const t of updated) {
        if (!t.completed && t.progress !== undefined && t.maxProgress !== undefined && t.progress >= t.maxProgress) {
          const res = await fetch(`/api/tasks/${t.id}/complete`, { method: 'PATCH' });
          if (res.ok) {
            const reward = await res.json();
            addXP(reward.xpReward ?? 0);
            addCoins(reward.coinReward ?? 0);
            setDailyTasks((prev) => prev.map((x) => x.id === t.id ? { ...x, completed: true } : x));
          }
        }
      }
    } catch {
      // sync failure — silent
    }
  };

  return (
    <GameContext.Provider value={{ character, avatars, currentAvatar, dailyTasks, games, friends, employeeActivities, isLoaded, updateCharacter, addXP, addCoins, purchaseAvatar, switchAvatar, completeTask, syncTasks }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within GameProvider');
  return context;
}
