/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
import { QUIZ_QUESTIONS_MN } from "./quiz-data";

export function calculateMbtiType(answers) {
  const scores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };

  QUIZ_QUESTIONS_MN.forEach((question, index) => {
    const value = (answers[index] ?? 0) * (question.sign || 1);

    if (question.d === "EI") {
      if (value >= 0) scores.E += Math.abs(value);
      else scores.I += Math.abs(value);
    }

    if (question.d === "SN") {
      if (value >= 0) scores.N += Math.abs(value);
      else scores.S += Math.abs(value);
    }

    if (question.d === "TF") {
      if (value >= 0) scores.F += Math.abs(value);
      else scores.T += Math.abs(value);
    }

    if (question.d === "JP") {
      if (value >= 0) scores.P += Math.abs(value);
      else scores.J += Math.abs(value);
    }
  });

  return (
    (scores.E >= scores.I ? "E" : "I") +
    (scores.S >= scores.N ? "S" : "N") +
    (scores.T >= scores.F ? "T" : "F") +
    (scores.J >= scores.P ? "J" : "P")
  );
}
