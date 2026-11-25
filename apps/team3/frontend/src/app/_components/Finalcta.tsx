export default function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-[#05080f] py-40">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Large centered glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] rounded-full bg-[#6c5ce7] opacity-[0.12] blur-[120px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[300px] rounded-full bg-[#00d4aa] opacity-[0.05] blur-[80px]" />

      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
        <h2 className="mb-6 text-5xl font-extrabold leading-[1.06] tracking-[-2px] text-white sm:text-6xl md:text-7xl">
          AI хурлуудыг{' '}
          <span className="bg-gradient-to-r from-[#a89ef5] to-[#00d4aa] bg-clip-text text-transparent">
            удирдаг болог.
          </span>
        </h2>

        <p className="mb-12 text-lg font-light text-white/40">
          Гараар тэмдэглэл хөтлөхөө больсон олон мянган багуудтай нэгд.
        </p>

        <button className="rounded-2xl bg-[#6c5ce7] px-12 py-5 text-[16px] font-medium text-white shadow-[0_0_60px_rgba(108,92,231,0.5),0_0_120px_rgba(108,92,231,0.2)] transition-all duration-250 hover:-translate-y-1 hover:scale-[1.02] hover:bg-[#8b7ff5] hover:shadow-[0_0_80px_rgba(108,92,231,0.6),0_0_160px_rgba(108,92,231,0.25)]">
          Үнэгүй эхлэх
        </button>

        <p className="mt-6 text-[13px] text-white/20">
          No credit card required · Free forever plan available
        </p>
      </div>
    </section>
  );
}
