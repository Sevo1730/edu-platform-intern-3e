import { FileText } from 'lucide-react';

type AuthSidePanelProps = {
  isVerifying: boolean;
};

export const AuthSidePanel = ({ isVerifying }: AuthSidePanelProps) => {
  return (
    <section className="hidden bg-[#123764] px-12 text-white lg:flex lg:min-h-screen lg:items-center lg:justify-center">
      <div className="w-full max-w-[440px]">
        <div className="mb-12 flex h-16 w-16 items-center justify-center rounded-lg bg-emerald-500">
          <FileText className="h-8 w-8 text-white" strokeWidth={2.3} />
        </div>

        <h2 className="max-w-[420px] text-4xl font-bold leading-tight">
          {isVerifying ? (
            'Имэйлээ баталгаажуулаарай'
          ) : (
            <>
              <span className="whitespace-nowrap">E-Contract-г</span> өнөөдөр
              эхлүүлээрэй
            </>
          )}
        </h2>

        <p className="mt-8 max-w-[460px] text-lg font-semibold leading-8 text-white/65">
          {isVerifying
            ? 'Баталгаажуулах кодоо оруулаад гэрээнүүдээ удирдаж эхлээрэй.'
            : 'Гэрээ үүсгэх, аюулгүй хамтран ажиллах - хэдхэн минутад бэлэн.'}
        </p>
      </div>
    </section>
  );
};
