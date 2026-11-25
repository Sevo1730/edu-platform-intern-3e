export const chatTypeDefs = /* GraphQL */ `
  type ChatSession {
    id: ID!
    teacherId: ID!
    studentId: ID!
    createdAt: String!
  }

  type ChatMessage {
    id: ID!
    sessionId: ID!
    role: String!
    content: String!
    createdAt: String!
  }

  extend type Query {
    chatSession(teacherId: ID!, studentId: ID!): ChatSession
    chatMessages(sessionId: ID!): [ChatMessage!]!
  }

  extend type Mutation {
    sendChatMessage(teacherId: ID!, studentId: ID!, content: String!): ChatMessage!
  }
`;
