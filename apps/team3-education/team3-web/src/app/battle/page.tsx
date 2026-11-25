// team3-web/src/app/battle/page.tsx
'use client';
import { useEffect, useState } from 'react';
import { LoadingScreen } from '../_components/LoadingScreen';
import BattleClient from './_components/BattleClient';

export default function Page() {
  const [minDelayDone, setMinDelayDone] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setMinDelayDone(true), 2000);
    return () => clearTimeout(timer);
  }, []);
  if (!minDelayDone) return <LoadingScreen />;
  return <BattleClient />;
}
