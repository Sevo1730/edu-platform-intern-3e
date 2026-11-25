'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth, useSignUp } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { AuthSidePanel } from './_components/AuthSidePanel';
import { SignUpForm } from './_components/SignUpForm';
import { SignupHeader } from './_components/SignupHeader';
import { VerifyCodeForm } from './_components/VerifyCodeForm';

const getClerkErrorMessage = (
  clerkError: {
    code?: string;
    longMessage?: string;
    message?: string;
    meta?: { paramName?: string };
  } | null,
  fallback: string,
) => {
  if (!clerkError) return fallback;

  const { code = '', meta } = clerkError;

  if (code.includes('identifier_exists')) {
    if (meta?.paramName === 'email_address') {
      return 'Энэ имэйлээр бүртгэл үүссэн байна';
    }

    if (meta?.paramName === 'username') {
      return 'Энэ утасны дугаараар бүртгэл үүссэн байна';
    }
  }

  return clerkError.longMessage || clerkError.message || fallback;
};

const getFieldLabels = (fields: string[]) => {
  const labels: Record<string, string> = {
    email_address: 'имэйл',
    first_name: 'нэр',
    last_name: 'овог',
    legal_accepted: 'үйлчилгээний нөхцөл',
    password: 'нууц үг',
    phone_number: 'утасны дугаар',
    username: 'хэрэглэгчийн нэр',
  };

  return fields.map((field) => labels[field] ?? field).join(', ');
};

type SignUpFieldErrors = {
  name?: string;
  emailAddress?: string;
  password?: string;
  phoneNumber?: string;
  register?: string;
};

const validateSignUpFields = ({
  name,
  emailAddress,
  password,
  phoneNumber,
  register,
}: {
  name: string;
  emailAddress: string;
  password: string;
  phoneNumber: string;
  register: string;
}) => {
  const errors: SignUpFieldErrors = {};
  const trimmedName = name.trim();
  const trimmedEmailAddress = emailAddress.trim();

  if (!trimmedName) {
    errors.name = 'Нэрээ оруулна уу';
  }

  if (!trimmedEmailAddress) {
    errors.emailAddress = 'Имэйлээ оруулна уу';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmailAddress)) {
    errors.emailAddress = 'Имэйл хаягаа зөв оруулна уу';
  }

  if (!password) {
    errors.password = 'Нууц үгээ оруулна уу';
  } else if (password.length < 8) {
    errors.password = 'Нууц үг хамгийн багадаа 8 тэмдэгт байна';
  }

  if (!/^\d{8}$/.test(phoneNumber)) {
    errors.phoneNumber = 'Утасны дугаар 8 оронтой байх ёстой';
  }

  if (!/^[А-ЯӨҮЁ]{2}\d{8}$/.test(register)) {
    errors.register = 'Регистр буруу байна. Жишээ: ХР05271234';
  }

  return errors;
};

