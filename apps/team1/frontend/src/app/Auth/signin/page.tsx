'use client';

import { useEffect, useState } from 'react';
import { useAuth, useSignIn } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { SignInForm } from './_components/SignInForm';
import { SigninHeader } from './_components/SigninHeader';
import { SigninSidePanel } from './_components/SigninSidePanel';

export default function SigninPage() {
  const { isSignedIn } = useAuth();
  const { signIn, errors, fetchStatus } = useSignIn();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isSignedIn) {
      router.replace('/Dashboard');
    }
  }, [isSignedIn, router]);

  const handleSignIn = async () => {
    setError('');

    if (!emailAddress.trim()) return setError('Имэйлээ оруулна уу');
    if (!password) return setError('Нууц үгээ оруулна уу');

    const { error } = await signIn.password({
      identifier: emailAddress,
      password,
    });

    if (error) {
      setError(error.longMessage || error.message || 'Нэвтрэхэд алдаа гарлаа');
      return;
    }

    if (signIn.status === 'complete') {
      await signIn.finalize({
        navigate: ({ session, decorateUrl }) => {
          if (session?.currentTask) return;

          const url = decorateUrl('/Dashboard');
          if (url.startsWith('http')) {
            window.location.href = url;
          } else {
            router.push(url);
          }
        },
      });
    } else {
      setError('Нэвтрэлт дуусаагүй байна');
    }
  };

  if (signIn.status === 'complete' || isSignedIn) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#f7f8fb] lg:grid lg:grid-cols-2">
      <SigninSidePanel />

      <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-8 lg:px-12">
        <div className="w-full max-w-[510px]">
          <SigninHeader />

          <SignInForm
            emailAddress={emailAddress}
            password={password}
            identifierError={errors.fields.identifier?.message}
            passwordError={errors.fields.password?.message}
            error={error}
            isLoading={fetchStatus === 'fetching'}
            onEmailAddressChange={setEmailAddress}
            onPasswordChange={setPassword}
            onSubmit={handleSignIn}
          />
        </div>
      </section>
    </main>
  );
}
