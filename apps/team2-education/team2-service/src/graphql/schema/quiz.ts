export const quizTypeDefs = /* GraphQL */ `
  type QuizQuestion {
    id: ID!
    quizId: ID!
    question: String!
    options: [String!]!
    correctAnswer: String!
  }

  type Quiz {
    id: ID!
    teacherId: ID!
    label: String!
    title: String!
    questions: [QuizQuestion!]!
    createdAt: String!
  }

  type QuizAttempt {
    id: ID!
    quizId: ID!
    studentId: ID!
    score: Int!
    answers: String!
    completedAt: String!
  }

  extend type Query {
    quiz(teacherId: ID!, label: String!): Quiz
    quizzes(teacherId: ID!): [Quiz!]!
    quizAttempts(quizId: ID!, studentId: ID!): [QuizAttempt!]!
  }

  extend type Mutation {
    generateQuiz(teacherId: ID!, label: String!, context: String!): Quiz!
    submitQuizAttempt(quizId: ID!, studentId: ID!, answers: String!): QuizAttempt!
    updateQuizQuestion(id: ID!, question: String, options: [String!], correctAnswer: String): QuizQuestion!
  }
`;
