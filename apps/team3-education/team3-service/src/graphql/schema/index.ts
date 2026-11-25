import { gql } from 'graphql-tag';

export const typeDefs = gql`
  type User {
    id: ID!
    name: String!
    avatarId: Int
    xp: Int!
    coins: Int!
    rank: String!
    wins: Int
    accuracy: Float
    streak: Int
    createdAt: String

    avatar: Avatar
    battlesAsPlayer1: [Battle!]
    battlesAsPlayer2: [Battle!]
    purchasedAvatars: [PurchasedAvatar!]
    rooms: [Room!]
  }

  type Avatar {
    id: Int!
    name: String!
    minXp: Int!
    rankId: Int!
    price: Int!

    rank: Rank
  }

  type Rank {
    id: Int!
    name: String!
    minXp: Int!
    maxXp: Int!
    avatar: String!
  }

  type PurchasedAvatar {
    id: Int!
    userId: ID!
    avatarId: Int!

    user: User
    avatar: Avatar
  }

  type Battle {
    id: ID!
    player1Id: ID!
    player2Id: ID!
    winnerId: ID
    questions: Int!
    createdAt: String

    player1: User
    player2: User
    winner: User
    battleQuestions: [BattleQuestion!]
  }

  type Question {
    id: ID!
    question: String!
    correctAnswer: String!
    optionA: String!
    optionB: String!
    optionC: String
    optionD: String

    battleEntries: [BattleQuestion!]
  }

  type BattleQuestion {
    id: Int!
    battleId: ID!
    questionId: ID!

    player1Answer: String
    player2Answer: String

    player1AnsweredTime: Int
    player2AnsweredTime: Int

    battle: Battle
    question: Question
  }

  type Room {
    id: Int!
    name: String!
    userId: ID

    user: User
  }

  type LogbookEntry {
    id: ID!
    userId: ID!
    title: String!
    subject: String
    content: String
    createdAt: String!
  }

  type Quiz {
    id: ID!
    sourceType: String
    sourceId: String
    questionCount: Int
    createdAt: String
  }

  type Query {
    users: [User!]!
    user(id: ID!): User

    battles: [Battle!]!
    battle(id: ID!): Battle

    userRecentBattles(userId: ID!, limit: Int): [Battle!]!

    questions: [Question!]!

    avatars: [Avatar!]!
    ranks: [Rank!]!

    logbookEntries(userId: ID!): [LogbookEntry!]!

    rooms: [Room!]!
    leaderboard(limit: Int, offset: Int): [User!]!
  }

  type Mutation {
    createUser(name: String!): User!

    createBattle(player1Id: ID!, player2Id: ID!): Battle!

    saveBattleResult(battleId: ID!, winnerId: ID!): Battle!

    purchaseAvatar(avatarId: Int!): PurchasedAvatar!

    updateUserAvatar(avatarId: Int!): User!

    updateUserCoins(coins: Int!): User!

    addLogbookEntry(
      userId: ID!
      title: String!
      subject: String!
      content: String!
    ): LogbookEntry!
    updateLogbookEntry(
      id: ID!
      title: String
      subject: String
      content: String
    ): LogbookEntry!

    deleteLogbookEntry(id: ID!): LogbookEntry!

    generateQuiz: [Question!]!
  }
`;
