const integrations = [
  {
    name: 'Google Calendar',
    icon: (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
  {
    name: 'Slack',
    icon: (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14.5 10c-.83 0-1.5-.67-1.5-1.5v-5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5z" />
        <path d="M20.5 10H19V8.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
        <path d="M9.5 14c.83 0 1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5S8 21.33 8 20.5v-5c0-.83.67-1.5 1.5-1.5z" />
        <path d="M3.5 14H5v1.5c0 .83-.67 1.5-1.5 1.5S2 16.33 2 15.5 2.67 14 3.5 14z" />
        <path d="M14 14.5c0-.83.67-1.5 1.5-1.5h5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5z" />
        <path d="M15.5 19H14v1.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5-.67-1.5-1.5-1.5z" />
        <path d="M10 9.5C10 8.67 9.33 8 8.5 8h-5C2.67 8 2 8.67 2 9.5S2.67 11 3.5 11h5c.83 0 1.5-.67 1.5-1.5z" />
        <path d="M8.5 5H10V3.5C10 2.67 9.33 2 8.5 2S7 2.67 7 3.5 7.67 5 8.5 5z" />
      </svg>
    ),
  },
  {
    name: 'Microsoft Teams',
    icon: (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M17 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
        <path d="M21 21v-2a4 4 0 0 0-4-4h-1" />
        <path d="M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
        <path d="M3 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2" />
      </svg>
    ),
  },
  {
    name: 'Notion',
    icon: (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    ),
  },
  {
    name: 'Zoom',
    icon: (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polygon points="23 7 16 12 23 17 23 7" />
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
      </svg>
    ),
  },
];

export default function Integrations() {
  return (
    <section className="relative overflow-hidden bg-[#060a15] py-32">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
        <p className="mb-5 text-xs font-medium uppercase tracking-widest text-[#a89ef5]">
          Интеграци
        </p>
        <h2 className="mb-14 text-4xl font-extrabold tracking-[-1.5px] text-white sm:text-5xl">
          Таны хэрэглэдэг{' '}
          <span className="bg-gradient-to-r from-[#a89ef5] to-[#00d4aa] bg-clip-text text-transparent">
            хэрэгслүүдтэй ажилладаг.
          </span>
        </h2>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {integrations.map((integration) => (
            <div
              key={integration.name}
              className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-6 py-3.5 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#6c5ce7]/30 hover:bg-[#6c5ce7]/[0.05] hover:shadow-[0_12px_40px_rgba(0,0,0,0.3)]"
            >
              <span className="text-white/50">{integration.icon}</span>
              <span className="text-[14px] font-medium text-white/60">
                {integration.name}
              </span>
            </div>
          ))}
        </div>

        <p className="mt-10 text-sm font-light text-white/25">
          Болон бусад олон — үндсэн API дэмжлэгтэй.
        </p>
      </div>
    </section>
  );
}
