export const enrollmentTypeDefs = /* GraphQL */ `
  type Enrollment {
    id: ID!
    studentId: ID!
    teacherId: ID!
    progress: Int!
    avgQuizScore: Int!
  }

  type Subscriber {
    id: ID!
    name: String!
    progress: Int!
    enrolledAt: String!
  }

  extend type Query {
    enrollments(studentId: ID!): [Enrollment!]!
    subscribedTeachers(studentId: ID!): [Teacher!]!
    subscribers(teacherId: ID!): [Subscriber!]!
    isEnrolled(studentId: ID!, teacherId: ID!): Boolean!
  }

  extend type Mutation {
    enroll(studentId: ID!, teacherId: ID!): Enrollment!
    unenroll(studentId: ID!, teacherId: ID!): Boolean!
    updateProgress(studentId: ID!, teacherId: ID!, progress: Int!): Enrollment!
  }
`;
