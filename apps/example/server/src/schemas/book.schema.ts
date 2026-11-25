import { gql } from 'graphql-tag';

export const bookTypdefs = gql`
  type Book {
    id: ID!
    title: String!
    authorId: ID!
    author: Author!
  }

  type Query {
    getBooks: [Book!]!
    getBook(id: ID!): Book!
    getBooksByAuthor(authorId: ID!): [Book!]!
  }

  type Mutation {
    createBook(title: String!, authorId: ID!): Book!
  }
`;
