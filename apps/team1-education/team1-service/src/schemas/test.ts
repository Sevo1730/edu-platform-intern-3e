export const testTypeDefs = /* GraphQL */ `
  type Test {
    id: ID!
    studentId: String!
    type: TestType!
    questionsData: JSON
    score: Int
    createdAt: DateTime
  }

  type TestResult {
    test: Test!
    earnedWaterDrops: Int!
  }

  input SubmitTestInput {
    testId: ID!
    answersData: String!
  }

  extend type Mutation {
    submitTest(input: SubmitTestInput!): TestResult!
  }
`;
