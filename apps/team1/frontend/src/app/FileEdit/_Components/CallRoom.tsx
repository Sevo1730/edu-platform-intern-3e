'use client';

import { useWebRTC } from '@/hooks/useWebrtc';
import { PhoneOff, Mic, MicOff } from 'lucide-react';

interface Props {
  contractId: string;
  userId: string;
  userName: string;
  onClose: () => void;
}

export default function CallRoom({
  contractId,
  userId,
  userName,
  onClose,
}: Props) {
  const { isInCall, participants, isMicMuted, startCall, endCall, toggleMic } =
    useWebRTC({ contractId, userId, userName });

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="w-[700px] h-[500px] bg-white rounded-xl flex flex-col">
        {/* HEADER */}
        <div className="p-3 border-b flex justify-between">
          <div className="text-sm font-medium">Call Room</div>

          <button
            onClick={() => {
              endCall();
              onClose();
            }}
          >
            <PhoneOff className="text-red-500" />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 p-4 grid grid-cols-2 gap-3">
          {participants.map((p) => (
            <div
              key={p.id}
              className="bg-gray-100 rounded-lg flex items-center justify-center"
            >
              {p.name}
            </div>
          ))}
        </div>

        {/* CONTROLS */}
        <div className="p-4 flex justify-center gap-4 border-t">
          <button onClick={toggleMic}>
            {isMicMuted ? <MicOff /> : <Mic />}
          </button>

          <button
            onClick={() => {
              endCall();
              onClose();
            }}
            className="text-red-500"
          >
            <PhoneOff />
          </button>
        </div>

        {/* AUTO START */}
        {!isInCall && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80">
            <button
              onClick={startCall}
              className="px-4 py-2 bg-teal-600 text-white rounded-lg"
            >
              Start Call
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
