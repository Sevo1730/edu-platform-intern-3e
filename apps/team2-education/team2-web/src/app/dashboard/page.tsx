'use client';

import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useMutation } from '@apollo/client';
import { SYNC_USER_MUTATION } from '@/lib/graphql/operations';
import { storeUser } from '@/lib/auth';

export default function DashboardSyncPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [syncUser] = useMutation(SYNC_USER_MUTATION);

  useEffect(() => {
    if (!isLoaded || !user) return;

    const role = (user.unsafeMetadata?.role as string) ?? 'student';
    const name = `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || 'User';
    const email = user.emailAddresses?.[0]?.emailAddress ?? '';

    syncUser({ variables: { clerkId: user.id, name, email, role } })
      .then(({ data }) => {
        const synced = data?.syncUser;
        storeUser({
          id: synced?.id ?? user.id,
          name: synced?.name ?? name,
          email: synced?.email ?? email,
          role: (synced?.role ?? role) as 'student' | 'teacher',
        });
      })
      .finally(() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        router.push((role === 'teacher' ? '/teacher' : '/home') as any);
      });
  }, [isLoaded, user, router, syncUser]);

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#F4F7FF', color: 'black' }}>
      <img
      src='https://media1.tenor.com/m/xi8dzTZ-z40AAAAd/gina101creative-gina101.gif'
      alt='Loading...'
      className="w-20 h-20"
      />
    </div>
  );
}
