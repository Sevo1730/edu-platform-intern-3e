export const reviewTypeDefs = /* GraphQL */ `
  type Review {
    id: ID!
    teacherId: ID!
    studentId: ID!
    studentName: String!
    rating: Int!
    text: String!
    createdAt: String!
  }

  extend type Query {
    reviews(teacherId: ID!): [Review!]!
  }

  extend type Mutation {
    addReview(teacherId: ID!, studentId: ID!, rating: Int!, text: String!): Review!
  }
`;
