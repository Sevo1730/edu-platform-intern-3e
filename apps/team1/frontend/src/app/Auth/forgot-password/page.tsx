'use client';

import { useEffect, useState } from 'react';
import { useAuth, useSignIn } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { SigninSidePanel } from '../signin/_components/SigninSidePanel';
import { ForgotPasswordDone } from './_components/ForgotPasswordDone';
import { ForgotPasswordForm } from './_components/ForgotPasswordForm';
import { ForgotPasswordHeader } from './_components/ForgotPasswordHeader';
import type { ResetStep } from './_components/types';

const getClerkErrorMessage = (
  clerkError: {
    code?: string;
    longMessage?: string;
    message?: string;
  } | null,
  fallback: string,
) => {
  if (!clerkError) return fallback;

  const { code = '' } = clerkError;

  if (code.includes('identifier_not_found')) {
    return 'Энэ имэйлээр бүртгэл олдсонгүй';
  }

  if (code.includes('code_incorrect') || code.includes('code_invalid')) {
    return 'Баталгаажуулах код буруу байна';
  }

  if (code.includes('code_expired')) {
    return 'Баталгаажуулах кодын хугацаа дууссан байна';
  }

  if (
    code.includes('password_pwned') ||
    code.includes('password_compromised')
  ) {
    return 'Илүү хүчтэй, өмнө ашиглаагүй нууц үг сонгоно уу';
  }

  return clerkError.longMessage || clerkError.message || fallback;
};

const isValidEmail = (emailAddress: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress);

export default function ForgotPasswordPage() {
  const { isSignedIn } = useAuth();
  const { signIn, errors, fetchStatus } = useSignIn();
  const router = useRouter();

  const [step, setStep] = useState<ResetStep>('email');
  const [emailAddress, setEmailAddress] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (isSignedIn) {
      router.replace('/Dashboard');
    }
  }, [isSignedIn, router]);

  const finalizeReset = async () => {
    const { error: finalizeError } = await signIn.finalize({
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

    if (finalizeError) {
      setStep('done');
      setMessage('Нууц үг шинэчлэгдлээ. Шинэ нууц үгээрээ нэвтэрнэ үү.');
      return;
    }
  };

  const handleSendCode = async () => {
    setError('');
    setMessage('');

    const trimmedEmailAddress = emailAddress.trim();

    if (!trimmedEmailAddress) {
      setError('Имэйлээ оруулна уу');
      return;
    }

    if (!isValidEmail(trimmedEmailAddress)) {
      setError('Имэйл хаягаа зөв оруулна уу');
      return;
    }

    await signIn.reset();

    const { error: createError } = await signIn.create({
      identifier: trimmedEmailAddress,
    });

    if (createError) {
      setError(
        getClerkErrorMessage(
          createError,
          'Нууц үг сэргээх хүсэлт үүсгэхэд алдаа гарлаа',
        ),
      );
      return;
    }

    const { error: sendCodeError } =
      await signIn.resetPasswordEmailCode.sendCode();

    if (sendCodeError) {
      setError(
        getClerkErrorMessage(
          sendCodeError,
          'Баталгаажуулах код илгээхэд алдаа гарлаа',
        ),
      );
      return;
    }

    setCode('');
    setStep('code');
    setMessage(`${trimmedEmailAddress} хаяг руу баталгаажуулах код илгээлээ.`);
  };

  const handleResendCode = async () => {
    setError('');
    setMessage('');

    const { error: sendCodeError } =
      await signIn.resetPasswordEmailCode.sendCode();

    if (sendCodeError) {
      setError(
        getClerkErrorMessage(
          sendCodeError,
          'Баталгаажуулах код дахин илгээхэд алдаа гарлаа',
        ),
      );
      return;
    }

    setMessage('Баталгаажуулах кодыг дахин илгээлээ.');
  };

  const handleVerifyCode = async () => {
    setError('');
    setMessage('');

    if (!code.trim()) {
      setError('Баталгаажуулах кодоо оруулна уу');
      return;
    }

    const { error: verifyError } =
      await signIn.resetPasswordEmailCode.verifyCode({
        code: code.trim(),
      });

    if (verifyError) {
      setError(
        getClerkErrorMessage(
          verifyError,
          'Баталгаажуулах код буруу эсвэл хугацаа нь дууссан байна',
        ),
      );
      return;
    }

    setPassword('');
    setConfirmPassword('');
    setStep('password');
  };

  const handleSubmitPassword = async () => {
    setError('');
    setMessage('');

    if (!password) {
      setError('Шинэ нууц үгээ оруулна уу');
      return;
    }

    if (password.length < 8) {
      setError('Нууц үг хамгийн багадаа 8 тэмдэгт байна');
      return;
    }

    if (password !== confirmPassword) {
      setError('Нууц үгнүүд хоорондоо таарахгүй байна');
      return;
    }

    const { error: passwordError } =
      await signIn.resetPasswordEmailCode.submitPassword({
        password,
        signOutOfOtherSessions: true,
      });

    if (passwordError) {
      setError(
        getClerkErrorMessage(passwordError, 'Нууц үг шинэчлэхэд алдаа гарлаа'),
      );
      return;
    }

    if (signIn.status === 'complete') {
      await finalizeReset();
      return;
    }

    setStep('done');
    setMessage('Нууц үг шинэчлэгдлээ. Шинэ нууц үгээрээ нэвтэрнэ үү.');
  };

  const handleSubmit = () => {
    if (step === 'email') {
      void handleSendCode();
      return;
    }

    if (step === 'code') {
      void handleVerifyCode();
      return;
    }

    if (step === 'password') {
      void handleSubmitPassword();
    }
  };

  const isLoading = fetchStatus === 'fetching';

  if (isSignedIn) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#f7f8fb] lg:grid lg:grid-cols-2">
      <SigninSidePanel />

      <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-8 lg:px-12">
        <div className="w-full max-w-[510px]">
          <ForgotPasswordHeader step={step} />

          {step !== 'done' ? (
            <ForgotPasswordForm
              step={step}
              emailAddress={emailAddress}
              code={code}
              password={password}
              confirmPassword={confirmPassword}
              identifierError={errors.fields.identifier?.message}
              codeError={errors.fields.code?.message}
              passwordError={errors.fields.password?.message}
              error={error}
              message={message}
              isLoading={isLoading}
              onEmailAddressChange={setEmailAddress}
              onCodeChange={setCode}
              onPasswordChange={setPassword}
              onConfirmPasswordChange={setConfirmPassword}
              onResendCode={handleResendCode}
              onSubmit={handleSubmit}
            />
          ) : (
            <ForgotPasswordDone message={message} />
          )}
        </div>
      </section>
    </main>
  );
}
