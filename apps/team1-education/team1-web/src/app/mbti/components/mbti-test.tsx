'use client';

import { useMemo, useState } from 'react';
import {
  MbtiAnswer,
  MbtiAnswerValue,
  mbtiAnswerOptions,
  mbtiTestQuestions,
} from './mbti-test-questions';

type MbtiApiResponse = {
  message?: string;
  error?: string;
};

export const MbtiTest = () => {
  const [answers, setAnswers] = useState<MbtiAnswer[]>([]);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const currentQuestion = mbtiTestQuestions[answers.length];
  const isFinished = answers.length === mbtiTestQuestions.length;
  const progress = useMemo(
    () => Math.round((answers.length / mbtiTestQuestions.length) * 100),
    [answers.length],
  );

  const runMbtiApi = async (nextAnswers: MbtiAnswer[]) => {
    const response = await fetch('/api/mbti', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers: nextAnswers }),
    });
    const data = (await response.json()) as MbtiApiResponse;

    if (!response.ok) {
      throw new Error(data.error || 'MBTI API дуудах үед алдаа гарлаа.');
    }

    return data.message || '';
  };

  const handleAnswer = async (value: MbtiAnswerValue) => {
    if (!currentQuestion || isLoading) return;

    const nextAnswers = [
      ...answers,
      {
        questionId: currentQuestion.id,
        question: currentQuestion.text,
        value,
      },
    ];

    setAnswers(nextAnswers);
    setError('');

    if (nextAnswers.length !== mbtiTestQuestions.length) return;

    setIsLoading(true);
    try {
      setResult(await runMbtiApi(nextAnswers));
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : 'Алдаа гарлаа.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    if (isLoading) return;
    setAnswers((current) => current.slice(0, -1));
    setResult('');
    setError('');
  };

  const handleRestart = () => {
    setAnswers([]);
    setResult('');
    setError('');
  };

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-950">MBTI тест</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Хариулт бүрийг -2-с 2 хүртэл зөвшөөрөх түвшнээр сонгоно.
        </p>
      </div>

      <div className="rounded-lg border border-zinc-200 bg-white p-4">
        <div className="mb-4 h-2 overflow-hidden rounded-full bg-zinc-100">
          <div
            className="h-full bg-zinc-950 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mb-6 flex items-center justify-between text-sm text-zinc-500">
          <span>
            {answers.length}/{mbtiTestQuestions.length}
          </span>
          <span>{progress}%</span>
        </div>

        {!isFinished && currentQuestion && (
          <div className="space-y-5">
            <p className="text-lg font-medium leading-7 text-zinc-950">
              {currentQuestion.text}
            </p>

            <div className="grid gap-2 sm:grid-cols-5">
              {mbtiAnswerOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleAnswer(option.value)}
                  className="rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-800 hover:border-zinc-950 hover:bg-zinc-50"
                >
                  <span className="block text-base font-semibold">
                    {option.value}
                  </span>
                  <span className="block text-xs">{option.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {isFinished && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-zinc-950">Үр дүн</h2>
            {isLoading && (
              <p className="text-sm text-zinc-500">Тооцож байна...</p>
            )}
            {result && (
              <p className="whitespace-pre-wrap text-sm leading-6 text-zinc-800">
                {result}
              </p>
            )}
          </div>
        )}

        {error && (
          <p className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-6 flex gap-2">
          <button
            type="button"
            onClick={handleBack}
            disabled={!answers.length || isLoading}
            className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Буцах
          </button>
          <button
            type="button"
            onClick={handleRestart}
            disabled={isLoading}
            className="rounded-md bg-zinc-950 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Дахин эхлэх
          </button>
        </div>
      </div>
    </section>
  );
};

export const mbtiTest = MbtiTest;
