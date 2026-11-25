'use client';

import { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';

type Participant = {
  id: string;
  name: string;
  isSpeaking: boolean;
};

type CallNotice = {
  type: 'join' | 'leave';
  message: string;
  timestamp: number;
};

type IncomingCall = {
  callerId: string;
  callerName: string;
  timestamp: number;
};

export const useWebRTC = ({
  contractId,
  userId,
  userName,
}: {
  contractId: string;
  userId: string;
  userName: string;
}) => {
  const [isInCall, setIsInCall] = useState(false);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [callNotice, setCallNotice] = useState<CallNotice | null>(null);
  const [incomingCall, setIncomingCall] = useState<IncomingCall | null>(null);
  const [callDuration, setCallDuration] = useState(0);

  const socketRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const pcs = useRef(new Map<string, RTCPeerConnection>());
  const remoteAudiosRef = useRef(new Map<string, HTMLAudioElement>());
  const audioContextRef = useRef<AudioContext | null>(null);
  const ringIntervalRef = useRef<number | null>(null);
  const isInCallRef = useRef(false);
  const participantsRef = useRef<Participant[]>([]);
  const connectedAtRef = useRef<number | null>(null);

  useEffect(() => {
    if (!contractId || !userId) {
      return;
    }

    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL!, {
      transports: ['websocket'],
    });

    socketRef.current = socket;
    socket.on('connect', () => {
      socket.emit('join_room', contractId);
    });

    socket.on('call-participants', async (data: any) => {
      const currentParticipants = Array.isArray(data?.participants)
        ? data.participants
        : [];

      setIncomingCall(null);

      for (const participant of currentParticipants) {
        if (participant.userId === userId) continue;
        addParticipant(participant.userId, participant.user.name);
      }
    });

    socket.on('user-joined-call', async (data: any) => {
      if (data.userId === userId) return;

      if (!isInCallRef.current) {
        setIncomingCall({
          callerId: data.userId,
          callerName: data.user.name,
          timestamp: Date.now(),
        });
        setCallNotice({
          type: 'join',
          message: `${data.user.name} тан руу залгаж байна`,
          timestamp: Date.now(),
        });
        void playSignalTone('incoming');
        return;
      }

      addParticipant(data.userId, data.user.name);
      setCallNotice({
        type: 'join',
        message: `${data.user.name} дуудлагад нэгдлээ`,
        timestamp: Date.now(),
      });
      void playSignalTone('join');
      await createOffer(data.userId);
    });

    socket.on('user-left-call', (data: any) => {
      removeParticipant(data.userId);
      closePeerConnection(data.userId);
      setCallNotice({
        type: 'leave',
        message: `${data.userName} дуудлагаас гарлаа`,
        timestamp: Date.now(),
      });
      void playSignalTone('leave');
    });

    socket.on('offer', async (data: any) => {
      if (data.userName) {
        const alreadyListed = participantsRef.current.some(
          (participant) => participant.id === data.from,
        );

        if (!alreadyListed) {
          addParticipant(data.from, data.userName);

          if (isInCallRef.current) {
            setCallNotice({
              type: 'join',
              message: `${data.userName} дуудлагад нэгдлээ`,
              timestamp: Date.now(),
            });
            void playSignalTone('join');
          }
        }
      }

      await handleOffer(data.from, data.offer);
    });

    socket.on('answer', async (data: any) => {
      await handleAnswer(data.from, data.answer);
    });

    socket.on('ice-candidate', async (data: any) => {
      const pc = pcs.current.get(data.from);
      if (pc) await pc.addIceCandidate(data.candidate);
    });

    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      pcs.current.forEach((pc) => pc.close());
      pcs.current.clear();
      remoteAudiosRef.current.forEach((audio) => {
        audio.pause();
        audio.srcObject = null;
      });
      remoteAudiosRef.current.clear();
      stopRinging();
      audioContextRef.current?.close().catch(() => {});
      audioContextRef.current = null;
      socket.disconnect();
    };
  }, [contractId, userId, userName]);

  useEffect(() => {
    isInCallRef.current = isInCall;
  }, [isInCall]);

  useEffect(() => {
    participantsRef.current = participants;
  }, [participants]);

  useEffect(() => {
    if (!callNotice) return;

    const timeout = window.setTimeout(() => {
      setCallNotice((current) =>
        current?.timestamp === callNotice.timestamp ? null : current,
      );
    }, 2500);

    return () => window.clearTimeout(timeout);
  }, [callNotice]);

  useEffect(() => {
    if (participants.length > 0) {
      stopRinging();
    }
  }, [participants.length]);

  useEffect(() => {
    if (!isInCall || participants.length === 0) {
      connectedAtRef.current = null;
      setCallDuration(0);
      return;
    }

    if (!connectedAtRef.current) {
      connectedAtRef.current = Date.now();
    }

    const interval = window.setInterval(() => {
      if (!connectedAtRef.current) return;
      setCallDuration(
        Math.floor((Date.now() - connectedAtRef.current) / 1000),
      );
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isInCall, participants.length]);

  // CALL START
  const startCall = async () => {
    if (!contractId || !userId) {
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      streamRef.current = stream;

      socketRef.current?.emit('join-call', {
        contractId,
        userId,
        userName,
      });

      setIncomingCall(null);
      void playSignalTone('self-join');
      startRinging();
      setIsInCall(true);
      return true;
    } catch (err) {
      console.error('Mic permission error:', err);
      return false;
    }
  };

  const endCall = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    stopRinging();
    void playSignalTone('end');

    pcs.current.forEach((pc) => pc.close());
    pcs.current.clear();
    remoteAudiosRef.current.forEach((audio) => {
      audio.pause();
      audio.srcObject = null;
    });
    remoteAudiosRef.current.clear();

    setParticipants([]);
    setIsInCall(false);
    setIncomingCall(null);
    setCallDuration(0);
    connectedAtRef.current = null;

    socketRef.current?.emit('leave-call');
  };

  const toggleMic = () => {
    const track = streamRef.current?.getAudioTracks()[0];
    if (!track) return;

    track.enabled = !track.enabled;
    setIsMicMuted(!track.enabled);
  };

  const toggleSpeaker = () => {
    const nextMuted = !isSpeakerMuted;
    remoteAudiosRef.current.forEach((audio) => {
      audio.muted = nextMuted;
    });
    setIsSpeakerMuted(nextMuted);
  };

  // PARTICIPANTS
  const addParticipant = (id: string, name: string) => {
    setParticipants((prev) =>
      prev.some((p) => p.id === id)
        ? prev
        : [...prev, { id, name, isSpeaking: false }],
    );
  };

  const removeParticipant = (id: string) => {
    setParticipants((prev) => prev.filter((p) => p.id !== id));
  };

  const closePeerConnection = (id: string) => {
    pcs.current.get(id)?.close();
    pcs.current.delete(id);

    const audio = remoteAudiosRef.current.get(id);
    if (audio) {
      audio.pause();
      audio.srcObject = null;
      remoteAudiosRef.current.delete(id);
    }
  };

  const getAudioContext = async () => {
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!AudioCtx) return null;

    if (!audioContextRef.current) {
      audioContextRef.current = new AudioCtx();
    }

    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    return ctx;
  };

  const playDualTone = ({
    ctx,
    gain,
    start,
    duration,
    frequencies,
    type = 'sine',
    volume = 0.075,
  }: {
    ctx: AudioContext;
    gain: GainNode;
    start: number;
    duration: number;
    frequencies: number[];
    type?: OscillatorType;
    volume?: number;
  }) => {
    frequencies.forEach((frequency) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, start);
      osc.connect(gain);
      osc.start(start);
      osc.stop(start + duration);
    });

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  };

  const playSignalTone = async (
    type: 'join' | 'leave' | 'self-join' | 'end' | 'incoming',
  ) => {
    const ctx = await getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.0001, now);

    if (type === 'self-join') {
      playDualTone({
        ctx,
        gain,
        start: now,
        duration: 0.12,
        frequencies: [440, 660],
        volume: 0.06,
      });
      return;
    }

    if (type === 'join') {
      playDualTone({
        ctx,
        gain,
        start: now,
        duration: 0.09,
        frequencies: [440],
        volume: 0.06,
      });
      playDualTone({
        ctx,
        gain,
        start: now + 0.14,
        duration: 0.09,
        frequencies: [440],
        volume: 0.06,
      });
      return;
    }

    if (type === 'incoming') {
      [0, 0.2].forEach((offset) => {
        playDualTone({
          ctx,
          gain,
          start: now + offset,
          duration: 0.1,
          frequencies: [660],
          volume: 0.05,
        });
      });
      return;
    }

    if (type === 'end') {
      [0, 0.3, 0.6].forEach((offset) => {
        playDualTone({
          ctx,
          gain,
          start: now + offset,
          duration: 0.18,
          frequencies: [480, 620],
          volume: 0.06,
        });
      });
      return;
    }

    playDualTone({
      ctx,
      gain,
      start: now,
      duration: 0.25,
      frequencies: [480, 620],
      volume: 0.06,
    });
  };

  const playRingTone = async () => {
    const ctx = await getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.0001, now);

    playDualTone({
      ctx,
      gain,
      start: now,
      duration: 1,
      frequencies: [440, 480],
      volume: 0.09,
    });
  };

  const startRinging = () => {
    if (ringIntervalRef.current) return;

    void playRingTone();
    ringIntervalRef.current = window.setInterval(() => {
      void playRingTone();
    }, 2500);
  };

  const stopRinging = () => {
    if (!ringIntervalRef.current) return;

    window.clearInterval(ringIntervalRef.current);
    ringIntervalRef.current = null;
  };

  // WEBRTC CORE
  const createPC = (id: string) => {
    const existing = pcs.current.get(id);
    if (existing) return existing;

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });

    pcs.current.set(id, pc);

    streamRef.current?.getTracks().forEach((t) => {
      pc.addTrack(t, streamRef.current!);
    });

    pc.onicecandidate = (e) => {
      if (e.candidate) {
        socketRef.current?.emit('ice-candidate', {
          to: id,
          candidate: e.candidate,
        });
      }
    };

    pc.ontrack = (e) => {
      const audio = remoteAudiosRef.current.get(id) ?? new Audio();
      audio.srcObject = e.streams[0];
      audio.autoplay = true;
      remoteAudiosRef.current.set(id, audio);
      void audio.play().catch(() => {});
    };

    return pc;
  };

  const createOffer = async (id: string) => {
    const pc = createPC(id);

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    socketRef.current?.emit('offer', { to: id, offer });
  };

  const handleOffer = async (from: string, offer: any) => {
    const pc = createPC(from);

    await pc.setRemoteDescription(offer);

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    socketRef.current?.emit('answer', { to: from, answer });
  };

  const handleAnswer = async (from: string, answer: any) => {
    const pc = pcs.current.get(from);
    if (!pc) return;

    await pc.setRemoteDescription(answer);
  };

  return {
    isInCall,
    participants,
    isMicMuted,
    isSpeakerMuted,
    callNotice,
    incomingCall,
    callDuration,
    startCall,
    endCall,
    toggleMic,
    toggleSpeaker,
  };
};
