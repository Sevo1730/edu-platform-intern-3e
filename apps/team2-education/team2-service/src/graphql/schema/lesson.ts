export const lessonTypeDefs = /* GraphQL */ `
  type Lesson {
    id: ID!
    teacherId: ID!
    title: String!
    description: String!
    type: String!
    label: String!
    url: String!
  }

  extend type Query {
    lessons(teacherId: ID!): [Lesson!]!
  }

  extend type Mutation {
    addLesson(teacherId: ID!, title: String!, description: String!, type: String!, label: String!, url: String!): Lesson!
    deleteLesson(id: ID!): Boolean!
    updateLesson(id: ID!, title: String!, description: String!, label: String!): Lesson!
  }
`;
