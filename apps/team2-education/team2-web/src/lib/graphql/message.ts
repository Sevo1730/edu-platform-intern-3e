import { gql } from '@apollo/client';

export const GET_MESSAGES = gql`
  query GetMessages($teacherId: String!) {
    getMessages(teacherId: $teacherId) {
      id
      userName
      text
      createdAt
    }
  }
`;

export const SEND_MESSAGE = gql`
  mutation SendMessage($teacherId: String!, $text: String!) {
    sendMessage(teacherId: $teacherId, text: $text) {
      id
      userName
      text
      createdAt
    }
  }
`;