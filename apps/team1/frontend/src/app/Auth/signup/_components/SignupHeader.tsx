type SignupHeaderProps = {
  isVerifying: boolean;
};

export const SignupHeader = ({ isVerifying }: SignupHeaderProps) => {
  return (
    <div className="mb-9">
      <h1 className="text-4xl font-bold leading-tight text-slate-900">
        {isVerifying ? 'Имэйл баталгаажуулах' : 'Бүртгэл үүсгэх'}
      </h1>
      <p className="mt-3 text-xl font-medium text-slate-500">
        {isVerifying
          ? 'Имэйл рүү явуулсан кодоо оруулна уу.'
          : 'Үнэгүй эхлэх. Кредит карт шаардлагагүй.'}
      </p>
    </div>
  );
};
