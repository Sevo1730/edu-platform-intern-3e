export const userTypeDefs = /* GraphQL */ `
  type Tree {
    id: ID!
    level: Int!
    experience: Int!
    createdAt: DateTime
    updatedAt: DateTime
  }

  type User {
    id: ID!
    email: String!
    firstName: String
    nickname: String
    role: Role!
    mbti: String
    currentLevel: String
    grade: Int
    waterDrops: Int!
    tree: Tree
    problemHistories: [ProblemHistory!]!
    roadmaps: [Roadmap!]!
    createdAt: DateTime
  }

  input CreateUserInput {
    firstName: String
    email: String!
  }

  input UpdateProfileInput {
    nickname: String
    mbti: String
    grade: Int
  }

  input UpsertTreeInput {
    userId: ID!
    level: Int!
    experience: Int
  }

  extend type Query {
    me: User
    tree(userId: ID!): Tree
    user(id: ID!): User
    userByEmail(email: String!): User
    users: [User!]!
  }

  extend type Mutation {
    createUser(input: CreateUserInput!): User!
    upsertTree(input: UpsertTreeInput!): Tree!
    updateProfile(input: UpdateProfileInput!): User!
    waterTree(amount: Int!): Tree!
  }
`;
