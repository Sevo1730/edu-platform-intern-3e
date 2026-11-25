import { gql } from '@apollo/client';

export const PURCHASE_AVATAR = gql`
  mutation PurchaseAvatar($avatarId: Int!) {
    purchaseAvatar(avatarId: $avatarId) {
      id
      avatarId
      userId
    }
  }
`;

export const UPDATE_USER_COINS = gql`
  mutation UpdateUserCoins($coins: Int!) {
    updateUserCoins(coins: $coins) {
      id
      coins
    }
  }
`;

export const UPDATE_USER_AVATAR = gql`
  mutation UpdateUserAvatar($avatarId: Int!) {
    updateUserAvatar(avatarId: $avatarId) {
      id
      avatarId
    }
  }
`;