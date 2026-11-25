import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const BUCKET = 'audiorecords';

// Service-role client — stays server-side only.
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_API_URL!,
  process.env.SERVICE_ROLE_KEY!,
);

// [API] POST /api/recordings/signed-url — accepts { audioUrl } (a path or legacy full URL)
//   and returns { signedUrl } for <audio> playback.
export async function POST(req: NextRequest) {
  try {
    console.log(
      'key checks:',
      process.env.NEXT_PUBLIC_SUPABASE_API_URL!,
      process.env.SERVICE_ROLE_KEY!,
    );
    // [API] Read { audioUrl } from request body
    const { audioUrl } = (await req.json().catch(() => ({}))) as {
      audioUrl?: string;
    };

    if (!audioUrl || typeof audioUrl !== 'string') {
      return NextResponse.json(
        { error: 'audioUrl is required' },
        { status: 400 },
      );
    }

    const filePath = extractObjectPath(audioUrl);
    if (!filePath) {
      return NextResponse.json({ error: 'Invalid audio URL' }, { status: 400 });
    }

    const { data, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(filePath, 3600);

    if (error) {
      console.error('createSignedUrl error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // [API] Respond with { signedUrl }
    return NextResponse.json({ signedUrl: data.signedUrl });
  } catch (e) {
    console.error('POST /api/recordings/signed-url error:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Failed to sign URL' },
      { status: 500 },
    );
  }
}

// Accepts either a bare object path (what we store now) or a legacy Supabase URL
// (`.../storage/v1/object/[public|sign]/{bucket}/{path}`) and returns the object path.
function extractObjectPath(value: string): string | null {
  if (!value.startsWith('http')) return value.replace(/^\/+/, '') || null;

  const markers = [
    `/object/public/${BUCKET}/`,
    `/object/sign/${BUCKET}/`,
    `/object/${BUCKET}/`,
  ];
  for (const marker of markers) {
    const idx = value.indexOf(marker);
    if (idx !== -1) {
      const rest = value.slice(idx + marker.length);
      return rest.split('?')[0] || null;
    }
  }
  return null;
}
