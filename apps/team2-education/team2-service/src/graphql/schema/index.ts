import { mergeTypeDefs } from '@graphql-tools/merge';
import { courseTypeDefs } from './course';
import { userTypeDefs } from './user';
import { teacherTypeDefs } from './teacher';
import { lessonTypeDefs } from './lesson';
import { enrollmentTypeDefs } from './enrollment';
import { reviewTypeDefs } from './review';
import { communityMessageTypeDefs } from './community-message';
import { chatTypeDefs } from './chat';
import { quizTypeDefs } from './quiz';

export const typeDefs = mergeTypeDefs([
  courseTypeDefs,
  userTypeDefs,
  teacherTypeDefs,
  lessonTypeDefs,
  enrollmentTypeDefs,
  reviewTypeDefs,
  communityMessageTypeDefs,
  chatTypeDefs,
  quizTypeDefs,
]);
