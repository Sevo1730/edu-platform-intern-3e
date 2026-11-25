import { mergeTypeDefs } from '@graphql-tools/merge';
import { todoTypeDefs } from './todo';
import { userTypeDefs } from './user';

export const typeDefs = mergeTypeDefs([todoTypeDefs, userTypeDefs]);
