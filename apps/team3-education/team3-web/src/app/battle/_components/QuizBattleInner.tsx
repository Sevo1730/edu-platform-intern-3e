'use client';

import { useEffect, useRef, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { useQuery } from '@apollo/client';
import { GET_USER } from '@/graphql/queries/get-user';

import PlayerHUD from './PlayerHUD';
import SceneBG from './SceneBG';
import NeonChip from './NeonChip';
import ScoreBar from './ScoreBar';
import AnswerChoice from './AnswerChoice';
import Glass from './Glass';
import TimerRing from './TimerRing';
import { DisplayProvider } from './DisplayProvider';
import Eyebrow from './EyeBrow';
import { LoadingScreen } from '@/app/_components/LoadingScreen';

type BattlePhase = 'idle' | 'searching' | 'vs' | 'battle' | 'finished';

type Player = { userId: string; name: string; rank: string };
type Question = {
  id: string;
  question: string;
  correctAnswer: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
};

function mapQuestion(q: Question) {
  return {
    id: q.id,
    text: q.question,
    correct: q.correctAnswer,
    choices: [
      { id: 'A', label: q.optionA },
      { id: 'B', label: q.optionB },
      { id: 'C', label: q.optionC },
      { id: 'D', label: q.optionD },
    ],
  };
}

const QUESTION_TIME = 12;

export default function QuizBattle() {
  const { user: clerkUser } = useUser();
  const { data: userData } = useQuery(GET_USER, {
    variables: { id: clerkUser?.id ?? '' },
    skip: !clerkUser?.id,
  });
  const dbUser = userData?.user;

  const [phase, setPhase] = useState<BattlePhase>('idle');
  const [battleId, setBattleId] = useState<string | null>(null);
  const [player1Id, setPlayer1Id] = useState<string>('');
  const [player2Id, setPlayer2Id] = useState<string>('');
  const [opponent, setOpponent] = useState<Player | null>(null);
  const [questions, setQuestions] = useState<ReturnType<typeof mapQuestion>[]>(
    [],
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [timer, setTimer] = useState(QUESTION_TIME);
  const [yourScore, setYourScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const [vsCountdown, setVsCountdown] = useState(3);
  const [winner, setWinner] = useState<string | null>(null);
  const [correctAnswer, setCorrectAnswer] = useState<string | null>(null);
  const [buzzStatus, setBuzzStatus] = useState<
    'idle' | 'you_first' | 'opp_first' | 'timeout'
  >('idle');

  const ablyRef = useRef<any>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const hasAnsweredRef = useRef(false);
  const isPlayer1Ref = useRef(false);
  const battleDataRef = useRef<any>(null);

  const q = questions[currentIndex];
  const rank = dbUser?.rank?.toLowerCase() ?? 'rookie';

  const submitAnswer = async (
    answer: string,
    bId: string,
    qId: string,
    qIndex: number,
    p1Id: string,
    p2Id: string,
    total: number,
  ) => {
    const res = await fetch('http://localhost:3000/api/battle/answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        battleId: bId,
        questionIndex: qIndex,
        userId: clerkUser!.id,
        answer,
        player1Id: p1Id,
        player2Id: p2Id,
        totalQuestions: total,
        questionId: qId,
      }),
    });

    const data = await res.json();
    if (data.status === 'too_late') {
      setSelected(null);
      hasAnsweredRef.current = false;
    }
  };

  useEffect(() => {
    if (phase !== 'battle') return;

    hasAnsweredRef.current = false;
    setSelected(null);
    setCorrectAnswer(null);
    setBuzzStatus('idle');
    setTimer(QUESTION_TIME);

    timerRef.current = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          if (!hasAnsweredRef.current) {
            hasAnsweredRef.current = true;
            setBuzzStatus('timeout');
            setTimeout(() => {
              hasAnsweredRef.current = false;
              setSelected(null);
              setCorrectAnswer(null);
              setBuzzStatus('idle');
              setTimer(QUESTION_TIME);
              setCurrentIndex((prev) => prev + 1);
            }, 1500);
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current!);
  }, [phase, currentIndex]);

  useEffect(() => {
    if (!clerkUser?.id) return;
    let mounted = true;

    import('ably').then((AblyModule) => {
      if (!mounted) return;

      const ably = new AblyModule.Realtime({
        key: process.env.NEXT_PUBLIC_ABLY_API_KEY,
        clientId: clerkUser.id,
      });

      ably.connection.on('connected', () => console.log('✅ Ably connected'));
      ablyRef.current = ably;

      const userChannel = ably.channels.get(`user:${clerkUser.id}`);

      userChannel.subscribe('matched', (msg: any) => {
        console.log('matched!', msg.data);
        const data = msg.data;
        const isP1 = data.player1.userId === clerkUser.id;
        isPlayer1Ref.current = isP1;
        battleDataRef.current = data;

        const opp = isP1 ? data.player2 : data.player1;

        setBattleId(data.battleId);
        setPlayer1Id(data.player1.userId);
        setPlayer2Id(data.player2.userId);
        setOpponent(opp);
        setQuestions(data.questions.map(mapQuestion));
        setCurrentIndex(0);
        setSelected(null);
        setYourScore(0);
        setOppScore(0);
        setTimer(QUESTION_TIME);
        setBuzzStatus('idle');

        if (pollingRef.current) clearInterval(pollingRef.current);

        const battleChannel = ably.channels.get(`battle:${data.battleId}`);

        battleChannel.subscribe('question_result', (bmsg: any) => {
          const d = bmsg.data;
          const youFirst = d.answeredBy === clerkUser.id;

          setCorrectAnswer(d.correctAnswer);
          setBuzzStatus(youFirst ? 'you_first' : 'opp_first');

          if (isP1) {
            setYourScore(d.player1Score);
            setOppScore(d.player2Score);
          } else {
            setYourScore(d.player2Score);
            setOppScore(d.player1Score);
          }

          hasAnsweredRef.current = true;
          clearInterval(timerRef.current!);

          setTimeout(() => {
            hasAnsweredRef.current = false;
            setSelected(null);
            setCorrectAnswer(null);
            setBuzzStatus('idle');
            setTimer(QUESTION_TIME);
            setCurrentIndex((prev) => prev + 1);
          }, 2000);
        });

        battleChannel.subscribe('battle_finished', (bmsg: any) => {
          const d = bmsg.data;

          setCorrectAnswer(d.correctAnswer);
          clearInterval(timerRef.current!);

          if (isP1) {
            setYourScore(d.player1Score);
            setOppScore(d.player2Score);
          } else {
            setYourScore(d.player2Score);
            setOppScore(d.player1Score);
          }

          setTimeout(() => {
            setWinner(
              d.winnerId === clerkUser.id
                ? 'you'
                : d.winnerId === null
                  ? 'draw'
                  : 'opponent',
            );
            setPhase('finished');
          }, 2000);
        });

        setPhase('vs');
      });
    });

    return () => {
      mounted = false;
      ablyRef.current?.close();
    };
  }, [clerkUser?.id]);

  useEffect(() => {
    if (phase !== 'vs') return;
    setVsCountdown(3);

    const id = setInterval(() => {
      setVsCountdown((c) => {
        if (c <= 1) {
          clearInterval(id);
          setPhase('battle');
          return 0;
        }
        return c - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [phase]);

  const handleFindMatch = async () => {
    if (!dbUser) return;
    setPhase('searching');

    pollingRef.current = setInterval(async () => {
      try {
        await fetch('http://localhost:3000/api/battle/find-match', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: clerkUser!.id,
            name: dbUser.name,
            rank: dbUser.rank,
          }),
        });
      } catch (e) {
        console.error('Matchmaking error:', e);
      }
    }, 2000);
  };

  const handleCancel = () => {
    if (pollingRef.current) clearInterval(pollingRef.current);
    setPhase('idle');
  };

  const handleAnswer = (id: string) => {
    if (hasAnsweredRef.current || !q || phase !== 'battle') return;
    hasAnsweredRef.current = true;

    clearInterval(timerRef.current!);
    setSelected(id);

    const bd = battleDataRef.current;
    submitAnswer(
      id,
      bd.battleId,
      q.id,
      currentIndex,
      bd.player1.userId,
      bd.player2.userId,
      questions.length,
    );
  };

  const round = currentIndex + 1;

  return (
    <DisplayProvider>
      <div className="min-h-screen relative">
        <SceneBG particleCount={26} />

        {phase === 'idle' && (
          <div className="absolute z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-4">
            <Eyebrow className="text-[25px]">QUIZ BATTLE</Eyebrow>
            <button
              onClick={handleFindMatch}
              disabled={!dbUser}
              className="px-6 py-3 rounded-2xl font-semibold text-black bg-gradient-to-r from-cyan-300 via-blue-300 to-purple-300 shadow-[0_0_40px_rgba(120,255,255,0.35)] hover:shadow-[0_0_60px_rgba(120,255,255,0.55)] hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50"
            >
              Find Match
            </button>
          </div>
        )}

        {phase === 'searching' && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-8">
            <div className="relative flex items-center justify-center">
              <div className="absolute w-40 h-40 rounded-full border-2 border-cyan-400/20 animate-ping" />
              <div className="absolute w-28 h-28 rounded-full border-2 border-cyan-400/40 animate-ping [animation-delay:300ms]" />
              <div className="w-20 h-20 rounded-full border-2 border-cyan-400 flex items-center justify-center text-3xl">
                <img src="./sword.png" />
              </div>
            </div>
            <div className="text-center">
              <Eyebrow className="text-[15px]">FINDING MATCH...</Eyebrow>
              <div className="text-sm text-white/40 mt-2">
                Searching for players at your rank
              </div>
            </div>
            <button
              onClick={handleCancel}
              className="px-5 py-2 rounded-lg border border-white/20 text-white/50 text-sm hover:border-white/40 transition-colors"
            >
              Cancel
            </button>
          </div>
        )}

        {phase === 'vs' && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1/2 flex items-center justify-center animate-[slideInLeft_0.5s_ease-out]">
              <div className="relative flex flex-col items-center gap-4">
                <div className="absolute w-64 h-64 rounded-full bg-cyan-400/10 blur-3xl" />
                <img
                  src={`/avatars/${rank}/right.png`}
                  className="w-48 h-48 object-contain"
                  style={{ imageRendering: 'pixelated' }}
                  onError={(e) =>
                    ((e.target as HTMLImageElement).src = '/avatars/rookie.png')
                  }
                />
                <div className="text-center">
                  <div className="font-pixel text-lg text-cyan-400">
                    {dbUser?.name ?? 'You'}
                  </div>
                  <div className="text-xs text-white/40 mt-1 uppercase">
                    {dbUser?.rank ?? 'Rookie'}
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute right-0 top-0 bottom-0 w-1/2 flex items-center justify-center animate-[slideInRight_0.5s_ease-out]">
              <div className="relative flex flex-col items-center gap-4">
                <div className="absolute w-64 h-64 rounded-full bg-fuchsia-400/10 blur-3xl" />
                <img
                  src={`/avatars/${opponent?.rank?.toLowerCase() ?? 'rookie'}/left.png`}
                  className="w-48 h-48 object-contain"
                  style={{ imageRendering: 'pixelated' }}
                  onError={(e) =>
                    ((e.target as HTMLImageElement).src = '/avatars/rookie.png')
                  }
                />
                <div className="text-center">
                  <div className="font-pixel text-lg text-fuchsia-400">
                    {opponent?.name ?? 'Opponent'}
                  </div>
                  <div className="text-xs text-white/40 mt-1 uppercase">
                    {opponent?.rank ?? 'Rookie'}
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 flex flex-col items-center gap-3">
              <div className="text-[96px] font-black leading-none text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.5)]">
                VS
              </div>
              <div className="font-pixel text-3xl text-white/80">
                {vsCountdown > 0 ? vsCountdown : '⚡'}
              </div>
            </div>

            <style>{`
              @keyframes slideInLeft { from { transform: translateX(-60px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
              @keyframes slideInRight { from { transform: translateX(60px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
            `}</style>
          </div>
        )}

        {phase === 'finished' && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-black/80">
            <div className="text-[64px]">
              {winner === 'you' ? (
                <img src="./winner.png" />
              ) : winner === 'draw' ? (
                <img src="./draw.png" />
              ) : (
                <img src="./loser.png" />
              )}
            </div>
            <Eyebrow className="text-[32px]">
              {winner === 'you'
                ? 'YOU WIN!'
                : winner === 'draw'
                  ? 'DRAW!'
                  : 'YOU LOSE'}
            </Eyebrow>
            <div className="font-pixel text-2xl text-white/60">
              {yourScore} — {oppScore}
            </div>
            <button
              onClick={() => {
                setPhase('idle');
                setOpponent(null);
                setBattleId(null);
                setQuestions([]);
                setYourScore(0);
                setOppScore(0);
                setWinner(null);
                setCurrentIndex(0);
                setSelected(null);
                setCorrectAnswer(null);
                setBuzzStatus('idle');
              }}
              className="px-6 py-3 flex gap-2 items-center rounded-xl bg-cyan-400 text-black font-bold hover:bg-cyan-300 transition-colors"
            >
              Play Again <img src="./sword.png" className="h-[32px] w-[32px]" />
            </button>
          </div>
        )}

        <div
          className={`grid gap-4 px-8 pt-4 pb-7 min-h-[calc(100vh-64px)] grid-rows-[auto_1fr_auto] transition-opacity duration-300 ${
            phase === 'battle' ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div className="flex justify-between gap-5">
            <PlayerHUD
              side="left"
              name={dbUser?.name ?? 'You'}
              handle={`@${dbUser?.name?.toLowerCase().replace(/\s/g, '_') ?? 'you'}`}
              level={dbUser?.xp ?? 0}
              score={yourScore}
              color="cyan"
              avatar={{
                hair: 'spike',
                hairColor: '#ffd166',
                outfit: 'hoodie',
                outfitColor: '#ff4fd8',
                accessory: 'glasses',
              }}
            />
            <PlayerHUD
              side="right"
              name={opponent?.name ?? 'Opponent'}
              handle={`@${opponent?.name?.toLowerCase().replace(/\s/g, '_') ?? 'opponent'}`}
              level={1}
              score={oppScore}
              color="magenta"
              avatar={{
                hair: 'mohawk',
                hairColor: '#5ef6ff',
                outfit: 'jacket',
                outfitColor: '#ff4fd8',
                accessory: 'visor',
              }}
            />
          </div>

          {q && (
            <div className="relative grid">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(94,246,255,.1)_0%,transparent_60%)]" />

              <Glass className="flex flex-col items-center mx-auto w-full px-12 py-9 max-w-[920px] border-(--neon-cyan)/30">
                <div className="flex justify-between w-full mb-6">
                  <div>
                    <NeonChip color="cyan">
                      ◆ QUESTION {round} / {questions.length}
                    </NeonChip>
                    <div className="text-[11px] text-(--text-dim) mt-1.5">
                      General Knowledge
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-pixel-mini text-[8px] text-(--text-mute) tracking-[.2em]">
                        TIME LEFT
                      </div>
                      <div
                        className={`text-[11px] mt-0.5 ${timer < 5 ? 'text-(--danger)' : 'text-(--text-dim)'}`}
                      >
                        {timer < 5 ? 'Hurry!' : 'Think it through'}
                      </div>
                    </div>
                    <TimerRing
                      pct={timer / QUESTION_TIME}
                      seconds={timer}
                      size={80}
                      color={timer < 5 ? 'magenta' : 'cyan'}
                    />
                  </div>
                </div>

                <div className="text-center py-3 pb-9">
                  <h2 className="text-[34px] font-semibold leading-[1.25] -tracking-[.01em] max-w-[700px]">
                    {q.text}
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-3.5 w-full">
                  {q.choices.map((c, i) => (
                    <AnswerChoice
                      key={c.id}
                      letter={String.fromCharCode(65 + i)}
                      label={c.label}
                      active={selected === c.id}
                      onClick={() => handleAnswer(c.id)}
                      correct={!!correctAnswer && c.id === correctAnswer}
                      wrong={
                        !!correctAnswer &&
                        selected === c.id &&
                        c.id !== correctAnswer
                      }
                    />
                  ))}
                </div>

                <div className="mt-5 font-pixel-mini text-[10px] tracking-[.2em] h-4 text-center">
                  {buzzStatus === 'idle' && !selected && (
                    <span className="text-(--text-dim)">
                      ◆ BUZZ IN FIRST TO SCORE!
                    </span>
                  )}
                  {buzzStatus === 'idle' && selected && (
                    <span className="text-(--text-dim)">◆ CHECKING...</span>
                  )}
                  {buzzStatus === 'you_first' && selected === correctAnswer && (
                    <span className="text-(--win)">
                      YOU BUZZED FIRST · CORRECT!
                    </span>
                  )}
                  {buzzStatus === 'you_first' && selected !== correctAnswer && (
                    <span className="text-(--danger)">
                      YOU BUZZED FIRST · WRONG!
                    </span>
                  )}
                  {buzzStatus === 'opp_first' && (
                    <span className="text-fuchsia-400">
                      OPPONENT WAS FASTER!
                    </span>
                  )}
                  {buzzStatus === 'timeout' && (
                    <span className="text-(--danger)">TIME UP!</span>
                  )}
                </div>
              </Glass>
            </div>
          )}

          <div className="flex items-center gap-5">
            <ScoreBar
              score={yourScore}
              max={questions.length}
              color="cyan"
              name="YOU"
            />
            <div className="font-pixel text-[32px] text-(--text-mute) px-2">
              {yourScore}–{oppScore}
            </div>
            <ScoreBar
              score={oppScore}
              max={questions.length}
              color="magenta"
              name={opponent?.name?.toUpperCase() ?? 'ENEMY'}
            />
          </div>
        </div>
      </div>
    </DisplayProvider>
  );
}
