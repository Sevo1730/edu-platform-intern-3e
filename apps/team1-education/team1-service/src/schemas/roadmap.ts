export const roadmapTypeDefs = /* GraphQL */ `
  type Roadmap {
    id: ID!
    studentId: String!
    targetGoal: String!
    stepsData: JSON!
    status: RoadmapStatus!
    createdAt: DateTime
    updatedAt: DateTime
  }

  extend type Query {
    myActiveRoadmap: Roadmap
  }

  extend type Mutation {
    generateRoadmap(targetGoal: String!): Roadmap!
  }
`;
