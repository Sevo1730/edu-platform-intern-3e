'use client';
import { useEffect, useState } from 'react';
import Leaderboard from './_components/LeaderBoard';
import SceneBG from './_components/SceneBg';
import { LoadingScreen } from '../_components/LoadingScreen';

export default function Home() {
  const [minDelayDone, setMinDelayDone] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setMinDelayDone(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (!minDelayDone) return <LoadingScreen />;
  return (
    <div>
      <SceneBG />
      <Leaderboard />
    </div>
  );
}
