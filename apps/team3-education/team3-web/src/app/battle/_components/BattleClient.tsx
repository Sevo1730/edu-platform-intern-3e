// team3-web/src/app/battle/_components/BattleClient.tsx
'use client';

import dynamic from 'next/dynamic';

const QuizBattle = dynamic(() => import('./QuizBattleInner'), {
  ssr: false, // ← never render on server
  loading: () => (
    <div className="min-h-screen flex items-center justify-center text-white">
      Loading battle...
    </div>
  ),
});

export default function BattleClient() {
  return <QuizBattle />;
}
