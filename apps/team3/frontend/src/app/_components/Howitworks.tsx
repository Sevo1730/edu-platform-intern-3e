const steps = [
  {
    number: '01',
    title: 'Өрөө захиалах',
    description:
      'Хурлын өрөөгөө секундын дотор захиална. Бодит цагийн хүртээмж, зөрчилгүй.',
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Хурлыг эхлүүлэх',
    description:
      'Бичлэг эхлүүлнэ. AI бодит цагт сонсож, транскрипт хийж, шинжилнэ.',
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="22" />
        <line x1="8" y1="22" x2="16" y2="22" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'AI тайланг хүргэнэ',
    description:
      'Хурал дуусмагц хураангуй, даалгавар, бүрэн транскрипт шууд ирнэ.',
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        <line x1="9" y1="10" x2="15" y2="10" />
        <line x1="9" y1="14" x2="13" y2="14" />
      </svg>
    ),
  },
];

export default function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-[#060a15] py-32">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Background glow */}
      <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-[#6c5ce7] opacity-[0.06] blur-[80px]" />

      <div className="relative z-10 mx-auto max-w-5xl px-6">
        {/* Header */}
        <div className="mb-20 text-center">
          <h2 className="text-4xl font-extrabold tracking-[-1.5px] text-white sm:text-5xl">
            Гурван алхам.{' '}
            <span className="bg-gradient-to-r from-[#a89ef5] to-[#00d4aa] bg-clip-text text-transparent">
              Хүчин чармайлтгүй.
            </span>
          </h2>
          <p className="mt-4 text-base font-light text-white/40">
            Захиалгаас тайлан хүртэл — бүхэлдээ автоматаар.
          </p>
        </div>

        {/* Steps */}
        <div className="relative grid grid-cols-1 gap-10 sm:grid-cols-3">
          {/* Connector line (desktop only) */}
          <div className="pointer-events-none absolute left-0 right-0 top-[52px] hidden sm:block">
            <div className="mx-auto h-px max-w-[66%] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          </div>

          {steps.map((step) => (
            <div
              key={step.number}
              className="flex flex-col items-center text-center gap-5"
            >
              {/* Number circle */}
              <div className="relative flex h-[104px] w-[104px] items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm">
                <span className="font-extrabold text-3xl tracking-[-1px] text-white/15">
                  {step.number}
                </span>
                <div className="absolute inset-0 rounded-full bg-[#6c5ce7] opacity-[0.06] blur-lg" />
              </div>

              {/* Icon box */}
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-white/40">
                {step.icon}
              </div>

              <div>
                <h3 className="mb-2 text-[17px] font-bold tracking-[-0.4px] text-white">
                  {step.title}
                </h3>
                <p className="text-sm font-light leading-relaxed text-white/45 max-w-[220px] mx-auto">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
