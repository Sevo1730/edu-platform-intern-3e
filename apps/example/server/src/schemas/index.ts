import { mergeTypeDefs } from '@graphql-tools/merge';
import { authorTypdefs } from './author.schema';
import { bookTypdefs } from './book.schema';

export const typeDefs = mergeTypeDefs([bookTypdefs, authorTypdefs]);
