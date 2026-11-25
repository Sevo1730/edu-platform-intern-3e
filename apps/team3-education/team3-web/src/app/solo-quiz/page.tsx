'use client';

import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';
import { SettingGroup } from './_components/SettingGroup';
import { QuizCard } from './_components/QuizCard';
import { ResultScreen } from './_components/ResultsScreen';
import { useSearchParams } from 'next/navigation';
import { snigletfont } from '../logbook/page';
import Glass from '../logbook/_parts/Glass';
import { pixel } from '../logbook/_parts/EyeBrow';
import SceneBG from '../logbook/_parts/SceneBG';
import { LoadingScreen } from '../_components/LoadingScreen';
const QUOTES = [
  '"Rome wasn\'t built in a day."',
  '"Champions keep playing."',
  '"Every expert was once a beginner."',
];
const SOLO_MISSION_TARGET = 3;
const SOLO_REWARD_XP = 25;

type SoloMissionState = {
  completed: number;
  claimed: boolean;
};

const defaultMissionState: SoloMissionState = {
  completed: 0,
  claimed: false,
};

const getTodayKey = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

async function callAI(prompt: string): Promise<string> {
  const res = await fetch('/api/solo-quiz', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? `Server error ${res.status}`);
  }
  const data = await res.json();
  return data.text ?? '';
}

type Q = { question: string; options: string[]; correct: string };
type Settings = {
  count: string;
  difficulty: string;
  style: string;
  time: string;
};

