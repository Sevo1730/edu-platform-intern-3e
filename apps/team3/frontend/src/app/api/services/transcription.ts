// Browser-side helpers: convert a recorded webm blob to WAV and POST it to
// our /api/transcribe endpoint (which forwards the WAV to Chimege).

function writeString(view: DataView, offset: number, str: string): void {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function audioBufferToWav(audioBuffer: AudioBuffer): ArrayBuffer {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const bytesPerSample = 2; // 16-bit PCM
  const blockAlign = numChannels * bytesPerSample;
  const numSamples = audioBuffer.length;
  const dataSize = numSamples * numChannels * bytesPerSample;

  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) channels.push(audioBuffer.getChannelData(c));

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    for (let c = 0; c < numChannels; c++) {
      const s = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }
  return buffer;
}

async function toWav(blob: Blob): Promise<ArrayBuffer> {
  const arrayBuffer = await blob.arrayBuffer();
  const ctx = new AudioContext();
  const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
  ctx.close();
  return audioBufferToWav(audioBuffer);
}

// [API] Sends full WAV buffer to /api/transcribe and receives { text }.
export async function transcribeAudio(blob: Blob): Promise<string> {
  if (!blob || blob.size === 0) throw new Error('Empty recording');

  const wavBuffer = await toWav(blob);

  // [API] POST /api/transcribe — raw WAV bytes in body
  const res = await fetch('/api/transcribe', {
    method: 'POST',
    body: wavBuffer,
    headers: { 'Content-Type': 'audio/wav' },
  });

  // [API] Receive JSON { text } or { error, detail }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error
      ? `${data.error}${data.detail ? ` — ${data.detail}` : ''}`
      : `Transcription failed (HTTP ${res.status})`;
    throw new Error(msg);
  }
  return typeof data.text === 'string' ? data.text : '';
}
