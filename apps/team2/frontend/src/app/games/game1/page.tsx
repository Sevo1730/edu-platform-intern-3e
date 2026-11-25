'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Game1Page() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/games/game1/typeracer');
  }, []);
  return null;
}
