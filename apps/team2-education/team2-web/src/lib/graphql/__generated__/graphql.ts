/* eslint-disable */
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = {
  [K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]: Maybe<T[SubKey]>;
};
export type MakeEmpty<
  T extends { [key: string]: unknown },
  K extends keyof T,
> = { [_ in K]?: never };
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never;
    };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
};

export type ChatMessage = {
  __typename?: 'ChatMessage';
  content: Scalars['String']['output'];
  createdAt: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  role: Scalars['String']['output'];
  sessionId: Scalars['ID']['output'];
};

export type ChatSession = {
  __typename?: 'ChatSession';
  createdAt: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  studentId: Scalars['ID']['output'];
  teacherId: Scalars['ID']['output'];
};

export type CommunityMessage = {
  __typename?: 'CommunityMessage';
  createdAt: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  teacherId: Scalars['ID']['output'];
  text: Scalars['String']['output'];
  userId: Scalars['ID']['output'];
  userName: Scalars['String']['output'];
};

export type Course = {
  __typename?: 'Course';
  description: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  published: Scalars['Boolean']['output'];
  title: Scalars['String']['output'];
};

export type Enrollment = {
  __typename?: 'Enrollment';
  id: Scalars['ID']['output'];
  progress: Scalars['Int']['output'];
  studentId: Scalars['ID']['output'];
  teacherId: Scalars['ID']['output'];
};

