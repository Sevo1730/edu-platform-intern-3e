import Link from 'next/link';
import type { FormEventHandler } from 'react';
import { FormAlert } from '../../signin/_components/FormAlert';
import { SubmitButton } from '../../signin/_components/SubmitButton';
import { TextField } from '../../signin/_components/TextField';
import type { ResetStep } from './types';

type ForgotPasswordFormProps = {
  step: Exclude<ResetStep, 'done'>;
  emailAddress: string;
  code: string;
  password: string;
  confirmPassword: string;
  identifierError?: string;
  codeError?: string;
  passwordError?: string;
  error: string;
  message: string;
  isLoading: boolean;
  onEmailAddressChange: (value: string) => void;
  onCodeChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onConfirmPasswordChange: (value: string) => void;
  onResendCode: () => void | Promise<void>;
  onSubmit: () => void | Promise<void>;
};

const submitLabels: Record<Exclude<ResetStep, 'done'>, string> = {
  email: 'Код илгээх',
  code: 'Код баталгаажуулах',
  password: 'Нууц үг шинэчлэх',
};

export const ForgotPasswordForm = ({
  step,
  emailAddress,
  code,
  password,
  confirmPassword,
  identifierError,
  codeError,
  passwordError,
  error,
  message,
  isLoading,
  onEmailAddressChange,
  onCodeChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onResendCode,
  onSubmit,
}: ForgotPasswordFormProps) => {
  const handleSubmit: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    void onSubmit();
  };

  return (
    <form className="space-y-7" onSubmit={handleSubmit}>
      {step === 'email' ? (
        <TextField
          id="forgot-email"
          label="Имэйл"
          type="email"
          value={emailAddress}
          onChange={(event) => onEmailAddressChange(event.target.value)}
          autoComplete="email"
          placeholder="ta@жишээ.com"
          error={identifierError}
        />
      ) : null}

      {step === 'code' ? (
        <TextField
          id="forgot-code"
          label="Баталгаажуулах код"
          value={code}
          onChange={(event) =>
            onCodeChange(event.target.value.replace(/\D/g, '').slice(0, 6))
          }
          autoComplete="one-time-code"
          inputMode="numeric"
          placeholder="123456"
          error={codeError}
        />
      ) : null}

      {step === 'password' ? (
        <>
          <TextField
            id="forgot-password"
            label="Шинэ нууц үг"
            type="password"
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
            autoComplete="new-password"
            placeholder="••••••••"
            error={passwordError}
          />

          <TextField
            id="forgot-confirm-password"
            label="Шинэ нууц үг давтах"
            type="password"
            value={confirmPassword}
            onChange={(event) => onConfirmPasswordChange(event.target.value)}
            autoComplete="new-password"
            placeholder="••••••••"
          />
        </>
      ) : null}

      {message ? (
        <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {message}
        </div>
      ) : null}

      {error ? <FormAlert message={error} /> : null}

      <SubmitButton isLoading={isLoading} loadingLabel="Түр хүлээнэ үү...">
        {submitLabels[step]}
      </SubmitButton>

      {step === 'code' ? (
        <button
          type="button"
          onClick={() => void onResendCode()}
          disabled={isLoading}
          className="w-full text-center text-sm font-semibold text-emerald-600 transition hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Код дахин илгээх
        </button>
      ) : null}

      <p className="text-center text-base font-semibold text-slate-500">
        Нууц үгээ санасан уу?{' '}
        <Link
          href="/Auth/signin"
          className="text-emerald-600 transition hover:text-emerald-700"
        >
          Нэвтрэх
        </Link>
      </p>
    </form>
  );
};
