const benefits = [
  'Гараар тэмдэглэл хөтлөх шаардлагагүй — AI бүгдийг хийдэг тул та анхаарлаа хурал дээр төвлөрнө.',
  'Шийдвэрүүдийг мартахгүй — бүх үр дүн бичигдэж, хайх боломжтой байна.',
  'Багийн бүрэн нийцэл — хүн бүр нэг адил тодорхой тайлан авна.',
  'Бүгд хайлттай — өнгөрсөн хурал бүрийн яриаг хялбархан олно.',
];

export default function Benefits() {
  return (
    <section className="relative overflow-hidden bg-[#05080f] py-32">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Soft glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full bg-[#00d4aa] opacity-[0.04] blur-[100px]" />

      <div className="relative z-10 mx-auto max-w-2xl px-6 text-center">
        {/* Label */}
        <p className="mb-5 text-xs font-medium uppercase tracking-widest text-[#a89ef5]">
          Багууд яагаад дуртай вэ
        </p>

        {/* Headline */}
        <h2 className="mb-14 text-4xl font-extrabold tracking-[-1.5px] text-white sm:text-5xl">
          Долоо хоног бүр{' '}
          <span className="bg-gradient-to-r from-[#a89ef5] to-[#00d4aa] bg-clip-text text-transparent">
            цагаа хэмнэ.
          </span>
        </h2>

        {/* Benefit list */}
        <ul className="space-y-5">
          {benefits.map((item) => (
            <li
              key={item}
              className="flex items-start gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.025] px-6 py-5 text-left backdrop-blur-sm transition-all duration-200 hover:border-[#00d4aa]/20 hover:bg-[#00d4aa]/[0.03]"
            >
              <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-[#00d4aa]/30 bg-[#00d4aa]/10 text-[10px] text-[#00d4aa]">
                ✓
              </span>
              <span className="text-[15px] font-light leading-relaxed text-white/60">
                {item}
              </span>
            </li>
          ))}
        </ul>

        <button className="mt-12 rounded-2xl bg-[#6c5ce7] px-8 py-4 text-[15px] font-medium text-white shadow-[0_0_40px_rgba(108,92,231,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#8b7ff5] hover:shadow-[0_0_60px_rgba(108,92,231,0.5)]">
          Үнэгүй эхлэх
        </button>
      </div>
    </section>
  );
}
