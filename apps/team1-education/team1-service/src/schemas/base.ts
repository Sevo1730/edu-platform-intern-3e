export const baseTypeDefs = /* GraphQL */ `
  scalar JSON
  scalar DateTime

  enum Role {
    student
    teacher
  }

  enum TestType {
    mbti
    placement
    reinforcement
  }

  enum RoadmapStatus {
    active
    completed
  }

  type Query {
    _empty: String
  }

  type Mutation {
    _empty: String
  }
`;
