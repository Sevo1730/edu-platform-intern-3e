'use client';

import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import type { FormEventHandler } from 'react';
import { FormAlert } from './FormAlert';
import { SubmitButton } from './SubmitButton';
import { TextField } from './TextField';

const registerLetterOptions = [
  'А',
  'Б',
  'В',
  'Г',
  'Д',
  'Е',
  'Ё',
  'Ж',
  'З',
  'И',
  'Й',
  'К',
  'Л',
  'М',
  'Н',
  'О',
  'Ө',
  'П',
  'Р',
  'С',
  'Т',
  'У',
  'Ү',
  'Ф',
  'Х',
  'Ц',
  'Ч',
  'Ш',
  'Щ',
  'Ъ',
  'Ы',
  'Ь',
  'Э',
  'Ю',
  'Я',
];

type RegisterFieldProps = {
  value: string;
  error?: string;
  onChange: (value: string) => void;
};

function RegisterField({ value, error, onChange }: RegisterFieldProps) {
  const letters = value.match(/^[А-ЯӨҮЁ]{0,2}/)?.[0] ?? '';
  const firstLetter = letters[0] ?? '';
  const secondLetter = letters[1] ?? '';
  const registerDigits = value
    .replace(/^[А-ЯӨҮЁ]{0,2}/, '')
    .replace(/\D/g, '')
    .slice(0, 8);

  const updateRegister = (
    nextFirst: string,
    nextSecond: string,
    nextDigits: string,
  ) => {
    onChange(`${nextFirst}${nextSecond}${nextDigits}`);
  };

  const renderLetterSelect = (
    id: string,
    selectedLetter: string,
    onSelect: (letter: string) => void,
  ) => (
    <div className="relative shrink-0">
      <select
        id={id}
        value={selectedLetter}
        onChange={(event) => onSelect(event.target.value)}
        aria-label="Регистрийн үсэг"
        className="h-11 w-[72px] appearance-none rounded-full border border-slate-200 bg-slate-50 pl-5 pr-9 text-base font-semibold text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
      >
        <option value="" disabled>
          А
        </option>
        {registerLetterOptions.map((letter) => (
          <option key={letter} value={letter}>
            {letter}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-slate-200">
        <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
      </span>
    </div>
  );

  return (
    <div>
      <label htmlFor="signup-register-digits" className="sr-only">
        Регистрийн дугаар
      </label>
      <div className="flex h-[78px] items-center gap-3 rounded-[28px] border border-slate-200 bg-transparent px-6 transition focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/10">
        {renderLetterSelect(
          'signup-register-first-letter',
          firstLetter,
          (letter) => updateRegister(letter, secondLetter, registerDigits),
        )}
        {renderLetterSelect(
          'signup-register-second-letter',
          secondLetter,
          (letter) => updateRegister(firstLetter, letter, registerDigits),
        )}
        <input
          id="signup-register-digits"
          value={registerDigits}
          onChange={(event) =>
            updateRegister(
              firstLetter,
              secondLetter,
              event.target.value.replace(/\D/g, '').slice(0, 8),
            )
          }
          inputMode="numeric"
          autoComplete="off"
          placeholder="РД дугаар"
          className="min-w-0 flex-1 bg-transparent text-[19px] font-semibold text-slate-900 outline-none placeholder:text-slate-400"
        />
      </div>
      {error ? (
        <p className="mt-2 text-sm font-medium text-red-600">{error}</p>
      ) : null}
    </div>
  );
}

type SignUpFormProps = {
  name: string;
  emailAddress: string;
  password: string;
  phoneNumber: string;
  register: string;

  nameError?: string;
  emailError?: string;
  passwordError?: string;
  phoneError?: string;
  registerError?: string;

  error: string;
  isLoading: boolean;

  onNameChange: (value: string) => void;
  onEmailAddressChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onPhoneNumberChange: (value: string) => void;
  onRegisterChange: (value: string) => void;

  onSubmit: () => void | Promise<void>;
};

export const SignUpForm = ({
  name,
  emailAddress,
  password,
  phoneNumber,
  register,

  nameError,
  emailError,
  passwordError,
  phoneError,
  registerError,

  error,
  isLoading,

  onNameChange,
  onEmailAddressChange,
  onPasswordChange,
  onPhoneNumberChange,
  onRegisterChange,

  onSubmit,
}: SignUpFormProps) => {
  const handleSubmit: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    void onSubmit();
  };

  return (
    <form className="space-y-7" onSubmit={handleSubmit}>
      <TextField
        id="signup-name"
        label="Бүтэн нэр"
        value={name}
        onChange={(e) => onNameChange(e.target.value)}
        autoComplete="name"
        placeholder="Бат Болд"
        error={nameError}
      />

      <TextField
        id="signup-email"
        label="Имэйл"
        type="email"
        value={emailAddress}
        onChange={(e) => onEmailAddressChange(e.target.value)}
        autoComplete="email"
        placeholder="ta@жишээ.com"
        error={emailError}
      />

      <TextField
        id="signup-phone"
        label="Утасны дугаар"
        type="tel"
        value={phoneNumber}
        onChange={(e) =>
          onPhoneNumberChange(e.target.value.replace(/\D/g, '').slice(0, 8))
        }
        placeholder="99112233"
        error={phoneError}
      />

      <TextField
        id="signup-password"
        label="Нууц үг"
        type="password"
        value={password}
        onChange={(e) => onPasswordChange(e.target.value)}
        autoComplete="new-password"
        placeholder="••••••••"
        error={passwordError}
      />

      <RegisterField
        value={register}
        error={registerError}
        onChange={onRegisterChange}
      />

      <div id="clerk-captcha" />

      {error ? <FormAlert message={error} /> : null}

      <SubmitButton isLoading={isLoading} loadingLabel="Түр хүлээнэ үү...">
        Бүртгүүлэх
      </SubmitButton>

      <p className="text-center text-base font-semibold text-slate-500">
        Бүртгэлтэй юу?{' '}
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
