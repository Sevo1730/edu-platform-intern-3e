import 'dotenv/config';
import { seedQuestions } from '../src/utils/generateQuiz';
async function main() {
  console.log('Seeding 50 questions...');
  await seedQuestions();
  console.log(' Done! Check your DB.');
}

main().catch(console.error);
