export const courseTypeDefs = /* GraphQL */ `
  type Course {
    id: ID!
    title: String!
    description: String!
    published: Boolean!
  }

  type Query {
    courses: [Course!]!
    course(id: ID!): Course
  }

  type Mutation {
    addCourse(title: String!, description: String!): Course!
    deleteCourse(id: ID!): Boolean!
  }
`;
