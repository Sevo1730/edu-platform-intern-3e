import type { ResetStep } from './types';

type ForgotPasswordHeaderProps = {
  step: ResetStep;
};

const stepContent: Record<ResetStep, { title: string; description: string }> = {
  email: {
    title: 'Нууц үг сэргээх',
    description: 'Бүртгэлтэй имэйлээ оруулаад баталгаажуулах код аваарай.',
  },
  code: {
    title: 'Код баталгаажуулах',
    description: 'Имэйлээр ирсэн кодыг оруулна уу.',
  },
  password: {
    title: 'Шинэ нууц үг',
    description: 'Дараагийн нэвтрэлтдээ ашиглах шинэ нууц үгээ тохируулна уу.',
  },
  done: {
    title: 'Нууц үг шинэчлэгдлээ',
    description: 'Одоо шинэ нууц үгээрээ нэвтэрч болно.',
  },
};

export const ForgotPasswordHeader = ({ step }: ForgotPasswordHeaderProps) => {
  const { title, description } = stepContent[step];

  return (
    <div className="mb-9">
      <h1 className="text-4xl font-bold leading-tight text-slate-900">
        {title}
      </h1>
      <p className="mt-3 text-xl font-medium text-slate-500">{description}</p>
    </div>
  );
};
