'use client';

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  ReactNode,
} from 'react';
import { usePermission } from './PermissionProvider';

interface RecordingResult {
  blob: Blob;
  bookingId: string;
  durationSec: number;
  recordingId: string | null;
}

interface AudioCaptureContextValue {
  isRecording: boolean;
  isPaused: boolean;
  currentBookingId: string | null;
  startCapture: (bookingId: string) => Promise<void>;
  stopCapture: () => void;
  pauseCapture: () => void;
  resumeCapture: () => void;
  onRecordingComplete: (cb: (r: RecordingResult) => void) => () => void;
}

const AudioCaptureContext = createContext<AudioCaptureContextValue | null>(null);

export function AudioCaptureProvider({ children }: { children: ReactNode }) {
  const { micPermission } = usePermission();
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentBookingId, setCurrentBookingId] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef<number>(0);
  const bookingIdRef = useRef<string | null>(null);
  const listenersRef = useRef<Set<(r: RecordingResult) => void>>(new Set());

  // [API] POST /api/recordings — upload the full webm file + metadata.
  // Returns { recording: { id, audio_url, ... } } on success.
  async function uploadRecording(
    blob: Blob,
    durationSec: number,
    bookingId: string,
  ): Promise<string | null> {
    const form = new FormData();
    form.append('audio', blob, `${Date.now()}.webm`);
    form.append('duration', String(durationSec));
    form.append('booking_id', bookingId);

    // [API] Send multipart form to /api/recordings
    const res = await fetch('/api/recordings', { method: 'POST', body: form });

    // [API] Receive JSON { recording } or { error, detail }
    if (!res.ok) {
      console.error('Upload failed:', await res.text().catch(() => res.statusText));
      return null;
    }
    const data = await res.json().catch(() => null);
    return data?.recording?.id ?? null;
  }

  const startCapture = useCallback(
    async (bookingId: string) => {
      if (micPermission !== 'granted') {
        console.warn('Mic permission not granted');
        return;
      }
      if (!bookingId) {
        console.error('startCapture called without bookingId');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      streamRef.current = stream;
      chunksRef.current = [];
      bookingIdRef.current = bookingId;
      startTimeRef.current = Date.now();
      setCurrentBookingId(bookingId);

      const recorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
      });

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        recorderRef.current = null;

        const bookingId = bookingIdRef.current;
        bookingIdRef.current = null;

        const blob = new Blob(chunksRef.current, { type: 'audio/webm;codecs=opus' });
        const durationSec = Math.max(
          1,
          Math.round((Date.now() - startTimeRef.current) / 1000),
        );

        if (!bookingId || blob.size === 0) return;

        const recordingId = await uploadRecording(blob, durationSec, bookingId);

        // Hand the raw blob to any subscribers (e.g. MeetingProvider → transcription).
        listenersRef.current.forEach((cb) =>
          cb({ blob, bookingId, durationSec, recordingId }),
        );
      };

      recorder.start(); // no timeslice — collect one final blob
      recorderRef.current = recorder;
      setIsRecording(true);
      setIsPaused(false);
    },
    [micPermission],
  );

  const stopCapture = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
    setIsPaused(false);
  }, []);

  const pauseCapture = useCallback(() => {
    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.pause();
      setIsPaused(true);
    }
  }, []);

  const resumeCapture = useCallback(() => {
    if (recorderRef.current?.state === 'paused') {
      recorderRef.current.resume();
      setIsPaused(false);
    }
  }, []);

  const onRecordingComplete = useCallback(
    (cb: (r: RecordingResult) => void) => {
      listenersRef.current.add(cb);
      return () => {
        listenersRef.current.delete(cb);
      };
    },
    [],
  );

  return (
    <AudioCaptureContext.Provider
      value={{
        isRecording,
        isPaused,
        currentBookingId,
        startCapture,
        stopCapture,
        pauseCapture,
        resumeCapture,
        onRecordingComplete,
      }}
    >
      {children}
    </AudioCaptureContext.Provider>
  );
}

export function useAudioCapture() {
  const ctx = useContext(AudioCaptureContext);
  if (!ctx) throw new Error('useAudioCapture must be used inside AudioCaptureProvider');
  return ctx;
}