export type Lesson = {
  __typename?: 'Lesson';
  description: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  label: Scalars['String']['output'];
  teacherId: Scalars['ID']['output'];
  title: Scalars['String']['output'];
  type: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

export type Mutation = {
  __typename?: 'Mutation';
  addCommunityMessage: CommunityMessage;
  addCourse: Course;
  addLesson: Lesson;
  addReview: Review;
  createTeacher: Teacher;
  createUser: User;
  deleteCourse: Scalars['Boolean']['output'];
  deleteLesson: Scalars['Boolean']['output'];
  enroll: Enrollment;
  generateQuiz: Quiz;
  sendChatMessage: ChatMessage;
  submitQuizAttempt: QuizAttempt;
  unenroll: Scalars['Boolean']['output'];
  updateProgress: Enrollment;
};

export type MutationAddCommunityMessageArgs = {
  teacherId: Scalars['ID']['input'];
  text: Scalars['String']['input'];
  userId: Scalars['ID']['input'];
};

export type MutationAddCourseArgs = {
  description: Scalars['String']['input'];
  title: Scalars['String']['input'];
};

export type MutationAddLessonArgs = {
  description: Scalars['String']['input'];
  label: Scalars['String']['input'];
  teacherId: Scalars['ID']['input'];
  title: Scalars['String']['input'];
  type: Scalars['String']['input'];
  url: Scalars['String']['input'];
};

export type MutationAddReviewArgs = {
  rating: Scalars['Int']['input'];
  studentId: Scalars['ID']['input'];
  teacherId: Scalars['ID']['input'];
  text: Scalars['String']['input'];
};

export type MutationCreateTeacherArgs = {
  bio: Scalars['String']['input'];
  color?: InputMaybe<Scalars['String']['input']>;
  subject: Scalars['String']['input'];
  userId: Scalars['ID']['input'];
};

export type MutationCreateUserArgs = {
  email: Scalars['String']['input'];
  name: Scalars['String']['input'];
  password: Scalars['String']['input'];
  role?: InputMaybe<Scalars['String']['input']>;
};

export type MutationDeleteCourseArgs = {
  id: Scalars['ID']['input'];
};

export type MutationDeleteLessonArgs = {
  id: Scalars['ID']['input'];
};

export type MutationEnrollArgs = {
  studentId: Scalars['ID']['input'];
  teacherId: Scalars['ID']['input'];
};

export type MutationGenerateQuizArgs = {
  label: Scalars['String']['input'];
  teacherId: Scalars['ID']['input'];
};

export type MutationSendChatMessageArgs = {
  content: Scalars['String']['input'];
  studentId: Scalars['ID']['input'];
  teacherId: Scalars['ID']['input'];
};

export type MutationSubmitQuizAttemptArgs = {
  answers: Scalars['String']['input'];
  quizId: Scalars['ID']['input'];
  studentId: Scalars['ID']['input'];
};

export type MutationUnenrollArgs = {
  studentId: Scalars['ID']['input'];
  teacherId: Scalars['ID']['input'];
};

export type MutationUpdateProgressArgs = {
  progress: Scalars['Int']['input'];
  studentId: Scalars['ID']['input'];
  teacherId: Scalars['ID']['input'];
};

export type Query = {
  __typename?: 'Query';
  chatMessages: Array<ChatMessage>;
  chatSession?: Maybe<ChatSession>;
  communityMessages: Array<CommunityMessage>;
  course?: Maybe<Course>;
  courses: Array<Course>;
  enrollments: Array<Enrollment>;
  lessons: Array<Lesson>;
  me?: Maybe<User>;
  quiz?: Maybe<Quiz>;
  quizAttempts: Array<QuizAttempt>;
  reviews: Array<Review>;
  teacher?: Maybe<Teacher>;
  teachers: Array<Teacher>;
};

export type QueryChatMessagesArgs = {
  sessionId: Scalars['ID']['input'];
};

export type QueryChatSessionArgs = {
  studentId: Scalars['ID']['input'];
  teacherId: Scalars['ID']['input'];
};

export type QueryCommunityMessagesArgs = {
  teacherId: Scalars['ID']['input'];
};

export type QueryCourseArgs = {
  id: Scalars['ID']['input'];
};

export type QueryEnrollmentsArgs = {
  studentId: Scalars['ID']['input'];
};

export type QueryLessonsArgs = {
  teacherId: Scalars['ID']['input'];
};

export type QueryMeArgs = {
  id: Scalars['ID']['input'];
};

export type QueryQuizArgs = {
  label: Scalars['String']['input'];
  teacherId: Scalars['ID']['input'];
};

export type QueryQuizAttemptsArgs = {
  quizId: Scalars['ID']['input'];
  studentId: Scalars['ID']['input'];
};

export type QueryReviewsArgs = {
  teacherId: Scalars['ID']['input'];
};

export type QueryTeacherArgs = {
  id: Scalars['ID']['input'];
};

export type Quiz = {
  __typename?: 'Quiz';
  createdAt: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  label: Scalars['String']['output'];
  questions: Array<QuizQuestion>;
  teacherId: Scalars['ID']['output'];
  title: Scalars['String']['output'];
};

export type QuizAttempt = {
  __typename?: 'QuizAttempt';
  answers: Scalars['String']['output'];
  completedAt: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  quizId: Scalars['ID']['output'];
  score: Scalars['Int']['output'];
  studentId: Scalars['ID']['output'];
};

export type QuizQuestion = {
  __typename?: 'QuizQuestion';
  correctAnswer: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  options: Array<Scalars['String']['output']>;
  question: Scalars['String']['output'];
  quizId: Scalars['ID']['output'];
};

export type Review = {
  __typename?: 'Review';
  createdAt: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  rating: Scalars['Int']['output'];
  studentId: Scalars['ID']['output'];
  studentName: Scalars['String']['output'];
  teacherId: Scalars['ID']['output'];
  text: Scalars['String']['output'];
};

export type Teacher = {
  __typename?: 'Teacher';
  avgRating: Scalars['Float']['output'];
  bio: Scalars['String']['output'];
  color: Scalars['String']['output'];
  email: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  lessons: Array<Lesson>;
  name: Scalars['String']['output'];
  subject: Scalars['String']['output'];
  subscriberCount: Scalars['Int']['output'];
};

export type User = {
  __typename?: 'User';
  email: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
  role: Scalars['String']['output'];
};

export type AddLessonMutationVariables = Exact<{
  teacherId: Scalars['ID']['input'];
  title: Scalars['String']['input'];
  description: Scalars['String']['input'];
  type: Scalars['String']['input'];
  label: Scalars['String']['input'];
  url: Scalars['String']['input'];
}>;

export type AddLessonMutation = {
  __typename?: 'Mutation';
  addLesson: {
    __typename?: 'Lesson';
    id: string;
    title: string;
    type: string;
    url: string;
  };
};

export type GetLessonsQueryVariables = Exact<{
  teacherId: Scalars['ID']['input'];
}>;

export type GetLessonsQuery = {
  __typename?: 'Query';
  lessons: Array<{
    __typename?: 'Lesson';
    id: string;
    teacherId: string;
    title: string;
    description: string;
    type: string;
    label: string;
    url: string;
  }>;
};

export type AddCourseMutationVariables = Exact<{
  title: Scalars['String']['input'];
  description: Scalars['String']['input'];
}>;

export type AddCourseMutation = {
  __typename?: 'Mutation';
  addCourse: {
    __typename?: 'Course';
    id: string;
    title: string;
    description: string;
    published: boolean;
  };
};

export type DeleteCourseMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;

export type DeleteCourseMutation = {
  __typename?: 'Mutation';
  deleteCourse: boolean;
};

export type GetCoursesQueryVariables = Exact<{ [key: string]: never }>;

export type GetCoursesQuery = {
  __typename?: 'Query';
  courses: Array<{
    __typename?: 'Course';
    id: string;
    title: string;
    description: string;
    published: boolean;
  }>;
};

export const AddLessonDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'AddLesson' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'teacherId' },
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } },
          },
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'title' },
          },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'NamedType',
              name: { kind: 'Name', value: 'String' },
            },
          },
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'description' },
          },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'NamedType',
              name: { kind: 'Name', value: 'String' },
            },
          },
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'type' } },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'NamedType',
              name: { kind: 'Name', value: 'String' },
            },
          },
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'label' },
          },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'NamedType',
              name: { kind: 'Name', value: 'String' },
            },
          },
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'url' } },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'NamedType',
              name: { kind: 'Name', value: 'String' },
            },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'addLesson' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'teacherId' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'teacherId' },
                },
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'title' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'title' },
                },
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'description' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'description' },
                },
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'type' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'type' },
                },
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'label' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'label' },
                },
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'url' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'url' },
                },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'title' } },
                { kind: 'Field', name: { kind: 'Name', value: 'type' } },
                { kind: 'Field', name: { kind: 'Name', value: 'url' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<AddLessonMutation, AddLessonMutationVariables>;
export const GetLessonsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'GetLessons' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'teacherId' },
          },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'lessons' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'teacherId' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'teacherId' },
                },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'teacherId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'title' } },
                { kind: 'Field', name: { kind: 'Name', value: 'description' } },
                { kind: 'Field', name: { kind: 'Name', value: 'type' } },
                { kind: 'Field', name: { kind: 'Name', value: 'label' } },
                { kind: 'Field', name: { kind: 'Name', value: 'url' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetLessonsQuery, GetLessonsQueryVariables>;
export const AddCourseDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'AddCourse' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'title' },
          },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'NamedType',
              name: { kind: 'Name', value: 'String' },
            },
          },
        },
        {
          kind: 'VariableDefinition',
          variable: {
            kind: 'Variable',
            name: { kind: 'Name', value: 'description' },
          },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'NamedType',
              name: { kind: 'Name', value: 'String' },
            },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'addCourse' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'title' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'title' },
                },
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'description' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'description' },
                },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'title' } },
                { kind: 'Field', name: { kind: 'Name', value: 'description' } },
                { kind: 'Field', name: { kind: 'Name', value: 'published' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<AddCourseMutation, AddCourseMutationVariables>;
export const DeleteCourseDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'DeleteCourse' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'deleteCourse' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: {
                  kind: 'Variable',
                  name: { kind: 'Name', value: 'id' },
                },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  DeleteCourseMutation,
  DeleteCourseMutationVariables
>;
export const GetCoursesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'GetCourses' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'courses' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'title' } },
                { kind: 'Field', name: { kind: 'Name', value: 'description' } },
                { kind: 'Field', name: { kind: 'Name', value: 'published' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetCoursesQuery, GetCoursesQueryVariables>;
