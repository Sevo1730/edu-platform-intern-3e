'use client';

import { MbtiTest } from './components/mbti-test';

export default function MbtiPage() {
  return (
    <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-muted/30 text-foreground">
      <MbtiTest />
    </div>
  );
}
