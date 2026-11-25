import { GraphQLResolveInfo } from 'graphql';
export type Maybe<T> = T;
export type InputMaybe<T> = T;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
};

export type Avatar = {
  __typename?: 'Avatar';
  id: Scalars['Int']['output'];
  minXp: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  price: Scalars['Int']['output'];
  rank?: Maybe<Rank>;
  rankId: Scalars['Int']['output'];
};

export type Battle = {
  __typename?: 'Battle';
  battleQuestions?: Maybe<Array<BattleQuestion>>;
  createdAt?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  player1?: Maybe<User>;
  player1Id: Scalars['ID']['output'];
  player2?: Maybe<User>;
  player2Id: Scalars['ID']['output'];
  questions: Scalars['Int']['output'];
  winner?: Maybe<User>;
  winnerId?: Maybe<Scalars['ID']['output']>;
};

export type BattleQuestion = {
  __typename?: 'BattleQuestion';
  battle?: Maybe<Battle>;
  battleId: Scalars['ID']['output'];
  id: Scalars['Int']['output'];
  player1Answer?: Maybe<Scalars['String']['output']>;
  player1AnsweredTime?: Maybe<Scalars['Int']['output']>;
  player2Answer?: Maybe<Scalars['String']['output']>;
  player2AnsweredTime?: Maybe<Scalars['Int']['output']>;
  question?: Maybe<Question>;
  questionId: Scalars['ID']['output'];
};

export type LogbookEntry = {
  __typename?: 'LogbookEntry';
  content?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  subject?: Maybe<Scalars['String']['output']>;
  title: Scalars['String']['output'];
  userId: Scalars['ID']['output'];
};

export type Mutation = {
  __typename?: 'Mutation';
  addLogbookEntry: LogbookEntry;
  createBattle: Battle;
  createUser: User;
  deleteLogbookEntry: LogbookEntry;
  generateQuiz: Array<Question>;
  saveBattleResult: Battle;
  updateLogbookEntry: LogbookEntry;
};


export type MutationAddLogbookEntryArgs = {
  content: Scalars['String']['input'];
  subject: Scalars['String']['input'];
  title: Scalars['String']['input'];
  userId: Scalars['ID']['input'];
};


export type MutationCreateBattleArgs = {
  player1Id: Scalars['ID']['input'];
  player2Id: Scalars['ID']['input'];
};


export type MutationCreateUserArgs = {
  name: Scalars['String']['input'];
};


export type MutationDeleteLogbookEntryArgs = {
  id: Scalars['ID']['input'];
};


export type MutationSaveBattleResultArgs = {
  battleId: Scalars['ID']['input'];
  winnerId: Scalars['ID']['input'];
};


export type MutationUpdateLogbookEntryArgs = {
  content?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['ID']['input'];
  subject?: InputMaybe<Scalars['String']['input']>;
  title?: InputMaybe<Scalars['String']['input']>;
};

export type PurchasedAvatar = {
  __typename?: 'PurchasedAvatar';
  avatar?: Maybe<Avatar>;
  avatarId: Scalars['Int']['output'];
  id: Scalars['Int']['output'];
  user?: Maybe<User>;
  userId: Scalars['ID']['output'];
};

export type Query = {
  __typename?: 'Query';
  avatars: Array<Avatar>;
  battle?: Maybe<Battle>;
  battles: Array<Battle>;
  leaderboard: Array<User>;
  logbookEntries: Array<LogbookEntry>;
  questions: Array<Question>;
  ranks: Array<Rank>;
  rooms: Array<Room>;
  user?: Maybe<User>;
  userRecentBattles: Array<Battle>;
  users: Array<User>;
};


export type QueryBattleArgs = {
  id: Scalars['ID']['input'];
};


export type QueryLeaderboardArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryLogbookEntriesArgs = {
  userId: Scalars['ID']['input'];
};


export type QueryUserArgs = {
  id: Scalars['ID']['input'];
};


export type QueryUserRecentBattlesArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  userId: Scalars['ID']['input'];
};

export type Question = {
  __typename?: 'Question';
  battleEntries?: Maybe<Array<BattleQuestion>>;
  correctAnswer: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  optionA: Scalars['String']['output'];
  optionB: Scalars['String']['output'];
  optionC?: Maybe<Scalars['String']['output']>;
  optionD?: Maybe<Scalars['String']['output']>;
  question: Scalars['String']['output'];
};

export type Quiz = {
  __typename?: 'Quiz';
  createdAt?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  questionCount?: Maybe<Scalars['Int']['output']>;
  sourceId?: Maybe<Scalars['String']['output']>;
  sourceType?: Maybe<Scalars['String']['output']>;
};

