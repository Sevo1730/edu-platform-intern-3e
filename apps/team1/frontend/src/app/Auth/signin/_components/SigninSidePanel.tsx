import { FileText } from 'lucide-react';

export const SigninSidePanel = () => {
  return (
    <section className="hidden bg-[#123764] px-12 text-white lg:flex lg:min-h-screen lg:items-center lg:justify-center">
      <div className="w-full max-w-[440px]">
        <div className="mb-12 flex h-16 w-16 items-center justify-center rounded-lg bg-emerald-500">
          <FileText className="h-8 w-8 text-white" strokeWidth={2.3} />
        </div>

        <h2 className="max-w-[420px] text-4xl font-bold leading-tight">
          <span className="whitespace-nowrap">E-Contract-д</span> тавтай морил
        </h2>

        <p className="mt-8 max-w-[460px] text-lg font-semibold leading-8 text-white/65">
          Гэрээнүүддээ хандах, явцыг хянах, багтайгаа хамтран ажиллах - бүгд нэг
          дор.
        </p>
      </div>
    </section>
  );
};
