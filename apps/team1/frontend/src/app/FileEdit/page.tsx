'use client';

import { Suspense, useState } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { useSearchParams } from 'next/navigation';
import TopNav from './_Components/Topnav';
import ChatSidebar from './_Components/ChatSideBar';
import LeftSidebar from './_Components/LeftSideBar';
import { Room } from './_Components/Room';
import { Toolbar } from './_Components/toolbar';
import { Editor } from './_Components/editor';
import VerificationModal from '../Verification/_components/VerificationModal';
import { useWebRTC } from '@/hooks/useWebrtc';

import {
  PhoneOff,
  Mic,
  MicOff,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  PhoneIncoming,
} from 'lucide-react';

function FileEditPageContent() {
  const searchParams = useSearchParams();
  const contractId = searchParams.get('contractId') ?? '';
  const { isLoaded: isAuthLoaded, userId } = useAuth();
  const { isLoaded: isUserLoaded, user } = useUser();
  const [inCall, setInCall] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(false);

  const currentUserId = userId ?? '';
  const currentUserEmail =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses[0]?.emailAddress ??
    '';

  const webrtc = useWebRTC({
    contractId,
    userId: currentUserId,
    userName: currentUserEmail,
  });

  if (!contractId) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-100 px-6 text-center text-sm text-gray-600">
        Contract ID not found.
      </div>
    );
  }

  if (!isAuthLoaded || !isUserLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-100 text-sm text-gray-600">
        Loading...
      </div>
    );
  }

  if (!currentUserId) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-100 px-6 text-center text-sm text-gray-600">
        Please sign in to edit this contract.
      </div>
    );
  }

  const startCall = async () => {
    const started = await webrtc.startCall();
    if (started) {
      setInCall(true);
    }
  };

  const endCall = () => {
    webrtc.endCall();
    setInCall(false);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* TOP */}
      <TopNav
        contractId={contractId}
        onStartCall={startCall}
        onVerify={() => setShowVerificationModal(true)}
      />

      {/* MAIN */}
      <div className="flex flex-1 overflow-hidden">
        <LeftSidebar contractId={contractId} />

        <main className="flex-1 flex flex-col overflow-hidden">
          <Room contractId={contractId} userId={currentUserId}>
            <Toolbar />
            <Editor contractId={contractId} readOnly={false} />
          </Room>
        </main>

        <ChatSidebar contractId={contractId} userId={currentUserId} />
      </div>

      {!inCall && webrtc.incomingCall && (
        <div className="fixed right-4 top-20 z-50 w-80 rounded-2xl border border-emerald-100 bg-white p-4 shadow-2xl">
          <div className="flex items-start gap-3">
            <div className="rounded-full bg-emerald-100 p-2 text-emerald-600">
              <PhoneIncoming className="h-5 w-5" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-gray-900">
                Incoming call
              </div>
              <div className="mt-1 text-sm text-gray-600">
                {webrtc.incomingCall.callerName} is calling
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  onClick={startCall}
                  className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white"
                >
                  Join
                </button>
                <div className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700">
                  Waiting
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING CALL WIDGET */}
      {inCall && (
        <div
          className={`fixed bottom-4 right-4 z-50 bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl flex flex-col transition-all duration-200 ${
            isExpanded ? 'w-[520px] h-[360px]' : 'w-72 h-44'
          }`}
        >
          {webrtc.callNotice && (
            <div className="absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-black/80 px-3 py-1 text-xs text-white shadow-lg">
              {webrtc.callNotice.message}
            </div>
          )}

          {/* HEADER */}
          <div className="flex items-center justify-between p-3 border-b">
            <span className="text-xs text-gray-600">
              {formatTime(webrtc.callDuration)}
            </span>

            <div className="flex gap-2">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                {isExpanded ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>

              <button
                onClick={endCall}
                className="p-1 hover:bg-red-100 text-red-500 rounded"
              >
                <PhoneOff className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* BODY */}
          <div className="flex-1 px-4 py-3 text-sm">
            {webrtc.participants.length > 0 ? (
              <div className="space-y-3">
                <div className="text-center text-xs font-medium uppercase tracking-[0.2em] text-emerald-600">
                  Connected
                </div>
                <div className="grid gap-2">
                  {webrtc.participants.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl bg-gray-100 px-3 py-3 text-center text-gray-700"
                    >
                      {p.name}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-center text-gray-400">
                Waiting for participants...
              </div>
            )}
          </div>

          {/* CONTROLS */}
          <div className="flex justify-center gap-3 p-2">
            <button
              onClick={webrtc.toggleMic}
              className={`p-2 rounded-lg ${
                webrtc.isMicMuted
                  ? 'bg-red-100 text-red-500'
                  : 'hover:bg-gray-100'
              }`}
            >
              {webrtc.isMicMuted ? <MicOff /> : <Mic />}
            </button>

            <button
              onClick={webrtc.toggleSpeaker}
              className={`p-2 rounded-lg ${
                webrtc.isSpeakerMuted
                  ? 'bg-red-100 text-red-500'
                  : 'hover:bg-gray-100'
              }`}
            >
              {webrtc.isSpeakerMuted ? <VolumeX /> : <Volume2 />}
            </button>

            <button
              onClick={endCall}
              className="p-2 bg-red-500 text-white rounded-lg"
            >
              <PhoneOff />
            </button>
          </div>
        </div>
      )}

      {/* VERIFICATION MODAL */}
      {showVerificationModal && (
        <VerificationModal
          contractId={contractId}
          onClose={() => setShowVerificationModal(false)}
          onComplete={() => {
            setShowVerificationModal(false);
          }}
        />
      )}
    </div>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-gray-100 text-sm text-gray-600">
          Loading...
        </div>
      }
    >
      <FileEditPageContent />
    </Suspense>
  );
}
