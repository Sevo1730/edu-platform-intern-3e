import { gql } from 'graphql-tag';

export const userTypeDefs = gql`
  type User {
    id: ID!
    firsname: String!
    email: String!
  }

  type Query {
    getUsers: [User!]!
    getUser(id: ID!): User!
  }

  input UserInput {
    firstName: String!
    email: String!
  }
  type Mutation {
    createUser(input: UserInput!): User!
  }
`;
