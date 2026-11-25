// team3-web/src/app/_components/SetupModal.tsx
'use client';

import { useState } from 'react';
import { useCreateUserMutation } from '@/generated/graphql';

type Props = {
  onDone: () => void;
};

export default function SetupModal({ onDone }: Props) {
  const [name, setName] = useState('');
  const [createUser, { loading }] = useCreateUserMutation();

  const handleSubmit = async () => {
    if (!name.trim()) return;

    await createUser({
      variables: { name: name.trim() }, // ← no id needed
    });

    onDone();
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center">
      <div className="bg-[#1a1a27] border border-white/10 rounded-2xl p-8 w-full max-w-md flex flex-col gap-6">
        <div className="text-center">
          <div className="text-3xl mb-3">🐰</div>
          <h2 className="text-xl font-bold">Welcome to Bunny Brawl!</h2>
          <p className="text-white/50 text-sm mt-2">Choose your brawler name</p>
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="Enter your name..."
          maxLength={20}
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-cyan-400/50 focus:bg-white/8 transition-all"
        />

        <button
          onClick={handleSubmit}
          disabled={!name.trim() || loading}
          className="w-full py-3 rounded-xl bg-cyan-400 text-black font-bold hover:bg-cyan-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Creating...' : 'Start Brawling ⚔️'}
        </button>
      </div>
    </div>
  );
}
