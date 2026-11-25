/* eslint-disable */
import * as types from './graphql';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
  'mutation AddLesson($teacherId: ID!, $title: String!, $description: String!, $type: String!, $label: String!, $url: String!) {\n  addLesson(\n    teacherId: $teacherId\n    title: $title\n    description: $description\n    type: $type\n    label: $label\n    url: $url\n  ) {\n    id\n    title\n    type\n    url\n  }\n}': typeof types.AddLessonDocument;
  'query GetLessons($teacherId: ID!) {\n  lessons(teacherId: $teacherId) {\n    id\n    teacherId\n    title\n    description\n    type\n    label\n    url\n  }\n}': typeof types.GetLessonsDocument;
  'mutation AddCourse($title: String!, $description: String!) {\n  addCourse(title: $title, description: $description) {\n    id\n    title\n    description\n    published\n  }\n}': typeof types.AddCourseDocument;
  'mutation DeleteCourse($id: ID!) {\n  deleteCourse(id: $id)\n}': typeof types.DeleteCourseDocument;
  'query GetCourses {\n  courses {\n    id\n    title\n    description\n    published\n  }\n}': typeof types.GetCoursesDocument;
};
const documents: Documents = {
  'mutation AddLesson($teacherId: ID!, $title: String!, $description: String!, $type: String!, $label: String!, $url: String!) {\n  addLesson(\n    teacherId: $teacherId\n    title: $title\n    description: $description\n    type: $type\n    label: $label\n    url: $url\n  ) {\n    id\n    title\n    type\n    url\n  }\n}':
    types.AddLessonDocument,
  'query GetLessons($teacherId: ID!) {\n  lessons(teacherId: $teacherId) {\n    id\n    teacherId\n    title\n    description\n    type\n    label\n    url\n  }\n}':
    types.GetLessonsDocument,
  'mutation AddCourse($title: String!, $description: String!) {\n  addCourse(title: $title, description: $description) {\n    id\n    title\n    description\n    published\n  }\n}':
    types.AddCourseDocument,
  'mutation DeleteCourse($id: ID!) {\n  deleteCourse(id: $id)\n}':
    types.DeleteCourseDocument,
  'query GetCourses {\n  courses {\n    id\n    title\n    description\n    published\n  }\n}':
    types.GetCoursesDocument,
};

/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = gql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function gql(source: string): unknown;

/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(
  source: 'mutation AddLesson($teacherId: ID!, $title: String!, $description: String!, $type: String!, $label: String!, $url: String!) {\n  addLesson(\n    teacherId: $teacherId\n    title: $title\n    description: $description\n    type: $type\n    label: $label\n    url: $url\n  ) {\n    id\n    title\n    type\n    url\n  }\n}',
): (typeof documents)['mutation AddLesson($teacherId: ID!, $title: String!, $description: String!, $type: String!, $label: String!, $url: String!) {\n  addLesson(\n    teacherId: $teacherId\n    title: $title\n    description: $description\n    type: $type\n    label: $label\n    url: $url\n  ) {\n    id\n    title\n    type\n    url\n  }\n}'];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(
  source: 'query GetLessons($teacherId: ID!) {\n  lessons(teacherId: $teacherId) {\n    id\n    teacherId\n    title\n    description\n    type\n    label\n    url\n  }\n}',
): (typeof documents)['query GetLessons($teacherId: ID!) {\n  lessons(teacherId: $teacherId) {\n    id\n    teacherId\n    title\n    description\n    type\n    label\n    url\n  }\n}'];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(
  source: 'mutation AddCourse($title: String!, $description: String!) {\n  addCourse(title: $title, description: $description) {\n    id\n    title\n    description\n    published\n  }\n}',
): (typeof documents)['mutation AddCourse($title: String!, $description: String!) {\n  addCourse(title: $title, description: $description) {\n    id\n    title\n    description\n    published\n  }\n}'];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(
  source: 'mutation DeleteCourse($id: ID!) {\n  deleteCourse(id: $id)\n}',
): (typeof documents)['mutation DeleteCourse($id: ID!) {\n  deleteCourse(id: $id)\n}'];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(
  source: 'query GetCourses {\n  courses {\n    id\n    title\n    description\n    published\n  }\n}',
): (typeof documents)['query GetCourses {\n  courses {\n    id\n    title\n    description\n    published\n  }\n}'];

export function gql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> =
  TDocumentNode extends DocumentNode<infer TType, any> ? TType : never;