export default function SignUpPage() {
  const { isSignedIn } = useAuth();
  const { signUp, errors, fetchStatus } = useSignUp();
  const router = useRouter();

  const [name, setName] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [register, setRegister] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<SignUpFieldErrors>({});
  const [isCodeStep, setIsCodeStep] = useState(false);
  const [hasVerifiedCode, setHasVerifiedCode] = useState(false);

  const finalizeSignUp = useCallback(async () => {
    const { error: finalizeError } = await signUp.finalize({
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
      setError(
        getClerkErrorMessage(
          finalizeError,
          'Бүртгэлийг дуусгахад алдаа гарлаа',
        ),
      );
      return false;
    }

    return true;
  }, [router, signUp]);

  useEffect(() => {
    if (isSignedIn) {
      router.replace('/Dashboard');
    }
  }, [isSignedIn, router]);

  useEffect(() => {
    if (signUp.status === 'complete') {
      void finalizeSignUp();
    }
  }, [finalizeSignUp, signUp.status]);

  useEffect(() => {
    if (
      !hasVerifiedCode ||
      signUp.status !== 'missing_requirements' ||
      signUp.unverifiedFields.includes('email_address')
    ) {
      return;
    }

    if (signUp.missingFields.length > 0) {
      setError(
        `Бүртгэл дуусахад дутуу мэдээлэл байна: ${getFieldLabels(
          signUp.missingFields,
        )}`,
      );
      return;
    }

    if (signUp.unverifiedFields.length > 0) {
      setError(
        `Дараах мэдээлэл баталгаажаагүй байна: ${getFieldLabels(
          signUp.unverifiedFields,
        )}`,
      );
    }
  }, [
    hasVerifiedCode,
    signUp.missingFields,
    signUp.status,
    signUp.unverifiedFields,
  ]);

  const handleCreateAccount = async () => {
    setError('');

    const trimmedName = name.trim();
    const trimmedEmailAddress = emailAddress.trim();
    const [firstName, ...lastNameParts] = trimmedName.split(/\s+/);
    const lastName = lastNameParts.join(' ');
    const username = `user_${phoneNumber}`;
    const validationErrors = validateSignUpFields({
      name,
      emailAddress,
      password,
      phoneNumber,
      register,
    });

    setFieldErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const { error: signUpError } = await signUp.password({
      emailAddress: trimmedEmailAddress,
      password,
      firstName,
      lastName: lastName || undefined,
      username,
      unsafeMetadata: {
        phoneNumber,
        register,
      },
    });

    if (signUpError) {
      setError(getClerkErrorMessage(signUpError, 'Бүртгүүлэхэд алдаа гарлаа'));
      return;
    }

    if (signUp.status === 'complete') {
      await finalizeSignUp();
      return;
    }

    const { error: sendCodeError } = await signUp.verifications.sendEmailCode();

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
    setHasVerifiedCode(false);
    setIsCodeStep(true);
  };

  const handleResendCode = async () => {
    setError('');

    const { error: sendCodeError } = await signUp.verifications.sendEmailCode();

    if (sendCodeError) {
      setError(
        getClerkErrorMessage(
          sendCodeError,
          'Баталгаажуулах код дахин илгээхэд алдаа гарлаа',
        ),
      );
    }
  };

  const handleVerifyCode = async () => {
    setError('');

    if (!code.trim()) {
      setError('Баталгаажуулах кодоо оруулна уу');
      return;
    }

    const { error: verifyError } = await signUp.verifications.verifyEmailCode({
      code,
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

    setHasVerifiedCode(true);

    if (signUp.status === 'complete') {
      await finalizeSignUp();
    }
  };

  const clearFieldError = (field: keyof SignUpFieldErrors) => {
    setFieldErrors((currentErrors) => {
      if (!currentErrors[field]) return currentErrors;

      const nextErrors = { ...currentErrors };
      delete nextErrors[field];
      return nextErrors;
    });
  };

  const isVerifying = isCodeStep;

  if (signUp.status === 'complete' || isSignedIn) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#f7f8fb] lg:grid lg:grid-cols-2">
      <AuthSidePanel isVerifying={isVerifying} />

      <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-8 lg:px-12">
        <div className="w-full max-w-[510px]">
          <SignupHeader isVerifying={isVerifying} />

          {!isVerifying ? (
            <SignUpForm
              name={name}
              emailAddress={emailAddress}
              password={password}
              phoneNumber={phoneNumber}
              register={register}
              nameError={fieldErrors.name}
              emailError={
                fieldErrors.emailAddress ?? errors.fields.emailAddress?.message
              }
              passwordError={
                fieldErrors.password ?? errors.fields.password?.message
              }
              phoneError={fieldErrors.phoneNumber}
              registerError={fieldErrors.register}
              error={error}
              isLoading={fetchStatus === 'fetching'}
              onNameChange={(value) => {
                setName(value);
                clearFieldError('name');
              }}
              onEmailAddressChange={(value) => {
                setEmailAddress(value);
                clearFieldError('emailAddress');
              }}
              onPasswordChange={(value) => {
                setPassword(value);
                clearFieldError('password');
              }}
              onPhoneNumberChange={(value) => {
                setPhoneNumber(value);
                clearFieldError('phoneNumber');
              }}
              onRegisterChange={(value) => {
                setRegister(value);
                clearFieldError('register');
              }}
              onSubmit={handleCreateAccount}
            />
          ) : (
            <VerifyCodeForm
              code={code}
              codeError={errors.fields.code?.message}
              error={error}
              isLoading={fetchStatus === 'fetching'}
              onCodeChange={setCode}
              onResendCode={handleResendCode}
              onSubmit={handleVerifyCode}
            />
          )}
        </div>
      </section>
    </main>
  );
}
