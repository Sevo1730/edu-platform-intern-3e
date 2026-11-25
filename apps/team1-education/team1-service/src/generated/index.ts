import { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
export type Maybe<T> = T | null;
export type InputMaybe<T> = T | null;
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
  DateTime: { input: any; output: any; }
  JSON: { input: any; output: any; }
};

export type CreateProblemAttemptInput = {
  answer: Scalars['String']['input'];
  feedback?: InputMaybe<Scalars['String']['input']>;
  isCorrect?: InputMaybe<Scalars['Boolean']['input']>;
  problemId: Scalars['ID']['input'];
  userId: Scalars['ID']['input'];
};

export type CreateProblemInput = {
  content: Scalars['String']['input'];
  explanation?: InputMaybe<Scalars['String']['input']>;
  recommendedMode?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
  userId: Scalars['ID']['input'];
};

export type CreateUserInput = {
  email: Scalars['String']['input'];
  firstName?: InputMaybe<Scalars['String']['input']>;
};

export type LearningProfile = {
  __typename?: 'LearningProfile';
  createdAt: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  mbtiType?: Maybe<Scalars['String']['output']>;
  preferredMode?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['String']['output'];
  userId: Scalars['ID']['output'];
};

export type Mutation = {
  __typename?: 'Mutation';
  _empty?: Maybe<Scalars['String']['output']>;
  createProblem: Problem;
  createProblemAttempt: ProblemAttempt;
  createUser: User;
  generateRoadmap: Roadmap;
  submitProblem: ProblemHistory;
  submitTest: TestResult;
  updateProfile: User;
  upsertLearningProfile: LearningProfile;
  upsertTree: Tree;
  waterTree: Tree;
};


export type MutationCreateProblemArgs = {
  input: CreateProblemInput;
};


export type MutationCreateProblemAttemptArgs = {
  input: CreateProblemAttemptInput;
};


export type MutationCreateUserArgs = {
  input: CreateUserInput;
};


export type MutationGenerateRoadmapArgs = {
  targetGoal: Scalars['String']['input'];
};


export type MutationSubmitProblemArgs = {
  input: SubmitProblemInput;
};


export type MutationSubmitTestArgs = {
  input: SubmitTestInput;
};


export type MutationUpdateProfileArgs = {
  input: UpdateProfileInput;
};


export type MutationUpsertLearningProfileArgs = {
  input: UpsertLearningProfileInput;
};


export type MutationUpsertTreeArgs = {
  input: UpsertTreeInput;
};


export type MutationWaterTreeArgs = {
  amount: Scalars['Int']['input'];
};

export type Problem = {
  __typename?: 'Problem';
  content: Scalars['String']['output'];
  createdAt: Scalars['String']['output'];
  explanation?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  recommendedMode?: Maybe<Scalars['String']['output']>;
  title: Scalars['String']['output'];
  updatedAt: Scalars['String']['output'];
  userId: Scalars['ID']['output'];
};

export type ProblemAttempt = {
  __typename?: 'ProblemAttempt';
  answer: Scalars['String']['output'];
  createdAt: Scalars['String']['output'];
  feedback?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  isCorrect?: Maybe<Scalars['Boolean']['output']>;
  problemId: Scalars['ID']['output'];
  userId: Scalars['ID']['output'];
};

export type ProblemHistory = {
  __typename?: 'ProblemHistory';
  aiExplanation?: Maybe<Scalars['String']['output']>;
  createdAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['ID']['output'];
  imageUrl?: Maybe<Scalars['String']['output']>;
  mediaUrl?: Maybe<Scalars['String']['output']>;
  reinforcementTest?: Maybe<Test>;
  studentId: Scalars['String']['output'];
  userQuestion?: Maybe<Scalars['String']['output']>;
};

export type Query = {
  __typename?: 'Query';
  _empty?: Maybe<Scalars['String']['output']>;
  learningProfile?: Maybe<LearningProfile>;
  me?: Maybe<User>;
  myActiveRoadmap?: Maybe<Roadmap>;
  myProblemHistory: Array<ProblemHistory>;
  problem?: Maybe<Problem>;
  problemAttempts: Array<ProblemAttempt>;
  problems: Array<Problem>;
  tree?: Maybe<Tree>;
  user?: Maybe<User>;
  userAttempts: Array<ProblemAttempt>;
  userByEmail?: Maybe<User>;
  users: Array<User>;
};


