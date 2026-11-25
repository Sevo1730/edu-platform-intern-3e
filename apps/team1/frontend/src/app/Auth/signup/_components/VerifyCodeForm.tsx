import type { FormEventHandler } from 'react';
import { FormAlert } from './FormAlert';
import { SubmitButton } from './SubmitButton';
import { TextField } from './TextField';

type VerifyCodeFormProps = {
  code: string;
  codeError?: string;
  error: string;
  isLoading: boolean;
  onCodeChange: (value: string) => void;
  onResendCode: () => void | Promise<void>;
  onSubmit: () => void | Promise<void>;
};

export const VerifyCodeForm = ({
  code,
  codeError,
  error,
  isLoading,
  onCodeChange,
  onResendCode,
  onSubmit,
}: VerifyCodeFormProps) => {
  const handleSubmit: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    void onSubmit();
  };

  return (
    <form className="space-y-7" onSubmit={handleSubmit}>
      <TextField
        id="signup-code"
        label="Баталгаажуулах код"
        value={code}
        onChange={(event) =>
          onCodeChange(event.target.value.replace(/\D/g, '').slice(0, 6))
        }
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="123456"
        error={codeError}
      />

      {error ? <FormAlert message={error} /> : null}

      <SubmitButton isLoading={isLoading} loadingLabel="Түр хүлээнэ үү...">
        Код баталгаажуулах
      </SubmitButton>

      <button
        type="button"
        onClick={() => void onResendCode()}
        disabled={isLoading}
        className="w-full text-base font-semibold text-emerald-600 transition hover:text-emerald-700 disabled:opacity-60"
      >
        Код дахин авах
      </button>
    </form>
  );
};