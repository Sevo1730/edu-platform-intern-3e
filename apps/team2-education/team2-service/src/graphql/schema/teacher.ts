export const teacherTypeDefs = /* GraphQL */ `
  type Teacher {
    id: ID!
    name: String!
    email: String!
    subject: String!
    bio: String!
    color: String!
    subscriberCount: Int!
    avgRating: Float!
    lessons: [Lesson!]!
    aiTopic: String
    aiScope: String
    aiApproach: String
    aiTarget: String
    aiPrerequisites: String
    profileImage: String
  }

  type TeacherStats {
    totalSubscribers: Int!
    totalLessons: Int!
    totalReviews: Int!
    avgRating: Float!
    profileViews: Int!
    avgQuizScore: Float!
  }

  type LessonWatchStat {
    lessonId: ID!
    title: String!
    label: String!
    avgWatchSeconds: Float!
    totalWatchSeconds: Int!
    viewCount: Int!
    uniqueStudentCount: Int!
  }

  extend type Query {
    teachers: [Teacher!]!
    teacher(id: ID!): Teacher
    teacherStats(teacherId: ID!): TeacherStats!
    lessonWatchStats(teacherId: ID!): [LessonWatchStat!]!
  }

  extend type Mutation {
    createTeacher(userId: ID!, subject: String!, bio: String!, color: String): Teacher!
    updateTeacher(teacherId: ID!, subject: String, bio: String, color: String): Teacher!
    updateTeacherImage(teacherId: ID!, profileImage: String!): Teacher!
    updateTeacherAI(
      teacherId: ID!
      aiTopic: String!
      aiScope: String!
      aiApproach: String!
      aiTarget: String!
      aiPrerequisites: String!
    ): Teacher!
    recordProfileView(teacherId: ID!): Boolean!
    recordWatchTime(lessonId: ID!, teacherId: ID!, studentId: ID!, watchedSeconds: Int!): Boolean!
  }
`;