export type QueryLearningProfileArgs = {
  userId: Scalars['ID']['input'];
};


export type QueryProblemArgs = {
  id: Scalars['ID']['input'];
};


export type QueryProblemAttemptsArgs = {
  problemId: Scalars['ID']['input'];
};


export type QueryProblemsArgs = {
  userId: Scalars['ID']['input'];
};


export type QueryTreeArgs = {
  userId: Scalars['ID']['input'];
};


export type QueryUserArgs = {
  id: Scalars['ID']['input'];
};


export type QueryUserAttemptsArgs = {
  userId: Scalars['ID']['input'];
};


export type QueryUserByEmailArgs = {
  email: Scalars['String']['input'];
};

export type Roadmap = {
  __typename?: 'Roadmap';
  createdAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['ID']['output'];
  status: RoadmapStatus;
  stepsData: Scalars['JSON']['output'];
  studentId: Scalars['String']['output'];
  targetGoal: Scalars['String']['output'];
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export enum RoadmapStatus {
  Active = 'active',
  Completed = 'completed'
}

export enum Role {
  Student = 'student',
  Teacher = 'teacher'
}

export type SubmitProblemInput = {
  imageUrl?: InputMaybe<Scalars['String']['input']>;
  question?: InputMaybe<Scalars['String']['input']>;
};

export type SubmitTestInput = {
  answersData: Scalars['String']['input'];
  testId: Scalars['ID']['input'];
};

export type Test = {
  __typename?: 'Test';
  createdAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['ID']['output'];
  questionsData?: Maybe<Scalars['JSON']['output']>;
  score?: Maybe<Scalars['Int']['output']>;
  studentId: Scalars['String']['output'];
  type: TestType;
};

export type TestResult = {
  __typename?: 'TestResult';
  earnedWaterDrops: Scalars['Int']['output'];
  test: Test;
};

export enum TestType {
  Mbti = 'mbti',
  Placement = 'placement',
  Reinforcement = 'reinforcement'
}

export type Tree = {
  __typename?: 'Tree';
  createdAt?: Maybe<Scalars['DateTime']['output']>;
  experience: Scalars['Int']['output'];
  id: Scalars['ID']['output'];
  level: Scalars['Int']['output'];
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type UpdateProfileInput = {
  grade?: InputMaybe<Scalars['Int']['input']>;
  mbti?: InputMaybe<Scalars['String']['input']>;
  nickname?: InputMaybe<Scalars['String']['input']>;
};

export type UpsertLearningProfileInput = {
  mbtiType?: InputMaybe<Scalars['String']['input']>;
  preferredMode?: InputMaybe<Scalars['String']['input']>;
  userId: Scalars['ID']['input'];
};

export type UpsertTreeInput = {
  experience?: InputMaybe<Scalars['Int']['input']>;
  level: Scalars['Int']['input'];
  userId: Scalars['ID']['input'];
};

export type User = {
  __typename?: 'User';
  createdAt?: Maybe<Scalars['DateTime']['output']>;
  currentLevel?: Maybe<Scalars['String']['output']>;
  email: Scalars['String']['output'];
  firstName?: Maybe<Scalars['String']['output']>;
  grade?: Maybe<Scalars['Int']['output']>;
  id: Scalars['ID']['output'];
  mbti?: Maybe<Scalars['String']['output']>;
  nickname?: Maybe<Scalars['String']['output']>;
  problemHistories: Array<ProblemHistory>;
  roadmaps: Array<Roadmap>;
  role: Role;
  tree?: Maybe<Tree>;
  waterDrops: Scalars['Int']['output'];
};



export type ResolverTypeWrapper<T> = Promise<T> | T;

export type Resolver<TResult, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = ResolverFn<TResult, TParent, TContext, TArgs>;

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

export type SubscriptionResolver<TResult, TKey extends string, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = Record<PropertyKey, never>, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;





/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  CreateProblemAttemptInput: CreateProblemAttemptInput;
  CreateProblemInput: CreateProblemInput;
  CreateUserInput: CreateUserInput;
  DateTime: ResolverTypeWrapper<Scalars['DateTime']['output']>;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  JSON: ResolverTypeWrapper<Scalars['JSON']['output']>;
  LearningProfile: ResolverTypeWrapper<LearningProfile>;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Problem: ResolverTypeWrapper<Problem>;
  ProblemAttempt: ResolverTypeWrapper<ProblemAttempt>;
  ProblemHistory: ResolverTypeWrapper<ProblemHistory>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Roadmap: ResolverTypeWrapper<Roadmap>;
  RoadmapStatus: RoadmapStatus;
  Role: Role;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  SubmitProblemInput: SubmitProblemInput;
  SubmitTestInput: SubmitTestInput;
  Test: ResolverTypeWrapper<Test>;
  TestResult: ResolverTypeWrapper<TestResult>;
  TestType: TestType;
  Tree: ResolverTypeWrapper<Tree>;
  UpdateProfileInput: UpdateProfileInput;
  UpsertLearningProfileInput: UpsertLearningProfileInput;
  User: ResolverTypeWrapper<User>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  Boolean: Scalars['Boolean']['output'];
  CreateProblemAttemptInput: CreateProblemAttemptInput;
  CreateProblemInput: CreateProblemInput;
  CreateUserInput: CreateUserInput;
  DateTime: Scalars['DateTime']['output'];
  ID: Scalars['ID']['output'];
  Int: Scalars['Int']['output'];
  JSON: Scalars['JSON']['output'];
  LearningProfile: LearningProfile;
  Mutation: Record<PropertyKey, never>;
  Problem: Problem;
  ProblemAttempt: ProblemAttempt;
  ProblemHistory: ProblemHistory;
  Query: Record<PropertyKey, never>;
  Roadmap: Roadmap;
  String: Scalars['String']['output'];
  SubmitProblemInput: SubmitProblemInput;
  SubmitTestInput: SubmitTestInput;
  Test: Test;
  TestResult: TestResult;
  Tree: Tree;
  UpdateProfileInput: UpdateProfileInput;
  UpsertLearningProfileInput: UpsertLearningProfileInput;
  User: User;
};

export interface DateTimeScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['DateTime'], any> {
  name: 'DateTime';
}

export interface JsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['JSON'], any> {
  name: 'JSON';
}

export type LearningProfileResolvers<ContextType = any, ParentType extends ResolversParentTypes['LearningProfile'] = ResolversParentTypes['LearningProfile']> = {
  createdAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  mbtiType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  preferredMode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
};

export type MutationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  _empty?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createProblem?: Resolver<ResolversTypes['Problem'], ParentType, ContextType, RequireFields<MutationCreateProblemArgs, 'input'>>;
  createProblemAttempt?: Resolver<ResolversTypes['ProblemAttempt'], ParentType, ContextType, RequireFields<MutationCreateProblemAttemptArgs, 'input'>>;
  createUser?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationCreateUserArgs, 'input'>>;
  generateRoadmap?: Resolver<ResolversTypes['Roadmap'], ParentType, ContextType, RequireFields<MutationGenerateRoadmapArgs, 'targetGoal'>>;
  submitProblem?: Resolver<ResolversTypes['ProblemHistory'], ParentType, ContextType, RequireFields<MutationSubmitProblemArgs, 'input'>>;
  submitTest?: Resolver<ResolversTypes['TestResult'], ParentType, ContextType, RequireFields<MutationSubmitTestArgs, 'input'>>;
  updateProfile?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationUpdateProfileArgs, 'input'>>;
  upsertLearningProfile?: Resolver<ResolversTypes['LearningProfile'], ParentType, ContextType, RequireFields<MutationUpsertLearningProfileArgs, 'input'>>;
  upsertTree?: Resolver<ResolversTypes['Tree'], ParentType, ContextType, RequireFields<MutationUpsertTreeArgs, 'input'>>;
  waterTree?: Resolver<ResolversTypes['Tree'], ParentType, ContextType, RequireFields<MutationWaterTreeArgs, 'amount'>>;
};

