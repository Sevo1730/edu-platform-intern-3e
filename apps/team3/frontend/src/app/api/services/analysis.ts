// Browser-side helper: sends transcript to /api/analyze and returns the
// summary as a plain string.

// [API] POST /api/analyze with { text } → receive { summary }
export async function analyzeTranscript(text: string): Promise<string> {
  const res = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });

  // [API] Receive JSON { summary } or { error }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error ?? `Analysis failed (HTTP ${res.status})`);
  }
  return typeof data.summary === 'string' ? data.summary : '';
}
