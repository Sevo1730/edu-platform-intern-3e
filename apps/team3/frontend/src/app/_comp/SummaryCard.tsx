'use client';

export function SummaryCard({
  summary,
  lang,
}: {
  summary: string;
  lang: string;
}) {
  if (!summary) return null;
  return (
    <div className="rounded-md bg-[#0f172a] p-3 text-[12px] text-slate-300 space-y-2">
      <div className="text-[10px] uppercase tracking-wider text-slate-500">
        {lang === 'MN' ? 'Дүгнэлт' : 'Summary'}
      </div>
      <p className="whitespace-pre-line leading-6 text-slate-200">{summary}</p>
    </div>
  );
}
