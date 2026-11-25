'use client';

import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-hidden font-sans" style={{ background: '#0d0d1f' }}>

      {/* Decorative purple circle top-center */}
      <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-28 w-72 h-72 rounded-full opacity-15" style={{ background: '#6C63FF' }} />

      {/* ── NAVBAR ── */}
      <nav className="relative z-10 flex items-center justify-start px-10 py-5">
        <Link href="/" className="flex items-center gap-2 select-none">
          <span className="w-8 h-8 rounded-full flex items-center justify-center text-white font-black text-sm" style={{ background: '#6C63FF' }}>O</span>
          <span className="font-extrabold text-lg tracking-tight" style={{ color: '#ffffff' }}>
            Only<span style={{ color: '#6C63FF' }}>Students</span>
          </span>
        </Link>
      </nav>

      {/* ── HERO ── */}
      <section className="relative z-10 flex flex-col items-center text-center px-6 pt-20 pb-20">

        {/* Dots */}
        <div className="flex gap-1.5 mb-8">
          {[...Array(5)].map((_, i) => (
            <span key={i} className="w-2 h-2 rounded-full" style={{ background: i % 2 === 0 ? '#6C63FF' : '#FFD700', opacity: 0.7 }} />
          ))}
        </div>

        {/* Headline */}
        <h1 className="text-[58px] font-black leading-[1.06] tracking-tight max-w-3xl mb-6" style={{ color: '#ffffff' }}>
          Шилдэг багшаас{' '}
          <span className="relative inline-block">
            <svg className="absolute -inset-3 w-[calc(100%+24px)] h-[calc(100%+24px)] pointer-events-none" viewBox="0 0 120 56" preserveAspectRatio="none" fill="none">
              <ellipse cx="60" cy="28" rx="58" ry="26" stroke="#6C63FF" strokeWidth="2.5" strokeDasharray="6 3" />
            </svg>
            <span style={{ color: '#6C63FF' }}>суралц,</span>
          </span>
          {' '}өөрийн{' '}
          <span style={{ color: '#FFD700' }}>нөхцөлд.</span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg leading-relaxed max-w-xl mb-8" style={{ color: 'rgba(255,255,255,0.55)' }}>
          Мэргэжлийн багш нараас хичээл авч, файл материал үзэж,
          AI чатботоор асуулт тавь — бүгд нэг дор, чиний цагаар.
        </p>

        {/* Auth buttons */}
        <div className="flex gap-3 mb-10">
          <Link href="/login" className="px-10 py-3 rounded-2xl text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95" style={{ background: '#6C63FF', boxShadow: '0 4px 16px rgba(108,99,255,0.3)' }}>
            Нэвтрэх
          </Link>
          <Link href="/signup" className="px-10 py-3 rounded-2xl text-sm font-semibold transition-all active:scale-95" style={{ color: '#6C63FF', border: '1.5px solid #6C63FF', background: 'transparent' }}>
            Бүртгүүлэх
          </Link>
        </div>

        {/* Trust badges */}
        <div className="flex items-center justify-center gap-8">
          {[
            { text: '4.9 Үнэлгээ', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="#FFD700" stroke="#FFD700" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg> },
            { text: '500+ Хичээл', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6C63FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg> },
            { text: 'Мэргэжлийн багш', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6C63FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
          ].map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-1.5">
              {icon}
              <span className="text-xs font-semibold" style={{ color: 'rgba(255,255,255,0.5)' }}>{text}</span>
            </div>
          ))}
        </div>

      </section>

      {/* Dot grid decoration */}
      <div className="pointer-events-none fixed bottom-8 right-8 opacity-20">
        <div className="grid grid-cols-5 gap-2">
          {[...Array(25)].map((_, i) => (
            <span key={i} className="w-1.5 h-1.5 rounded-full block" style={{ background: '#6C63FF' }} />
          ))}
        </div>
      </div>

      {/* ── WHY CHOOSE US ── */}
      <section className="py-24 px-6" style={{ background: '#0d0d1f' }}>
        <div className="max-w-5xl mx-auto">

          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4" style={{ background: 'rgba(108,99,255,0.15)', color: '#6C63FF' }}>
              Яагаад биднийг сонгох вэ?
            </span>
            <h2 className="text-4xl font-black tracking-tight" style={{ color: '#ffffff' }}>
              Суралцах шинэ арга зам —{' '}
              <span style={{ color: '#6C63FF' }}>чинийх</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: '🎓', title: 'Багшаа өөрөө сонго',      desc: 'Хичээлийн чиглэл, үнэлгээ, захиалагчийн тоогоор шүүж өөрт тохирсон багшаа олоорой.', accent: '#6C63FF', bg: 'rgba(108,99,255,0.12)' },
              { icon: '🤖', title: 'AI чатбот туслагч',       desc: 'Багш тус бүр өөрийн AI туслагчтай. Хүссэн үедээ асуулт тавьж, хариулт аваарай.',       accent: '#FFD700', bg: 'rgba(255,215,0,0.1)' },
              { icon: '📁', title: 'Олон төрлийн материал',   desc: 'Видео, PDF, Word, Excel, PowerPoint — бүх төрлийн файлаар хичээллэх боломжтой.',         accent: '#6C63FF', bg: 'rgba(108,99,255,0.12)' },
              { icon: '⏰', title: 'Цагийн уян хатан байдал', desc: 'Өөрийн хуваарьт тохируулан суралц. Хаана ч, хэзээ ч нэвтэрч хичээллэ.',                 accent: '#FFD700', bg: 'rgba(255,215,0,0.1)' },
              { icon: '👥', title: 'Нийгэмлэг чат',           desc: 'Нэг багшийн оюутнууд хоорондоо харилцаж, хамтран суралцах орчин бүрдсэн.',               accent: '#6C63FF', bg: 'rgba(108,99,255,0.12)' },
              { icon: '📊', title: 'Явцаа хянах',             desc: 'Хичээл бүрийг дуусгасан эсэхийг тэмдэглэж, суралцах ахицаа дэлгэцэн харах.',             accent: '#FFD700', bg: 'rgba(255,215,0,0.1)' },
            ].map(({ icon, title, desc, accent, bg }) => (
              <div key={title} className="rounded-3xl p-6 flex flex-col gap-4 transition-all hover:-translate-y-1 hover:shadow-lg" style={{ border: '1px solid rgba(255,255,255,0.07)', background: '#1a1a2e' }}>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style={{ background: bg }}>{icon}</div>
                <div>
                  <p className="font-black text-base mb-1.5" style={{ color: '#ffffff' }}>{title}</p>
                  <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.5)' }}>{desc}</p>
                </div>
                <div className="mt-auto">
                  <span className="text-xs font-bold" style={{ color: accent }}>Дэлгэрэнгүй →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
