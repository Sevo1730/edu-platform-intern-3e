export const problemTypeDefs = /* GraphQL */ `
  type Problem {
    id: ID!
    userId: ID!
    title: String!
    content: String!
    explanation: String
    recommendedMode: String
    createdAt: String!
    updatedAt: String!
  }

  input CreateProblemInput {
    userId: ID!
    title: String!
    content: String!
    explanation: String
    recommendedMode: String
  }

  extend type Query {
    problems(userId: ID!): [Problem!]!
    problem(id: ID!): Problem
  }

  extend type Mutation {
    createProblem(input: CreateProblemInput!): Problem!
  }
`;
