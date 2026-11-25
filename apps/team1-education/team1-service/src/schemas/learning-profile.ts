export const learningProfileTypeDefs = /* GraphQL */ `
  type LearningProfile {
    id: ID!
    userId: ID!
    mbtiType: String
    preferredMode: String
    createdAt: String!
    updatedAt: String!
  }

  input UpsertLearningProfileInput {
    userId: ID!
    mbtiType: String
    preferredMode: String
  }

  extend type Query {
    learningProfile(userId: ID!): LearningProfile
  }

  extend type Mutation {
    upsertLearningProfile(input: UpsertLearningProfileInput!): LearningProfile!
  }
`;
