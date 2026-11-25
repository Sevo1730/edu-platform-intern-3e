'use client';

import { useEffect, useState } from 'react';
import { SignIn, SignUp, useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';

export default function AuthPage() {
  const [isSignIn, setIsSignIn] = useState(true);
  const { isSignedIn } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isSignedIn) {
      router.push('/Dashboard');
    }
  }, [isSignedIn, router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 gap-4">
      {isSignIn ? <SignIn /> : <SignUp />}

      <button
        onClick={() => setIsSignIn(!isSignIn)}
        className="text-sm text-blue-500"
      >
        {isSignIn ? 'Бүртгэлгүй юу? Бүртгүүлэх' : 'Бүртгэлтэй юу? Нэвтрэх'}
      </button>
    </main>
  );
}
