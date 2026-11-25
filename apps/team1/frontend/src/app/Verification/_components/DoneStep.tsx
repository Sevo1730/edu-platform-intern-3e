'use client';

interface Props {
  onFinish: () => void;
}

const checks = [
  { label: 'Иргэний үнэмлэх урд тал', sub: 'Нүүр, нэр баталгаажсан' },
  { label: 'Иргэний үнэмлэх ард тал', sub: 'Баркод, регистр баталгаажсан' },
  { label: 'Нүүрний таних шалгалт', sub: 'AI шалгалтаар давсан' },
  { label: 'Гарын үсэг', sub: 'Хуулийн хүчин төгөлдөр болсон' },
];

export default function DoneStep({ onFinish }: Props) {
  return (
    <div className="flex flex-col items-center gap-7 py-2">
      {/* Success animation */}
      <div className="relative">
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #ccfbf1, #99f6e4)' }}
        >
          <svg
            width="44"
            height="44"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0d9488"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <div className="absolute inset-0 rounded-full border-2 border-teal-300 animate-ping opacity-20" />
      </div>

      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
          Баталгаажуулалт амжилттай!
        </h2>
        <p className="text-gray-400 mt-2 text-sm leading-relaxed">
          Таны мэдээлэл амжилттай бүртгэгдлээ.
          <br />
          Одоо гэрээг баталгаажуулах боломжтой.
        </p>
      </div>

      {/* Checklist */}
      <div className="w-full space-y-3">
        {checks.map((c, i) => (
          <div
            key={c.label}
            className="flex items-center gap-4 px-4 py-3.5 rounded-2xl border border-gray-100 bg-gray-50/50"
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
              style={{
                background: 'linear-gradient(135deg, #0d9488, #0f766e)',
              }}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="3"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">{c.label}</p>
              <p className="text-xs text-gray-400 mt-0.5">{c.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <button
        className="w-full py-4 rounded-2xl text-base font-semibold text-white transition-all hover:opacity-90 active:scale-[0.98]"
        style={{ background: 'linear-gradient(135deg, #0d9488, #0f766e)' }}
        onClick={onFinish}
      >
        Гэрээ рүү буцах
      </button>
    </div>
  );
}