export type ProblemResolvers<ContextType = any, ParentType extends ResolversParentTypes['Problem'] = ResolversParentTypes['Problem']> = {
  content?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  explanation?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  recommendedMode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
};

export type ProblemAttemptResolvers<ContextType = any, ParentType extends ResolversParentTypes['ProblemAttempt'] = ResolversParentTypes['ProblemAttempt']> = {
  answer?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  feedback?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  isCorrect?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  problemId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
};

export type ProblemHistoryResolvers<ContextType = any, ParentType extends ResolversParentTypes['ProblemHistory'] = ResolversParentTypes['ProblemHistory']> = {
  aiExplanation?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  imageUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mediaUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reinforcementTest?: Resolver<Maybe<ResolversTypes['Test']>, ParentType, ContextType>;
  studentId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  userQuestion?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  _empty?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  learningProfile?: Resolver<Maybe<ResolversTypes['LearningProfile']>, ParentType, ContextType, RequireFields<QueryLearningProfileArgs, 'userId'>>;
  me?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  myActiveRoadmap?: Resolver<Maybe<ResolversTypes['Roadmap']>, ParentType, ContextType>;
  myProblemHistory?: Resolver<Array<ResolversTypes['ProblemHistory']>, ParentType, ContextType>;
  problem?: Resolver<Maybe<ResolversTypes['Problem']>, ParentType, ContextType, RequireFields<QueryProblemArgs, 'id'>>;
  problemAttempts?: Resolver<Array<ResolversTypes['ProblemAttempt']>, ParentType, ContextType, RequireFields<QueryProblemAttemptsArgs, 'problemId'>>;
  problems?: Resolver<Array<ResolversTypes['Problem']>, ParentType, ContextType, RequireFields<QueryProblemsArgs, 'userId'>>;
  tree?: Resolver<Maybe<ResolversTypes['Tree']>, ParentType, ContextType, RequireFields<QueryTreeArgs, 'userId'>>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<QueryUserArgs, 'id'>>;
  userAttempts?: Resolver<Array<ResolversTypes['ProblemAttempt']>, ParentType, ContextType, RequireFields<QueryUserAttemptsArgs, 'userId'>>;
  userByEmail?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<QueryUserByEmailArgs, 'email'>>;
  users?: Resolver<Array<ResolversTypes['User']>, ParentType, ContextType>;
};

