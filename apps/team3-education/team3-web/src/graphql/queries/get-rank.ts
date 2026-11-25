import { gql } from '@apollo/client';

export const GET_RANKS = gql`
  query ranks {
    ranks {
      id
      name
      minXp
      maxXp
      avatar
    }
  }
`;