export type Rank = {
  __typename?: 'Rank';
  avatar: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  maxXp: Scalars['Int']['output'];
  minXp: Scalars['Int']['output'];
  name: Scalars['String']['output'];
};

export type Room = {
  __typename?: 'Room';
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  user?: Maybe<User>;
  userId?: Maybe<Scalars['ID']['output']>;
};

export type User = {
  __typename?: 'User';
  accuracy?: Maybe<Scalars['Float']['output']>;
  avatar?: Maybe<Avatar>;
  avatarId?: Maybe<Scalars['Int']['output']>;
  battlesAsPlayer1?: Maybe<Array<Battle>>;
  battlesAsPlayer2?: Maybe<Array<Battle>>;
  coins: Scalars['Int']['output'];
  createdAt?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
  purchasedAvatars?: Maybe<Array<PurchasedAvatar>>;
  rank: Scalars['String']['output'];
  rooms?: Maybe<Array<Room>>;
  streak?: Maybe<Scalars['Int']['output']>;
  wins?: Maybe<Scalars['Int']['output']>;
  xp: Scalars['Int']['output'];
};



export type ResolverTypeWrapper<T> = Promise<T> | T;

export type Resolver<TResult, TParent = {}, TContext = {}, TArgs = {}> = ResolverFn<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = {}, TContext = {}, TArgs = {}> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = {}, TContext = {}> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = {}, TContext = {}> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = {}, TParent = {}, TContext = {}, TArgs = {}> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;



/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  Avatar: ResolverTypeWrapper<Avatar>;
  Battle: ResolverTypeWrapper<Battle>;
  BattleQuestion: ResolverTypeWrapper<BattleQuestion>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  LogbookEntry: ResolverTypeWrapper<LogbookEntry>;
  Mutation: ResolverTypeWrapper<{}>;
  PurchasedAvatar: ResolverTypeWrapper<PurchasedAvatar>;
  Query: ResolverTypeWrapper<{}>;
  Question: ResolverTypeWrapper<Question>;
  Quiz: ResolverTypeWrapper<Quiz>;
  Rank: ResolverTypeWrapper<Rank>;
  Room: ResolverTypeWrapper<Room>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  User: ResolverTypeWrapper<User>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  Avatar: Avatar;
  Battle: Battle;
  BattleQuestion: BattleQuestion;
  Boolean: Scalars['Boolean']['output'];
  Float: Scalars['Float']['output'];
  ID: Scalars['ID']['output'];
  Int: Scalars['Int']['output'];
  LogbookEntry: LogbookEntry;
  Mutation: {};
  PurchasedAvatar: PurchasedAvatar;
  Query: {};
  Question: Question;
  Quiz: Quiz;
  Rank: Rank;
  Room: Room;
  String: Scalars['String']['output'];
  User: User;
};

