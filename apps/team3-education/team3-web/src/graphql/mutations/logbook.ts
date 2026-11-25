import { gql } from '@apollo/client';

export const ADD_LOGBOOK_ENTRY = gql`
  mutation AddLogbookEntry(
    $userId: ID!
    $title: String!
    $subject: String!
    $content: String!
  ) {
    addLogbookEntry(
      userId: $userId
      title: $title
      subject: $subject
      content: $content
    ) {
      id
      title
      subject
      content
      createdAt
    }
  }
`;
export const UPDATE_LOGBOOK_ENTRY = gql`
  mutation UpdateLogbookEntry(
    $id: ID!
    $title: String
    $subject: String
    $content: String
  ) {
    updateLogbookEntry(
      id: $id
      title: $title
      subject: $subject
      content: $content
    ) {
      id
      title
      subject
      content
      createdAt
    }
  }
`;

export const DELETE_LOGBOOK_ENTRY = gql`
  mutation DeleteLogbookEntry($id: ID!) {
    deleteLogbookEntry(id: $id) {
      id
    }
  }
`;