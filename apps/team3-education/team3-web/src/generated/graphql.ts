import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
const defaultOptions = {} as const;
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
  generateQuiz: Array<Question>;
  saveBattleResult: Battle;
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


export type MutationSaveBattleResultArgs = {
  battleId: Scalars['ID']['input'];
  winnerId: Scalars['ID']['input'];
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

export type CreateUserMutationVariables = Exact<{
  name: Scalars['String']['input'];
}>;


export type CreateUserMutation = { __typename?: 'Mutation', createUser: { __typename?: 'User', id: string, name: string, rank: string, xp: number, coins: number } };

export type GenerateQuizMutationVariables = Exact<{ [key: string]: never; }>;


export type GenerateQuizMutation = { __typename?: 'Mutation', generateQuiz: Array<{ __typename?: 'Question', id: string, question: string, optionA: string, optionB: string, optionC?: string | null, optionD?: string | null, correctAnswer: string }> };


export const CreateUserDocument = gql`
    mutation CreateUser($name: String!) {
  createUser(name: $name) {
    id
    name
    rank
    xp
    coins
  }
}
    `;
export type CreateUserMutationFn = Apollo.MutationFunction<CreateUserMutation, CreateUserMutationVariables>;

/**
 * __useCreateUserMutation__
 *
 * To run a mutation, you first call `useCreateUserMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateUserMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createUserMutation, { data, loading, error }] = useCreateUserMutation({
 *   variables: {
 *      name: // value for 'name'
 *   },
 * });
 */
export function useCreateUserMutation(baseOptions?: Apollo.MutationHookOptions<CreateUserMutation, CreateUserMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreateUserMutation, CreateUserMutationVariables>(CreateUserDocument, options);
      }
export type CreateUserMutationHookResult = ReturnType<typeof useCreateUserMutation>;
export type CreateUserMutationResult = Apollo.MutationResult<CreateUserMutation>;
export type CreateUserMutationOptions = Apollo.BaseMutationOptions<CreateUserMutation, CreateUserMutationVariables>;
export const GenerateQuizDocument = gql`
    mutation GenerateQuiz {
  generateQuiz {
    id
    question
    optionA
    optionB
    optionC
    optionD
    correctAnswer
  }
}
    `;
export type GenerateQuizMutationFn = Apollo.MutationFunction<GenerateQuizMutation, GenerateQuizMutationVariables>;

/**
 * __useGenerateQuizMutation__
 *
 * To run a mutation, you first call `useGenerateQuizMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useGenerateQuizMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [generateQuizMutation, { data, loading, error }] = useGenerateQuizMutation({
 *   variables: {
 *   },
 * });
 */
export function useGenerateQuizMutation(baseOptions?: Apollo.MutationHookOptions<GenerateQuizMutation, GenerateQuizMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<GenerateQuizMutation, GenerateQuizMutationVariables>(GenerateQuizDocument, options);
      }
export type GenerateQuizMutationHookResult = ReturnType<typeof useGenerateQuizMutation>;
export type GenerateQuizMutationResult = Apollo.MutationResult<GenerateQuizMutation>;
export type GenerateQuizMutationOptions = Apollo.BaseMutationOptions<GenerateQuizMutation, GenerateQuizMutationVariables>;