export type AvatarResolvers<ContextType = any, ParentType extends ResolversParentTypes['Avatar'] = ResolversParentTypes['Avatar']> = {
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  minXp?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  price?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  rank?: Resolver<Maybe<ResolversTypes['Rank']>, ParentType, ContextType>;
  rankId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type BattleResolvers<ContextType = any, ParentType extends ResolversParentTypes['Battle'] = ResolversParentTypes['Battle']> = {
  battleQuestions?: Resolver<Maybe<Array<ResolversTypes['BattleQuestion']>>, ParentType, ContextType>;
  createdAt?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  player1?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  player1Id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  player2?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  player2Id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  questions?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  winner?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  winnerId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type BattleQuestionResolvers<ContextType = any, ParentType extends ResolversParentTypes['BattleQuestion'] = ResolversParentTypes['BattleQuestion']> = {
  battle?: Resolver<Maybe<ResolversTypes['Battle']>, ParentType, ContextType>;
  battleId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  player1Answer?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  player1AnsweredTime?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  player2Answer?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  player2AnsweredTime?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  question?: Resolver<Maybe<ResolversTypes['Question']>, ParentType, ContextType>;
  questionId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type LogbookEntryResolvers<ContextType = any, ParentType extends ResolversParentTypes['LogbookEntry'] = ResolversParentTypes['LogbookEntry']> = {
  content?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  subject?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type MutationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  addLogbookEntry?: Resolver<ResolversTypes['LogbookEntry'], ParentType, ContextType, RequireFields<MutationAddLogbookEntryArgs, 'content' | 'subject' | 'title' | 'userId'>>;
  createBattle?: Resolver<ResolversTypes['Battle'], ParentType, ContextType, RequireFields<MutationCreateBattleArgs, 'player1Id' | 'player2Id'>>;
  createUser?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationCreateUserArgs, 'name'>>;
  deleteLogbookEntry?: Resolver<ResolversTypes['LogbookEntry'], ParentType, ContextType, RequireFields<MutationDeleteLogbookEntryArgs, 'id'>>;
  generateQuiz?: Resolver<Array<ResolversTypes['Question']>, ParentType, ContextType>;
  saveBattleResult?: Resolver<ResolversTypes['Battle'], ParentType, ContextType, RequireFields<MutationSaveBattleResultArgs, 'battleId' | 'winnerId'>>;
  updateLogbookEntry?: Resolver<ResolversTypes['LogbookEntry'], ParentType, ContextType, RequireFields<MutationUpdateLogbookEntryArgs, 'id'>>;
};

export type PurchasedAvatarResolvers<ContextType = any, ParentType extends ResolversParentTypes['PurchasedAvatar'] = ResolversParentTypes['PurchasedAvatar']> = {
  avatar?: Resolver<Maybe<ResolversTypes['Avatar']>, ParentType, ContextType>;
  avatarId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  avatars?: Resolver<Array<ResolversTypes['Avatar']>, ParentType, ContextType>;
  battle?: Resolver<Maybe<ResolversTypes['Battle']>, ParentType, ContextType, RequireFields<QueryBattleArgs, 'id'>>;
  battles?: Resolver<Array<ResolversTypes['Battle']>, ParentType, ContextType>;
  leaderboard?: Resolver<Array<ResolversTypes['User']>, ParentType, ContextType, Partial<QueryLeaderboardArgs>>;
  logbookEntries?: Resolver<Array<ResolversTypes['LogbookEntry']>, ParentType, ContextType, RequireFields<QueryLogbookEntriesArgs, 'userId'>>;
  questions?: Resolver<Array<ResolversTypes['Question']>, ParentType, ContextType>;
  ranks?: Resolver<Array<ResolversTypes['Rank']>, ParentType, ContextType>;
  rooms?: Resolver<Array<ResolversTypes['Room']>, ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<QueryUserArgs, 'id'>>;
  userRecentBattles?: Resolver<Array<ResolversTypes['Battle']>, ParentType, ContextType, RequireFields<QueryUserRecentBattlesArgs, 'userId'>>;
  users?: Resolver<Array<ResolversTypes['User']>, ParentType, ContextType>;
};

export type QuestionResolvers<ContextType = any, ParentType extends ResolversParentTypes['Question'] = ResolversParentTypes['Question']> = {
  battleEntries?: Resolver<Maybe<Array<ResolversTypes['BattleQuestion']>>, ParentType, ContextType>;
  correctAnswer?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  optionA?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  optionB?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  optionC?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  optionD?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  question?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type QuizResolvers<ContextType = any, ParentType extends ResolversParentTypes['Quiz'] = ResolversParentTypes['Quiz']> = {
  createdAt?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  questionCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sourceId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sourceType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type RankResolvers<ContextType = any, ParentType extends ResolversParentTypes['Rank'] = ResolversParentTypes['Rank']> = {
  avatar?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  maxXp?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  minXp?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type RoomResolvers<ContextType = any, ParentType extends ResolversParentTypes['Room'] = ResolversParentTypes['Room']> = {
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  userId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type UserResolvers<ContextType = any, ParentType extends ResolversParentTypes['User'] = ResolversParentTypes['User']> = {
  accuracy?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  avatar?: Resolver<Maybe<ResolversTypes['Avatar']>, ParentType, ContextType>;
  avatarId?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  battlesAsPlayer1?: Resolver<Maybe<Array<ResolversTypes['Battle']>>, ParentType, ContextType>;
  battlesAsPlayer2?: Resolver<Maybe<Array<ResolversTypes['Battle']>>, ParentType, ContextType>;
  coins?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  createdAt?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  purchasedAvatars?: Resolver<Maybe<Array<ResolversTypes['PurchasedAvatar']>>, ParentType, ContextType>;
  rank?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  rooms?: Resolver<Maybe<Array<ResolversTypes['Room']>>, ParentType, ContextType>;
  streak?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  wins?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  xp?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type Resolvers<ContextType = any> = {
  Avatar?: AvatarResolvers<ContextType>;
  Battle?: BattleResolvers<ContextType>;
  BattleQuestion?: BattleQuestionResolvers<ContextType>;
  LogbookEntry?: LogbookEntryResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  PurchasedAvatar?: PurchasedAvatarResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  Question?: QuestionResolvers<ContextType>;
  Quiz?: QuizResolvers<ContextType>;
  Rank?: RankResolvers<ContextType>;
  Room?: RoomResolvers<ContextType>;
  User?: UserResolvers<ContextType>;
};