export function SetupView({
  onStart,
  initialNotes = '',
  mission,
}: {
  onStart: (qs: Q[], time: number) => void;
  initialNotes?: string;
  mission: SoloMissionState;
}) {
  const [notes, setNotes] = useState(initialNotes);
  const [cfg, setCfg] = useState<Settings>({
    count: '5',
    difficulty: 'Easy',
    style: 'MC',
    time: '20s',
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [status, setStatus] = useState('');

  const set = (k: keyof Settings) => (v: string) =>
    setCfg((p) => ({ ...p, [k]: v }));

  const generate = async () => {
    if (!notes.trim()) {
      setErr('Notes-ээ оруулна уу.');
      return;
    }
    setErr('');
    setStatus('AI-д холбогдож байна…');
    setLoading(true);
    const styleMap: Record<string, string> = {
      MC: 'multiple choice (4 options A B C D)',
      'True/False': 'true/false',
      Mixed: 'mix of MC and true/false',
    };
    const prompt = `Generate exactly ${cfg.count} ${cfg.difficulty.toLowerCase()} ${styleMap[cfg.style]} quiz questions from the notes below.\nRespond ONLY with a valid JSON array, no markdown, no explanation.\nEach item: {"question":"...","options":["...","...","...","..."],"correct":"..."}\n\nNotes:\n"""${notes}"""`;
    try {
      setStatus('Quiz үүсгэж байна…');
      const raw = await callAI(prompt);
      const qs: Q[] = JSON.parse(raw.replace(/```json|```/g, '').trim());
      onStart(qs, cfg.time === '∞' ? 9999 : parseInt(cfg.time));
    } catch (e: unknown) {
      setErr(
        e instanceof Error ? e.message : 'Алдаа гарлаа. Дахин оролдоно уу.',
      );
    } finally {
      setLoading(false);
      setStatus('');
    }
  };

  return (
    <Glass className="p-5">
      {/* Header */}
      <div className="mb-9 w-full">
        <div className="text-[#00e5cc] text-xs tracking-[3px] mb-2.5">
          • SOLO PLAY
        </div>
        <h1 className={`${pixel.className} text-2xl`}>
          Train yourself,{' '}
          <span className="text-[#ff6eb4]">level up faster.</span>
        </h1>
        <p className="text-[#888] text-sm m-0">
          Drop in any notes — our AI forges a quick quiz.{' '}
          <em className="text-[#ff6eb4]">
            "Smooth seas never made a skilled sailor."
          </em>
        </p>
      </div>

      {/* Two-column grid */}
      <div className="grid grid-cols-2 gap-6">
        {/* Left — Source */}
        <div className="bg-white/[0.04] border border-white/[0.08] rounded-2xl p-7">
          <div className="text-[#00e5cc] text-[11px] tracking-[3px] mb-[18px]">
            • CHOOSE YOUR SOURCE
          </div>

          <div className="flex gap-2 mb-3.5">
            <SceneBG />
            <span className="bg-[#ff6eb4] rounded-lg text-white px-[18px] py-[9px] text-sm">
              📄 Paste notes
            </span>
            <span className="bg-white/5 border border-white/10 rounded-lg text-[#888] px-[18px] py-[9px] text-sm">
              📓 From logbook
            </span>
          </div>

          <p className="text-[#666] text-[13px] mb-2.5">
            Paste your notes or textbook excerpt
          </p>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="The mitochondrion is a double-membrane organelle..."
            className={`w-full h-[200px] bg-white/5 border border-white/10 rounded-[10px] text-white text-sm p-[14px] resize-y font-mono box-border ${snigletfont.className}`}
          />

          {status && !err && (
            <p className="text-[#00e5cc] text-[13px] mt-2">⚙ {status}</p>
          )}
          {err && <p className="text-[#ff6b6b] text-[13px] mt-2">⚠ {err}</p>}
        </div>

        {/* Right — Settings */}
        <div className="bg-white/[0.04] border border-white/[0.08] rounded-2xl p-7">
          <div className="text-[#00e5cc] text-[11px] tracking-[3px] mb-[18px]">
            • QUIZ SETTINGS
          </div>

          <div className="mb-5 rounded-2xl border border-[#f5c518]/30 bg-[#f5c518]/10 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[#f5c518] text-[11px] tracking-[3px] mb-2">
                  • TODAY'S MISSION
                </div>
                <p className="m-0 text-sm text-white">
                  Play solo 3 times and earn {SOLO_REWARD_XP} EXP
                </p>
                <p className="mt-2 mb-0 text-xs text-[#ffe38a]">
                  {mission.claimed
                    ? 'Today reward claimed'
                    : `${mission.completed}/${SOLO_MISSION_TARGET} completed`}
                </p>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#f5c518]/40 bg-black/20 text-2xl">
                {mission.claimed ? '🎁' : '🎯'}
              </div>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/30">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#f5c518] to-[#ff9f43] transition-all duration-300"
                style={{
                  width: `${(mission.completed / SOLO_MISSION_TARGET) * 100}%`,
                }}
              />
            </div>
          </div>

          <SettingGroup
            label="QUESTIONS"
            options={['5', '10', '15', '20']}
            value={cfg.count}
            onChange={set('count')}
          />
          <SettingGroup
            label="DIFFICULTY"
            options={['Easy', 'Medium', 'Hard', 'Mixed']}
            value={cfg.difficulty}
            onChange={set('difficulty')}
          />
          <SettingGroup
            label="STYLE"
            options={['MC', 'True/False', 'Mixed']}
            value={cfg.style}
            onChange={set('style')}
          />
          <SettingGroup
            label="TIME PER Q"
            options={['10s', '20s', '30s', '∞']}
            value={cfg.time}
            onChange={set('time')}
          />

          <button
            onClick={generate}
            disabled={loading}
            className={`w-full py-[18px] bg-gradient-to-r from-[#ff6eb4] to-[#ff9f43] border-none rounded-xl text-white text-[17px] font-bold font-mono mt-2 mb-3.5 transition-opacity ${loading ? 'opacity-70 cursor-wait' : 'cursor-pointer'}`}
          >
            {loading ? `⚙ ${status}` : '⚙ Generate Quiz'}
          </button>

          <div className="bg-white/[0.04] border border-white/[0.08] rounded-lg px-3.5 py-[11px] text-[13px] text-[#888]">
            <span className="text-[#f5c518]">⚡</span>{' '}
            <strong>Solo XP stacks.</strong> Daily 500 XP cap resets at
            midnight.
          </div>
        </div>
      </div>
    </Glass>
  );
}

export function QuizView({
  questions,
  timePerQ,
  onExit,
  onComplete,
  bonusXp,
}: {
  questions: Q[];
  timePerQ: number;
  onExit: () => void;
  onComplete: () => void;
  bonusXp: number;
}) {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const infinite = timePerQ >= 9999;
  const [timeLeft, setTimeLeft] = useState(infinite ? null : timePerQ);
  const quote = QUOTES[idx % QUOTES.length];

  useEffect(() => {
    if (infinite || revealed || timeLeft === null) return;
    if (timeLeft <= 0) {
      setRevealed(true);
      return;
    }
    const t = setTimeout(() => setTimeLeft((x) => (x ?? 1) - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, revealed, infinite]);

  const handleSelect = (opt: string) => {
    if (revealed) return;
    setSelected(opt);
    setRevealed(true);
    if (opt === questions[idx].correct) setScore((s) => s + 1);
  };

  const handleNext = useCallback(() => {
    if (idx + 1 >= questions.length) {
      onComplete();
      setDone(true);
      return;
    }
    setIdx((i) => i + 1);
    setSelected(null);
    setRevealed(false);
    if (!infinite) setTimeLeft(timePerQ);
  }, [idx, questions.length, infinite, onComplete, timePerQ]);

  if (done)
    return (
      <ResultScreen
        score={score}
        total={questions.length}
        onRetry={onExit}
        bonusXp={bonusXp}
      />
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] text-white font-mono flex flex-col">
      {/* Top bar */}
      <div className="flex items-center gap-3.5 px-7 py-3.5">
        <button
          onClick={onExit}
          className="bg-transparent border border-white/20 rounded-lg text-[#ccc] px-4 py-[7px] cursor-pointer font-mono text-[13px] hover:border-white/40 transition-colors"
        >
          ← EXIT
        </button>
        <span className="bg-[#ff6eb4]/15 border border-[#ff6eb4] rounded-[20px] text-[#ff6eb4] px-3 py-[3px] text-[11px] tracking-[2px]">
          ⚙ SOLO PLAY
        </span>
        <span className="text-[#666] text-[13px] flex-1">
          Quiz · Question {idx + 1}/{questions.length}
        </span>
      </div>

      <QuizCard
        q={questions[idx]}
        index={idx}
        total={questions.length}
        selected={selected}
        revealed={revealed}
        timeLeft={timeLeft}
        maxTime={timePerQ}
        onSelect={handleSelect}
        onNext={handleNext}
      />

      {/* Footer */}
      <div className="flex justify-between items-center px-7 py-3 bg-black/30 border-t border-white/[0.06] text-[13px]">
        <span className="text-[#666] italic">⚙ {quote}</span>
        <span className="text-[#aaa]">
          {score} of {idx + (revealed ? 1 : 0)} correct · on track
        </span>
        <span className="text-[#00e5cc]">
          +{Math.round(5 + (score / questions.length) * 10)} XP
        </span>
      </div>
    </div>
  );
}

export default function SoloQuizPage() {
  const { user } = useUser();
  const [questions, setQuestions] = useState<Q[] | null>(null);
  const [timePerQ, setTimePerQ] = useState(20);
  const [mission, setMission] = useState<SoloMissionState>(defaultMissionState);
  const [bonusXp, setBonusXp] = useState(0);
  const searchParams = useSearchParams();
  const initialnotes = searchParams.get('notes') ?? '';
  const [minDelayDone, setMinDelayDone] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setMinDelayDone(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!user?.id) {
      setMission(defaultMissionState);
      return;
    }

    const loadMission = async () => {
      const res = await fetch('/api/solo-quiz/reward', {
        method: 'GET',
        cache: 'no-store',
        headers: {
          'x-solo-day': getTodayKey(),
        },
      });

      if (!res.ok) {
        setMission(defaultMissionState);
        return;
      }

      const data = await res.json();
      setMission(data.mission ?? defaultMissionState);
    };

    void loadMission();
  }, [user?.id]);

  const handleQuizComplete = useCallback(async () => {
    if (!user?.id) return;

    setBonusXp(0);
    const res = await fetch('/api/solo-quiz/reward', {
      method: 'POST',
      headers: {
        'x-solo-day': getTodayKey(),
      },
    });

    if (!res.ok) return;

    const data = await res.json();
    setMission(data.mission ?? defaultMissionState);
    setBonusXp(Number(data.rewardXp ?? 0));
  }, [user?.id]);

  if (!minDelayDone) return <LoadingScreen />;

  if (questions)
    return (
      <QuizView
        questions={questions}
        timePerQ={timePerQ}
        onExit={() => setQuestions(null)}
        onComplete={() => {
          void handleQuizComplete();
        }}
        bonusXp={bonusXp}
      />
    );

  return (
    <SetupView
      onStart={(qs, t) => {
        setBonusXp(0);
        setQuestions(qs);
        setTimePerQ(t);
      }}
      initialNotes={initialnotes}
      mission={mission}
    />
  );
}
