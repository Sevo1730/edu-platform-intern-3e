export const problemAttemptTypeDefs = /* GraphQL */ `
  type ProblemAttempt {
    id: ID!
    userId: ID!
    problemId: ID!
    answer: String!
    isCorrect: Boolean
    feedback: String
    createdAt: String!
  }

  input CreateProblemAttemptInput {
    userId: ID!
    problemId: ID!
    answer: String!
    isCorrect: Boolean
    feedback: String
  }

  extend type Query {
    problemAttempts(problemId: ID!): [ProblemAttempt!]!
    userAttempts(userId: ID!): [ProblemAttempt!]!
  }

  extend type Mutation {
    createProblemAttempt(input: CreateProblemAttemptInput!): ProblemAttempt!
  }
`;
