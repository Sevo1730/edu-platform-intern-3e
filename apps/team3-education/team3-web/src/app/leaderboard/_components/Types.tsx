export type Player = {
  id: string;
  username: string;
  xp: number;
  wins: number;
  accuracy: number;
  rank: number;
  avatar: string;
  avatarId: number;
  rankName: string;
};

export type LeaderboardResponse = {
  leaderboard: {
    id: string;
    name: string;
    xp: number;
    wins?: number;
    accuracy?: number;
    rank: number;
    avatarId: number;
  }[];
};
