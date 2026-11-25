import Link from 'next/link';
import type { FormEventHandler } from 'react';
import { FormAlert } from './FormAlert';
import { SubmitButton } from './SubmitButton';
import { TextField } from './TextField';

type SignInFormProps = {
  emailAddress: string;
  password: string;
  identifierError?: string;
  passwordError?: string;
  error: string;
  isLoading: boolean;
  onEmailAddressChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: () => void | Promise<void>;
};

export const SignInForm = ({
  emailAddress,
  password,
  identifierError,
  passwordError,
  error,
  isLoading,
  onEmailAddressChange,
  onPasswordChange,
  onSubmit,
}: SignInFormProps) => {
  const handleSubmit: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    void onSubmit();
  };

  return (
    <form className="space-y-7" onSubmit={handleSubmit}>
      <TextField
        id="signin-email"
        label="Имэйл"
        type="email"
        value={emailAddress}
        onChange={(event) => onEmailAddressChange(event.target.value)}
        autoComplete="email"
        placeholder="ta@жишээ.com"
        error={identifierError}
      />

      <TextField
        id="signin-password"
        label="Нууц үг"
        type="password"
        value={password}
        onChange={(event) => onPasswordChange(event.target.value)}
        autoComplete="current-password"
        placeholder="••••••••"
        error={passwordError}
      />

      <div className="-mt-4 flex justify-end">
        <Link
          href="/Auth/forgot-password"
          className="text-sm font-semibold text-emerald-600 transition hover:text-emerald-700"
        >
          Нууц үг мартсан?
        </Link>
      </div>

      {error ? <FormAlert message={error} /> : null}

      <SubmitButton isLoading={isLoading} loadingLabel="Түр хүлээнэ үү...">
        Нэвтрэх
      </SubmitButton>

      <p className="text-center text-base font-semibold text-slate-500">
        Бүртгэлгүй юу?{' '}
        <Link
          href="/Auth/signup"
          className="text-emerald-600 transition hover:text-emerald-700"
        >
          Бүртгүүлэх
        </Link>
      </p>
    </form>
  );
};
