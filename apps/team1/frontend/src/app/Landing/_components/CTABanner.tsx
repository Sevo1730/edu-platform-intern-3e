import { ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';

export const CTABanner = () => {
  return (
    <section className="border-y border-slate-200 bg-white px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
            <Sparkles className="h-4 w-4" />
            Үнэгүй эхлэх
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Гэрээгээ өнөөдрөөс хурдан, аюулгүй удирдаарай.
          </h2>

          <p className="mt-4 max-w-xl text-lg leading-8 text-slate-500">
            Гэрээ үүсгэх, хамтран засах, баталгаажуулах ажлаа нэг дороос
            эхлүүлээрэй.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/Auth/signup"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-7 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-600"
          >
            Үнэгүй эхлэх
            <ArrowRight className="h-4 w-4" />
          </Link>

          <a
            href="#features"
            className="inline-flex h-12 items-center justify-center rounded-lg border border-slate-300 bg-white px-7 text-base font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            Боломжууд харах
          </a>
        </div>
      </div>
    </section>
  );
};
