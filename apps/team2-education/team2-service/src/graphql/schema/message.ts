import { gql } from 'graphql-tag';

export const messageTypeDefs = gql`
  type Message {
    id: ID!
    teacherId: String!
    userId: String!
    userName: String!
    text: String!
    createdAt: String!
  }

  extend type Query {
    getMessages(teacherId: String!): [Message!]!
  }

  extend type Mutation {
    sendMessage(teacherId: String!, text: String!): Message!
  }
`;