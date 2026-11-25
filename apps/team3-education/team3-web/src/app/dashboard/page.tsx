'use client';

import { useQuery } from '@apollo/client';
import { useUser } from '@clerk/nextjs';
import ProfileCard from './_components/ProfileCard';
import OverallStats from './_components/UserStats';
import { GET_USER } from '@/graphql/queries/get-user';
import { useEffect, useState } from 'react';
import SetupModal from '../_components/SetUpModal';
import { LoadingScreen } from '../_components/LoadingScreen';

export default function Page() {
  const { user: clerkUser, isLoaded } = useUser();
  const [setupDone, setSetupDone] = useState(false);

  const [minDelayDone, setMinDelayDone] = useState(false);
  const { data, loading, error, refetch } = useQuery(GET_USER, {
    variables: { id: clerkUser?.id ?? '' },
    skip: !clerkUser?.id,
  });
  useEffect(() => {
    const timer = setTimeout(() => setMinDelayDone(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (!minDelayDone) return <LoadingScreen />;

  if (!isLoaded || loading) {
    return <LoadingScreen />;
  }

  if (error) {
    return <div className="p-10 text-red-500">{error.message}</div>;
  }

  const user = data?.user;

  if (!user && !setupDone) {
    return (
      <SetupModal
        onDone={() => {
          setSetupDone(true);
          refetch();
        }}
      />
    );
  }

  return (
    <main className="min-h-screen bg-[#2c2c38] bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:70px_70px] px-4 py-6 text-white sm:px-6 lg:px-8 z-0">
      <div className="mx-auto grid min-h-[calc(100vh-48px)] w-full max-w-[1400px] grid-cols-1 gap-6 lg:grid-cols-[360px_1fr] xl:grid-cols-[400px_1fr] p-4 sm:p-6 md:p-10 lg:p-30">
        <ProfileCard user={user} />
        <OverallStats user={user} />
      </div>
    </main>
  );
}
