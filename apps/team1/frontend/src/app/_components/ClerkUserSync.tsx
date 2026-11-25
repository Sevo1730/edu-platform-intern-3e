'use client';

import { useAuth } from '@clerk/nextjs';
import { useEffect } from 'react';

export function ClerkUserSync() {
  const { isLoaded, isSignedIn, userId } = useAuth();

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !userId) return;

    const storageKey = `team1_clerk_user_synced_${userId}`;

    if (window.sessionStorage.getItem(storageKey) === 'true') return;

    const syncUser = async () => {
      try {
        const response = await fetch('/api/user', {
          method: 'POST',
        });

        if (!response.ok) return;

        window.sessionStorage.setItem(storageKey, 'true');
      } catch (error) {
        console.error('Failed to sync Clerk user', error);
      }
    };

    void syncUser();
  }, [isLoaded, isSignedIn, userId]);

  return null;
}
