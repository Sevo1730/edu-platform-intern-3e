import { gql } from 'graphql-tag';

export const authorTypdefs = gql`
  type Author {
    id: ID!
    firstName: String!
    lastName: String!
  }

  type Query {
    getAuthors: [Author!]!
    getAuthor(id: ID!): Author!
  }

  input AuthorInput {
    firstName: String!
    lastName: String!
  }

  type Mutation {
    createAuthor(input: AuthorInput!): Author!
  }
`;
