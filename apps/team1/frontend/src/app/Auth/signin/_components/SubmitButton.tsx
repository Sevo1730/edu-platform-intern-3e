import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';

type SubmitButtonProps = {
  children: ReactNode;
  isLoading: boolean;
  loadingLabel: string;
};

export const SubmitButton = ({
  children,
  isLoading,
  loadingLabel,
}: SubmitButtonProps) => {
  return (
    <button
      type="submit"
      disabled={isLoading}
      className="flex h-[54px] w-full items-center justify-center gap-3 rounded-lg bg-emerald-600 text-base font-bold text-white shadow-[0_10px_18px_rgba(5,150,105,0.18)] transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isLoading ? loadingLabel : children}
      {!isLoading ? <ArrowRight className="h-5 w-5" /> : null}
    </button>
  );
};
