import { gql } from '@apollo/client';

export const GET_LOGBOOK_ENTRIES = gql`
  query GetLogbookEntries($userId: ID!) {
    logbookEntries(userId: $userId) {
      id
      userId
      title
      subject
      content
      createdAt
    }
  }
`;