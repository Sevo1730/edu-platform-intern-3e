import Link from 'next/link';

type ForgotPasswordDoneProps = {
  message: string;
};

export const ForgotPasswordDone = ({ message }: ForgotPasswordDoneProps) => {
  return (
    <div className="space-y-7">
      {message ? (
        <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {message}
        </div>
      ) : null}

      <Link
        href="/Auth/signin"
        className="flex h-[54px] w-full items-center justify-center rounded-lg bg-emerald-600 text-base font-bold text-white shadow-[0_10px_18px_rgba(5,150,105,0.18)] transition hover:bg-emerald-700"
      >
        Нэвтрэх
      </Link>
    </div>
  );
};
