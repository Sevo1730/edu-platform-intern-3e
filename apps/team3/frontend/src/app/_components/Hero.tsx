export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#05080f]">
      {/* Ambient glow layers */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[800px] h-[500px] rounded-full bg-[#6c5ce7] opacity-10 blur-[120px]" />
        <div className="absolute left-1/2 bottom-0 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-[#00d4aa] opacity-5 blur-[100px]" />
      </div>

      {/* Subtle grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
        {/* Badge */}
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#6c5ce7]/30 bg-[#6c5ce7]/10 px-4 py-1.5">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#00d4aa]" />
          <span className="text-xs font-medium uppercase tracking-widest text-[#a89ef5]">
            Meeting-ээ AI-д даатга
          </span>
        </div>

        {/* Headline */}
        <h1 className="mb-6 text-5xl font-extrabold leading-[1.06] tracking-[-2px] text-white sm:text-6xl md:text-7xl">
          Сонсдог, сэтгэдэг{' '}
          <span className="bg-gradient-to-r from-[#a89ef5] to-[#00d4aa] bg-clip-text text-transparent">
            ухаалаг хурлын
          </span>
          <br />
          өрөөнүүд.
        </h1>

        {/* Description */}
        <p className="mx-auto mb-10 max-w-xl text-lg font-light leading-relaxed text-white/50">
          Өрөө захиалах нь зөвхөн эхлэл байв. Одоо таны хурлууд автоматаар
          бичлэг хийж, хураангуйлж, үйл ажиллагааны зүйлсийг гаргаж ирнэ.
        </p>

        {/* CTAs */}
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
        </div>
      </div>
    </section>
  );
}
