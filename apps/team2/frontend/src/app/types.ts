// Maps to Prisma User + Character models
export interface UserCharacter {
  name: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  coins: number; // Prisma: User.coins
  currentAvatarId: string;
  achievements: Achievement[];
  completedTasks: string[];
  role?: 'BOSS' | 'EMPLOYEE'; // Prisma: Role enum
  department?: string | null;
  needsOnboarding?: boolean;
  communityName?: string | null;
  communityInviteCode?: string | null;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned: boolean;
  earnedDate?: string;
}

// Maps to Prisma Avatar + UserAvatar models
export interface Avatar {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string; // path to GIF in /public
  emoji: string; // fallback if image fails
  rarity: 'common' | 'rare' | 'epic' | 'legendary'; // Prisma: Rarity enum (lowercase for UI)
  owned: boolean;
}

// Static game definition (game stats stored in Game1Stats/Game2Stats/etc in Prisma)
export interface Game {
  id: string;
  name: string;
  image: string;
  hoursPlayed: number;
  achievements: {
    earned: number;
    total: number;
  };
  lastPlayed: string;
  progress: number;
  description: string;
  category: 'action' | 'racing' | 'typing' | 'relaxing';
}

// Maps to Prisma DailyTask model
export interface DailyTask {
  id: string;
  gameId: string;
  title: string;
  description: string;
  xpReward: number;
  coinReward: number;
  completed: boolean;
  icon: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  condition: string;
  progress?: number;
  maxProgress?: number;
  expiresAt?: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  category: 'lofi' | 'nature' | 'relaxing';
  duration: string;
  thumbnail: string;
  videoUrl?: string;
  audioUrl?: string;
}

// Maps to Prisma User + MemberStats models
export interface Friend {
  id: string;
  name: string;
  department?: string | null;
  role?: 'BOSS' | 'EMPLOYEE';
  avatar: string;
  avatarImage?: string; // GIF path from public folder
  gamesPlayedTogether: {
    gameId: string;
    count: number;
  }[];
  wins: number;
  losses: number;
  status: 'online' | 'offline';
}

// Derived from Prisma User + game stats (visible to BOSS role only)
export interface EmployeeActivity {
  id: string;
  username: string;
  position?: string | null;
  avatar: string;
  avatarImage?: string;
  totalTime: number; // in hours
  games: {
    typeracer: number;
    shooting: number;
    racing: number;
    relaxing: number;
  };
  typeracerWpm: number;
  pixelaxingHours: number;
  workload: {
    score: number;
    label: string;
    description: string;
  };
  mostPlayedWith: {
    username: string;
    position?: string | null;
    count: number;
  } | null;
  lastActive: string;
}

// Maps to Prisma Community model
export interface Community {
  id: string;
  name: string;
  inviteCode: string;
  bossId: string;
}
