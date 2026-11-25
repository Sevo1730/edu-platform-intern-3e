import { userMutation } from './createuser';
import { quizMutation } from './quiz';
import { logbookMutation } from './logbook';
import { avatarMutation } from './avatar';
export const Mutation = {
  ...quizMutation,
  ...userMutation,
  ...logbookMutation,
  ...avatarMutation,
};
