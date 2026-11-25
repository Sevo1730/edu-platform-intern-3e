'use client';

import { useEffect, useState } from 'react';

export type MeetingNote = {
  id: string;
  booking_id: string;
  transcript: string | null;
  summarization: string | null;
  created_at: string;
};

export function MeetingNotes({ bookingId }: { bookingId: string }) {
  const [note, setNote] = useState<MeetingNote | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookingId) return;
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        // [API] GET /api/meetingnotes?bookingId=... — fetch saved note for this booking
        const res = await fetch(
          `/api/meetingnotes?bookingId=${encodeURIComponent(bookingId)}`,
          { cache: 'no-store' },
        );

        // [API] Receive { note } or { error }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.error ?? 'Failed to load meeting notes.');
        }
        if (!cancelled) setNote(data?.note ?? null);
      } catch (err) {
        if (!cancelled) {
          setNote(null);
          setError(err instanceof Error ? err.message : 'Unable to load meeting notes.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  return (
    <section className="meeting-notes-panel rounded-[20px] border border-[#1e293b] bg-[#0f172a] p-6 shadow-[0_20px_50px_-30px_rgba(15,23,42,0.9)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[18px] font-extrabold text-slate-100">Meeting Notes</h2>
          <p className="text-[13px] text-slate-500 leading-6">
            Review the transcript and summary saved for this booking.
          </p>
        </div>
        <div className="rounded-[12px] bg-[#131c2e] px-4 py-2 text-[13px] text-slate-300">
          Booking ID:{' '}
          <span className="font-semibold text-slate-100">{bookingId}</span>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {loading ? (
          <div className="rounded-[16px] border border-[#334155] bg-[#111827] p-5 text-slate-400">
            Loading meeting notes...
          </div>
        ) : error ? (
          <div className="rounded-[16px] border border-[#7f1d1d] bg-[#330d0d] p-5 text-red-200">
            <p className="font-semibold">Unable to load notes</p>
            <p className="mt-2 text-sm text-red-100">{error}</p>
          </div>
        ) : note ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-[16px] border border-[#1e293b] bg-[#111827] p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[12px] uppercase tracking-[0.18em] text-slate-500">
                    Transcript
                  </p>
                  <p className="mt-1 text-[13px] text-slate-400">
                    Full meeting transcript
                  </p>
                </div>
                <span className="rounded-full bg-[#6366f122] px-3 py-1 text-[11px] font-semibold text-[#a5b4fc]">
                  {new Date(note.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <div className="max-h-[240px] overflow-y-auto whitespace-pre-line text-[14px] leading-7 text-slate-200">
                {note.transcript || 'No transcript available for this meeting.'}
              </div>
            </article>

            <article className="rounded-[16px] border border-[#1e293b] bg-[#111827] p-5">
              <div className="mb-4">
                <p className="text-[12px] uppercase tracking-[0.18em] text-slate-500">
                  Summary
                </p>
                <p className="mt-1 text-[13px] text-slate-400">
                  AI-generated summary of the conversation
                </p>
              </div>
              <div className="min-h-[240px] whitespace-pre-line break-words text-[14px] leading-7 text-slate-200">
                {note.summarization || 'No summary has been generated yet.'}
              </div>
            </article>
          </div>
        ) : (
          <div className="rounded-[16px] border border-[#334155] bg-[#111827] p-6 text-center text-slate-500">
            <div className="mb-3 text-[32px] opacity-30">📝</div>
            <p className="text-[15px] font-semibold text-slate-100">No notes found yet</p>
            <p className="mt-2 text-sm">
              Once audio is transcribed and summarized, notes will appear here.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
