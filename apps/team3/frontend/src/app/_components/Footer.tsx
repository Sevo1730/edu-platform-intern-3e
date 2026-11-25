export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-[#05080f]">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[#6c5ce7] shadow-[0_0_8px_#6c5ce7]" />
            <span className="text-[15px] font-bold tracking-[-0.3px] text-white">
              Meeting Room AI
            </span>
          </div>

          {/* Links */}
          <div className="flex items-center gap-6">
            <a href="#" className="text-[13px] text-white/30 transition-colors hover:text-white/60">
              Room Booking
            </a>
            <a href="#" className="text-[13px] text-white/30 transition-colors hover:text-white/60">
              Voice Note
            </a>
            <a href="#" className="text-[13px] text-white/30 transition-colors hover:text-white/60">
              Ai Summary
            </a>
          </div>

          {/* Copyright */}
          <p className="text-[12px] text-white/20">
            © 2025 Meeting Room AI
          </p>
        </div>
      </div>
    </footer>
  );
}