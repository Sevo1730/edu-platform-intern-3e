import { mergeTypeDefs } from '@graphql-tools/merge';
import { baseTypeDefs } from './base';
import { historyTypeDefs } from './history';
import { learningProfileTypeDefs } from './learning-profile';
import { problemAttemptTypeDefs } from './problem-attempt';
import { problemTypeDefs } from './problem';
import { roadmapTypeDefs } from './roadmap';
import { testTypeDefs } from './test';
import { userTypeDefs } from './user';

export const typeDefs = mergeTypeDefs([
  baseTypeDefs,
  userTypeDefs,
  learningProfileTypeDefs,
  problemTypeDefs,
  problemAttemptTypeDefs,
  testTypeDefs,
  roadmapTypeDefs,
  historyTypeDefs,
]);
