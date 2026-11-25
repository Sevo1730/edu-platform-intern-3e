import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name'),
  avatarId: integer('avatar_id'),
  xp: integer('xp').default(0),
  coins: integer('coins').default(0),
  rank: text('rank').default('Rookie'),
  wins: integer('wins').default(0),
  accuracy: real('accuracy').default(0),
  streak: integer('streak').default(0),
  createdAt: text('created_at'),
});

export const rooms = sqliteTable('rooms', {
  id: integer('id').primaryKey(),
  name: text('name'),
  userId: text('user_id'),
});

export const ranks = sqliteTable('ranks', {
  id: integer('id').primaryKey(),
  name: text('name'),
  minXp: integer('min_xp'),
  maxXp: integer('max_xp'),
  avatar: text('avatar'),
});

export const avatars = sqliteTable('avatars', {
  id: integer('id').primaryKey(),
  name: text('name'),
  minXp: integer('min_xp'),
  rankId: integer('rank_id'),
  price: integer('price'),
});

export const purchasedAvatars = sqliteTable('purchased_avatars', {
  id: integer('id').primaryKey(),
  avatarId: integer('avatar_id'),
  userId: text('user_id'),
});

export const battles = sqliteTable('battles', {
  id: text('id').primaryKey(),
  player1Id: text('player1_id'),
  player2Id: text('player2_id'),
  winnerId: text('winner_id'),
  questions: integer('questions'),
  createdAt: text('created_at'),
});

export const questions = sqliteTable('questions', {
  id: text('id').primaryKey(),
  question: text('question'),
  correctAnswer: text('correct_answer'),
  optionA: text('option_a'),
  optionB: text('option_b'),
  optionC: text('option_c'),
  optionD: text('option_d'),
});

export const battleQuestions = sqliteTable('battle_questions', {
  id: integer('id').primaryKey(),
  battleId: text('battle_id'),
  questionId: text('question_id'),
  player1Answer: text('player1_answer'),
  player2Answer: text('player2_answer'),
  player1AnsweredTime: integer('player1_answeredtime'),
  player2AnsweredTime: integer('player2_answeredtime'),
});

export const logbookEntries = sqliteTable('logbook_entries', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  title: text('title'),
  subject: text('subject'),
  content: text('content'),
  createdAt: text('created_at'),
});

export const quizzes = sqliteTable('quizzes', {
  id: text('id').primaryKey(),
  sourceType: text('source_type'),
  sourceId: text('source_id'),
  questionCount: integer('question_count'),
  createdAt: text('created_at'),
});

export const usersRelations = relations(users, ({ many, one }) => ({
  battlesAsPlayer1: many(battles, { relationName: 'player1' }),
  battlesAsPlayer2: many(battles, { relationName: 'player2' }),
  purchasedAvatars: many(purchasedAvatars),

  avatar: one(avatars, {
    fields: [users.avatarId],
    references: [avatars.id],
  }),
  rooms: many(rooms),
}));

export const battlesRelations = relations(battles, ({ one }) => ({
  player1: one(users, {
    fields: [battles.player1Id],
    references: [users.id],
    relationName: 'player1',
  }),
  player2: one(users, {
    fields: [battles.player2Id],
    references: [users.id],
    relationName: 'player2',
  }),
  winner: one(users, {
    fields: [battles.winnerId],
    references: [users.id],
  }),
}));

export const purchasedAvatarsRelations = relations(
  purchasedAvatars,
  ({ one }) => ({
    user: one(users, {
      fields: [purchasedAvatars.userId],
      references: [users.id],
    }),
    avatar: one(avatars, {
      fields: [purchasedAvatars.avatarId],
      references: [avatars.id],
    }),
  }),
);

export const battleQuestionsRelations = relations(
  battleQuestions,
  ({ one }) => ({
    battle: one(battles, {
      fields: [battleQuestions.battleId],
      references: [battles.id],
    }),
    question: one(questions, {
      fields: [battleQuestions.questionId],
      references: [questions.id],
    }),
  }),
);

export const avatarsRelations = relations(avatars, ({ one }) => ({
  rank: one(ranks, {
    fields: [avatars.rankId],
    references: [ranks.id],
  }),
}));

export const roomsRelations = relations(rooms, ({ one }) => ({
  user: one(users, {
    fields: [rooms.userId],
    references: [users.id],
  }),
}));

export const questionsRelations = relations(questions, ({ many }) => ({
  battleEntries: many(battleQuestions),
}));
