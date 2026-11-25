export const communityMessageTypeDefs = /* GraphQL */ `
  type CommunityMessage {
    id: ID!
    teacherId: ID!
    userId: ID!
    userName: String!
    text: String!
    createdAt: String!
  }

  extend type Query {
    communityMessages(teacherId: ID!): [CommunityMessage!]!
  }

  extend type Mutation {
    addCommunityMessage(teacherId: ID!, userId: ID!, text: String!): CommunityMessage!
  }
`;
