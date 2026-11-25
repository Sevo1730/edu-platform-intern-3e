import {
  Shield,
  ArrowRight,
  MessageSquare,
  PenTool,
  Eye,
  ChevronDown,
} from 'lucide-react';
import Link from 'next/link';

export const Hero = () => {
  return (
    <section className="relative overflow-hidden px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pb-24 lg:pt-36">
      <div className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.08),transparent_35%)]" />

      <div className="mx-auto max-w-6xl text-center">
        <div className="inline-flex items-center gap-3 rounded-full border border-emerald-200 bg-emerald-50/80 px-6 py-3 text-sm font-medium text-emerald-600">
          <Shield className="h-5 w-5" />
          <span className="text-[18px] leading-none">2,000+ баг итгэдэг</span>
          <span className="h-3 w-3 rounded-full bg-emerald-300" />
        </div>

        <h1 className="mt-8 font-display text-[56px] font-bold leading-[0.95] tracking-tight text-slate-950 sm:text-[72px] lg:text-[108px]">
          Гэрээг{' '}
          <span className="relative inline-block text-teal-700">
            хялбар, аюулгүй,
            <svg
              className="absolute left-0 top-[88%] w-full"
              viewBox="0 0 300 16"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                d="M6 10C48 4 92 3 140 6C190 9 242 7 294 10"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <br />
          хамтран боловсруулах
        </h1>

        <p className="mx-auto mt-8 max-w-3xl text-lg leading-8 text-slate-500 sm:text-xl">
          Нэг ажлын орчинд гэрээ үүсгэх, засах, хэлэлцэх, баталгаажуулах, гарын
          үсэг зурах. Шууд урьдчилж харах, AI туслах, чат, дуудлага, цахим гарын
          үсэг — бүгд нэг дор.
        </p>

        <div className="mb-16 mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/Auth/signup"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-8 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-600"
          >
            Үнэгүй эхлэх
            <ArrowRight className="h-4 w-4" />
          </Link>

          <a
            href="#how-it-works"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-8 text-base font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            Хэрхэн ажилладаг
            <ChevronDown className="h-4 w-4" />
          </a>
        </div>

        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_25px_80px_-40px_rgba(15,23,42,0.18)]">
          <div className="flex items-center gap-2 border-b border-slate-100 px-6 py-4">
            <div className="h-3 w-3 rounded-full bg-rose-300" />
            <div className="h-3 w-3 rounded-full bg-amber-300" />
            <div className="h-3 w-3 rounded-full bg-emerald-300" />
            <div className="mx-auto h-6 w-80 rounded-full bg-emerald-50" />
          </div>

          <div className="grid gap-4 bg-slate-50/70 p-4 lg:grid-cols-[200px_1fr_220px]">
            <div className="space-y-4">
              <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
                <div className="mb-5 h-3 w-24 rounded-full bg-emerald-100" />

                <div className="space-y-4">
                  {['БО', 'АК', 'ДЛ', 'СМ'].map((a, i) => (
                    <div key={a} className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold text-emerald-700">
                        {a}
                      </div>

                      <div className="flex-1 space-y-2">
                        <div className="h-2.5 w-20 rounded-full bg-slate-200" />
                        <div className="h-2 w-12 rounded-full bg-slate-100" />
                      </div>

                      <div
                        className={`h-2 w-2 rounded-full ${
                          i < 3 ? 'bg-emerald-300' : 'bg-slate-300'
                        }`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
                <div className="mb-4 h-3 w-16 rounded-full bg-slate-200" />
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="h-5 w-5 rounded-md bg-slate-100" />
                      <div className="h-2 w-full rounded-full bg-slate-100" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-100">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Eye className="h-4 w-4 text-emerald-500" />
                  <div className="h-3 w-32 rounded-full bg-slate-200" />
                </div>
                <PenTool className="h-4 w-4 text-slate-400" />
              </div>

              <div className="rounded-xl border border-slate-100 bg-white p-6">
                <div className="mx-auto mb-5 h-4 w-64 rounded-full bg-slate-200" />
                <div className="mx-auto mb-6 h-3 w-36 rounded-full bg-slate-100" />

                <div className="space-y-3">
                  <div className="h-3 w-full rounded-full bg-slate-100" />
                  <div className="h-3 w-11/12 rounded-full bg-slate-100" />
                  <div className="h-3 w-10/12 rounded-full bg-slate-100" />
                  <div className="h-3 w-9/12 rounded-full bg-emerald-100" />
                  <div className="h-3 w-full rounded-full bg-slate-100" />
                  <div className="h-3 w-10/12 rounded-full bg-slate-100" />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
                <div className="mb-4 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-emerald-500" />
                  <div className="h-3 w-16 rounded-full bg-emerald-100" />
                </div>

                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="mt-1 h-7 w-7 rounded-full bg-slate-100" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 rounded-full bg-slate-100" />
                        <div
                          className={`h-3 rounded-full ${
                            i === 1
                              ? 'w-11/12 bg-emerald-100'
                              : 'w-10/12 bg-slate-100'
                          }`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
                <div className="mb-4 h-3 w-24 rounded-full bg-emerald-100" />
                <div className="space-y-2">
                  <div className="h-2.5 w-full rounded-full bg-slate-100" />
                  <div className="h-2.5 w-10/12 rounded-full bg-slate-100" />
                  <div className="h-2.5 w-8/12 rounded-full bg-slate-100" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
