export const historyTypeDefs = /* GraphQL */ `
  type ProblemHistory {
    id: ID!
    studentId: String!
    imageUrl: String
    userQuestion: String
    aiExplanation: String
    mediaUrl: String
    reinforcementTest: Test
    createdAt: DateTime
  }

  input SubmitProblemInput {
    imageUrl: String
    question: String
  }

  extend type Query {
    myProblemHistory: [ProblemHistory!]!
  }

  extend type Mutation {
    submitProblem(input: SubmitProblemInput!): ProblemHistory!
  }
`;
