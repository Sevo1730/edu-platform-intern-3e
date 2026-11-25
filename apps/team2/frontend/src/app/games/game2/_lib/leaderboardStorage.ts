import type { LeaderboardEntry } from './types';

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const response = await fetch('/api/game2/leaderboard');
    if (!response.ok) {
      throw new Error('Failed to fetch leaderboard');
    }
    const data = (await response.json()) as {
      success: boolean;
      leaderboard: LeaderboardEntry[];
    };
    return data.leaderboard || [];
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return [];
  }
}

export async function saveLeaderboardEntry(
  name: string,
  score: number,
  wave: number
): Promise<LeaderboardEntry[]> {
  try {
    const response = await fetch('/api/game2/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerName: name,
        score,
        wave,
      }),
    });
    if (!response.ok) {
      throw new Error('Failed to save leaderboard entry');
    }
    const data = (await response.json()) as {
      success: boolean;
      leaderboard: LeaderboardEntry[];
    };
    return data.leaderboard || [];
  } catch (error) {
    console.error('Error saving leaderboard entry:', error);
    return [];
  }
}
