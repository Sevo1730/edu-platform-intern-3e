import { gql } from '@apollo/client';

export const GET_USER_RECENT_BATTLES = gql`
  query GetUserRecentBattles($userId: ID!, $limit: Int) {
    userRecentBattles(userId: $userId, limit: $limit) {
      id
      player1Id
      player2Id
      winnerId
      createdAt

      player1 {
        id
        name
      }
      player2 {
        id
        name
      }
    }
  }
`;
