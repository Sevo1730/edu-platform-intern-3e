import { getQuestionsForBattle } from '@/utils/generateQuiz';

export const quizMutation = {
  generateQuiz: async () => {
    const result = await getQuestionsForBattle();
    return result ?? [];
  },
};
