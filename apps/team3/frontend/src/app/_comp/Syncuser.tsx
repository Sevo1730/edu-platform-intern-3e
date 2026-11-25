'use client';

import { useEffect } from 'react';

import { useUser } from '@clerk/nextjs';

export default function SyncUser() {
  const { isSignedIn, isLoaded } = useUser();

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    const sync = async () => {
      try {
        await fetch('/api/employees', {
          method: 'POST',
        });
      } catch (err) {
        console.error('Sync error', err);
      }
    };

    sync();
  }, [isLoaded, isSignedIn]);

  return null;
}
