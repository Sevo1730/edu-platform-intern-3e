'use client';

import { Eye, EyeOff } from 'lucide-react';
import type {
  ChangeEventHandler,
  HTMLAttributes,
  HTMLInputTypeAttribute,
} from 'react';
import { useState } from 'react';

type TextFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  placeholder: string;
  autoComplete?: string;
  error?: string;
  inputMode?: HTMLAttributes<HTMLInputElement>['inputMode'];
  type?: HTMLInputTypeAttribute;
};

export const TextField = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  inputMode,
  type = 'text',
}: TextFieldProps) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isPasswordField = type === 'password';
  const inputType = isPasswordField && isPasswordVisible ? 'text' : type;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-3 block text-base font-semibold text-slate-900"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={inputType}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          inputMode={inputMode}
          className={`h-[54px] w-full rounded-lg border border-slate-200 bg-transparent py-0 pl-4 ${
            isPasswordField ? 'pr-14' : 'pr-4'
          } text-lg font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10`}
          placeholder={placeholder}
        />
        {isPasswordField ? (
          <button
            type="button"
            onClick={() => setIsPasswordVisible((current) => !current)}
            aria-label={isPasswordVisible ? 'Нууц үг нуух' : 'Нууц үг харах'}
            aria-pressed={isPasswordVisible}
            className="absolute right-4 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          >
            {isPasswordVisible ? (
              <EyeOff aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Eye aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        ) : null}
      </div>
      {error ? (
        <p className="mt-2 text-sm font-medium text-red-600">{error}</p>
      ) : null}
    </div>
  );
};
