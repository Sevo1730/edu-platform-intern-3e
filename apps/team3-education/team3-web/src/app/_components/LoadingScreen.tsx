'use client';
import { useState, useEffect } from 'react';
import { MascotRun } from './Mascot';
import SceneBG from '../logbook/_parts/SceneBG';
import { pixel } from '../logbook/_parts/EyeBrow';
export const Affirmations = [
  'The beautiful thing about learning is no one can take from you.',
  'Play harder, win harder!',
  'A person who never made a mistake never tried anything new.',
  'The expert in anything was once a beginner.',
  'Success is the sum of small efforts, repeated.',
];

export const LoadingScreen = () => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    // Pick one random quote on mount, never changes
    const quote = Affirmations[Math.floor(Math.random() * Affirmations.length)];

    let i = 0;
    const typingInterval = setInterval(() => {
      setDisplayedText(quote.slice(0, i + 1));
      i++;
      if (i >= quote.length) clearInterval(typingInterval);
    }, 40);

    return () => clearInterval(typingInterval);
  }, []);

  return (
    <div className="absolute w-full h-screen flex flex-col items-center justify-center gap-6">
      <SceneBG />

      <div
        className="w-40 h-40 rounded-full flex items-center justify-center
        bg-gradient-to-b from-indigo-400/40 via-purple-300/20 to-transparent"
      >
        <MascotRun />
      </div>
      <p className="text-sm text-slate-400">Loading...</p>
      <p
        className={`text-center text-sm text-slate-200  min-h-[3rem] ${pixel.className}`}
      >
        {displayedText}
      </p>
    </div>
  );
};
