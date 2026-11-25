'use client';

import { useEffect, useRef } from 'react';
import { useUser } from '@clerk/nextjs';
import { syncUserToService } from '@/lib/team1-service';

export function UserSync() {
  const { user, isLoaded, isSignedIn } = useUser();
  const syncedEmailRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !user) return;

    const email = user.primaryEmailAddress?.emailAddress;
    if (!email) return;
    if (syncedEmailRef.current === email) return;

    syncedEmailRef.current = email;

    syncUserToService({
      firstName: user.firstName || user.username || 'User',
      email,
    }).catch((error) => {
      console.error('Failed to sync user:', error);
    });
  }, [isLoaded, isSignedIn, user]);

  return null;
}