export type RoadmapResolvers<ContextType = any, ParentType extends ResolversParentTypes['Roadmap'] = ResolversParentTypes['Roadmap']> = {
  createdAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['RoadmapStatus'], ParentType, ContextType>;
  stepsData?: Resolver<ResolversTypes['JSON'], ParentType, ContextType>;
  studentId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  targetGoal?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
};

export type TestResolvers<ContextType = any, ParentType extends ResolversParentTypes['Test'] = ResolversParentTypes['Test']> = {
  createdAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  questionsData?: Resolver<Maybe<ResolversTypes['JSON']>, ParentType, ContextType>;
  score?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  studentId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['TestType'], ParentType, ContextType>;
};

export type TestResultResolvers<ContextType = any, ParentType extends ResolversParentTypes['TestResult'] = ResolversParentTypes['TestResult']> = {
  earnedWaterDrops?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  test?: Resolver<ResolversTypes['Test'], ParentType, ContextType>;
};

export type TreeResolvers<ContextType = any, ParentType extends ResolversParentTypes['Tree'] = ResolversParentTypes['Tree']> = {
  createdAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  experience?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  level?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  updatedAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
};

export type UserResolvers<ContextType = any, ParentType extends ResolversParentTypes['User'] = ResolversParentTypes['User']> = {
  createdAt?: Resolver<Maybe<ResolversTypes['DateTime']>, ParentType, ContextType>;
  currentLevel?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  email?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  firstName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  grade?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  mbti?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  nickname?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  problemHistories?: Resolver<Array<ResolversTypes['ProblemHistory']>, ParentType, ContextType>;
  roadmaps?: Resolver<Array<ResolversTypes['Roadmap']>, ParentType, ContextType>;
  role?: Resolver<ResolversTypes['Role'], ParentType, ContextType>;
  tree?: Resolver<Maybe<ResolversTypes['Tree']>, ParentType, ContextType>;
  waterDrops?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type Resolvers<ContextType = any> = {
  DateTime?: GraphQLScalarType;
  JSON?: GraphQLScalarType;
  LearningProfile?: LearningProfileResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  Problem?: ProblemResolvers<ContextType>;
  ProblemAttempt?: ProblemAttemptResolvers<ContextType>;
  ProblemHistory?: ProblemHistoryResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  Roadmap?: RoadmapResolvers<ContextType>;
  Test?: TestResolvers<ContextType>;
  TestResult?: TestResultResolvers<ContextType>;
  Tree?: TreeResolvers<ContextType>;
  User?: UserResolvers<ContextType>;
};
