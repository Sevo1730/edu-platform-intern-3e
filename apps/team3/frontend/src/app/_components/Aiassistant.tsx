const features = [
  {
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="22" />
        <line x1="8" y1="22" x2="16" y2="22" />
      </svg>
    ),
    title: 'Дуут тэмдэглэл бичлэг',
    description: 'Хурлын хэлэлцүүлгийг шууд өндөр чанартайгаар бичиж авна.',
  },
  {
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
    title: 'AI Хурлын хураангуй',
    description: 'Хурал дуусмагц шууд ухаалаг хураангуй автоматаар гарна.',
  },
  {
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="9 11 12 14 22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
    title: 'Үйл ажиллагааны зүйлс гаргах',
    description: 'AI нь яриа бүрээс даалгавар, хариуцагч, хугацааг илрүүлнэ.',
  },
  {
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
    title: 'Бүрэн транскрипт',
    description: 'Өнгөрсөн бүх хурлын хэлэлцүүлгийг хайж олох боломжтой.',
  },
  {
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
      </svg>
    ),
    title: 'Хуваалцах тайлан',
    description: 'Хурлын тэмдэглэлийг нэг товшилтоор бүх багт илгээнэ.',
  },
];

export default function AiAssistant() {
  return (
    <section className="relative overflow-hidden bg-[#05080f] py-32">
      {/* Subtle top border gradient */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Background glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] rounded-full bg-[#6c5ce7] opacity-[0.07] blur-[100px]" />

      <div className="relative z-10 mx-auto max-w-5xl px-6">
        {/* Section header */}
        <div className="mb-16 flex flex-col items-center text-center gap-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#6c5ce7]/30 bg-[#6c5ce7]/10 px-4 py-1.5">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#00d4aa]" />
            <span className="text-xs font-medium uppercase tracking-widest text-[#a89ef5]">
              AI Хурлын Туслагч
            </span>
          </div>
          <h2 className="text-4xl font-extrabold tracking-[-1.5px] text-white sm:text-5xl">
            Таны хурлууд одоо{' '}
            <span className="bg-gradient-to-r from-[#a89ef5] to-[#00d4aa] bg-clip-text text-transparent">
              өөрсдөө бичигдэнэ.
            </span>
          </h2>
        </div>

        {/* Feature cards grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <div
              key={f.title}
              className={`group relative rounded-2xl border border-white/[0.07] bg-white/[0.03] p-7 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#6c5ce7]/30 hover:bg-[#6c5ce7]/5 hover:shadow-[0_20px_60px_rgba(0,0,0,0.4)] ${
                i === 4 ? 'sm:col-span-2 lg:col-span-1' : ''
              }`}
            >
              {/* Top shimmer on hover */}
              <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl bg-gradient-to-r from-transparent via-[#6c5ce7]/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.05] text-white/60">
                {f.icon}
              </div>
              <h3 className="mb-2 text-[15px] font-semibold tracking-[-0.3px] text-white">
                {f.title}
              </h3>
              <p className="text-sm font-light leading-relaxed text-white/45">
                {f.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
