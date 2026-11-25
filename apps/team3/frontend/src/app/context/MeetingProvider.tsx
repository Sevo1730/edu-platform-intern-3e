'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from 'react';
import { useAudioCapture } from './AudioCaptureProvider';
import { transcribeAudio } from '../api/services/transcription';
import { analyzeTranscript } from '../api/services/analysis';

interface MeetingContextValue {
  transcript: string;
  summary: string;
  isTranscribing: boolean;
  isAnalyzing: boolean;
  transcriptionError: string | null;
  analysisError: string | null;
  activeBookingId: string | null;
  triggerAnalysis: () => Promise<void>;
  reset: () => void;
}

const MeetingContext = createContext<MeetingContextValue | null>(null);

export function MeetingProvider({ children }: { children: ReactNode }) {
  const { onRecordingComplete, isRecording } = useAudioCapture();

  const [transcript, setTranscript] = useState<string>('');
  const [summary, setSummary] = useState<string>('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [transcriptionError, setTranscriptionError] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [activeBookingId, setActiveBookingId] = useState<string | null>(null);

  const transcriptRef = useRef<string>('');
  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  // Reset state when a new recording session starts.
  useEffect(() => {
    if (isRecording) {
      setTranscript('');
      setSummary('');
      setTranscriptionError(null);
      setAnalysisError(null);
    }
  }, [isRecording]);

  // [API] When recording finishes, send the FULL webm → transcribe route.
  useEffect(() => {
    const unsubscribe = onRecordingComplete(async ({ blob, bookingId }) => {
      setActiveBookingId(bookingId);
      setIsTranscribing(true);
      setTranscriptionError(null);
      try {
        // [API] POST /api/transcribe (via transcribeAudio) — waits for Chimege to finish
        const text = await transcribeAudio(blob);
        setTranscript(text);

        // [API] Persist transcript immediately (summary filled in later if user clicks).
        await saveMeetingNote(bookingId, text, '');
      } catch (err) {
        console.error('transcribe failed:', err);
        setTranscriptionError(err instanceof Error ? err.message : 'Transcription failed');
      } finally {
        setIsTranscribing(false);
      }
    });
    return unsubscribe;
  }, [onRecordingComplete]);

  const triggerAnalysis = async () => {
    const text = transcriptRef.current.trim();
    if (!text || !activeBookingId) return;

    setIsAnalyzing(true);
    setAnalysisError(null);
    try {
      // [API] POST /api/analyze — receive plain-string summary
      const summaryText = await analyzeTranscript(text);
      setSummary(summaryText);

      // [API] POST /api/meetingnotes — persist transcript + summary
      await saveMeetingNote(activeBookingId, text, summaryText);
    } catch (err) {
      console.error('analyze failed:', err);
      setAnalysisError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setTranscript('');
    setSummary('');
    setTranscriptionError(null);
    setAnalysisError(null);
    setActiveBookingId(null);
  };

  return (
    <MeetingContext.Provider
      value={{
        transcript,
        summary,
        isTranscribing,
        isAnalyzing,
        transcriptionError,
        analysisError,
        activeBookingId,
        triggerAnalysis,
        reset,
      }}
    >
      {children}
    </MeetingContext.Provider>
  );
}

// [API] POST /api/meetingnotes — upsert note row for this booking.
async function saveMeetingNote(
  bookingId: string,
  transcript: string,
  summarization: string,
) {
  try {
    const res = await fetch('/api/meetingnotes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingId, transcript, summarization }),
    });
    if (!res.ok) {
      console.error('saveMeetingNote failed:', await res.text().catch(() => res.statusText));
    }
  } catch (err) {
    console.error('saveMeetingNote error:', err);
  }
}

export function useMeeting() {
  const ctx = useContext(MeetingContext);
  if (!ctx) throw new Error('useMeeting must be used inside MeetingProvider');
  return ctx;
}
