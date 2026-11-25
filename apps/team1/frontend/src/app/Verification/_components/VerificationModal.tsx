'use client';

import { useState } from 'react';
import UploadStep from './UploadStep';
import SelfieStep from './SelfieStep';
import MatchingStep from './MatchingStep';
import SignatureStep from './SignatureStep';
import DoneStep from './DoneStep';

type Step = 'upload' | 'selfie' | 'matching' | 'signature' | 'done';

interface UploadedFile {
  file: File;
  preview: string;
}

interface Props {
  contractId: string;
  onClose: () => void;
  onComplete: () => void;
}

const STEPS: { id: Step; label: string; icon: string }[] = [
  { id: 'upload', label: 'Үнэмлэх', icon: '🪪' },
  { id: 'selfie', label: 'Селфи', icon: '🤳' },
  { id: 'matching', label: 'Шалгалт', icon: '🔍' },
  { id: 'signature', label: 'Гарын үсэг', icon: '✍️' },
];

export default function VerificationModal({
  contractId,
  onClose,
  onComplete,
}: Props) {
  const [step, setStep] = useState<Step>('upload');
  const [idFront, setIdFront] = useState<UploadedFile | null>(null);
  const [idBack, setIdBack] = useState<UploadedFile | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);

  const updateVerificationStatus = async (
    result: 'matched' | 'failed',
    signatureDataUrl?: string,
  ) => {
    if (!contractId) return;

    await fetch(`/api/contracts/${contractId}/verification`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        result,
        signatureDataUrl,
      }),
    });
  };

  const currentIndex = STEPS.findIndex((s) => s.id === step);
  const isDone = step === 'done';
  const progress = isDone ? 100 : ((currentIndex + 1) / STEPS.length) * 100;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(8px)' }}
    >
      <div
        className="bg-white w-full rounded-3xl overflow-hidden flex flex-col"
        style={{
          maxWidth: 520,
          maxHeight: '92vh',
          boxShadow: '0 40px 80px rgba(0,0,0,0.25)',
        }}
      >
        {/* Progress bar */}
        <div className="h-1.5 bg-gray-100 shrink-0">
          <div
            className="h-full transition-all duration-500 ease-out"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #0d9488, #34d399)',
            }}
          />
        </div>

        {/* Header */}
        {!isDone && (
          <div className="px-7 pt-6 pb-4 shrink-0">
            <div className="flex items-start justify-between">
              {/* Step indicators */}
              <div className="flex items-center gap-1">
                {STEPS.map((s, i) => (
                  <div key={s.id} className="flex items-center gap-1">
                    <div className="flex flex-col items-center gap-1.5">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all duration-300"
                        style={{
                          background:
                            i < currentIndex
                              ? 'linear-gradient(135deg, #0d9488, #0f766e)'
                              : i === currentIndex
                                ? 'linear-gradient(135deg, #0d9488, #0f766e)'
                                : '#f3f4f6',
                          color: i <= currentIndex ? 'white' : '#9ca3af',
                          boxShadow:
                            i === currentIndex
                              ? '0 4px 12px rgba(13,148,136,0.3)'
                              : 'none',
                        }}
                      >
                        {i < currentIndex ? (
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="white"
                            strokeWidth="3"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        ) : (
                          <span style={{ fontSize: 14 }}>{s.icon}</span>
                        )}
                      </div>
                      <span
                        className="text-[10px] font-medium whitespace-nowrap"
                        style={{
                          color: i === currentIndex ? '#0d9488' : '#9ca3af',
                        }}
                      >
                        {s.label}
                      </span>
                    </div>
                    {i < STEPS.length - 1 && (
                      <div
                        className="w-10 h-px mb-4 transition-all duration-500"
                        style={{
                          background: i < currentIndex ? '#0d9488' : '#e5e7eb',
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* Close button */}
              <button
                className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-all shrink-0 ml-4"
                onClick={onClose}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-1 px-7 pb-7">
          {step === 'upload' && (
            <UploadStep
              idFront={idFront}
              idBack={idBack}
              onFrontChange={setIdFront}
              onBackChange={setIdBack}
              onNext={() => setStep('selfie')}
            />
          )}
          {step === 'selfie' && (
            <SelfieStep
              selfie={selfie}
              onSelfieChange={setSelfie}
              onNext={() => setStep('matching')}
              onBack={() => setStep('upload')}
            />
          )}
          {step === 'matching' && (
            <MatchingStep
              idFrontPreview={idFront?.preview ?? null}
              idFrontFile={idFront?.file ?? null}
              selfie={selfie}
              onMatchResult={async (result) => {
                if (result === 'failed') {
                  await updateVerificationStatus('failed');
                }
              }}
              onNext={() => setStep('signature')}
              onRetry={() => {
                setSelfie(null);
                setStep('selfie');
              }}
            />
          )}
          {step === 'signature' && (
            <SignatureStep
              onComplete={async (signatureDataUrl: string) => {
                await updateVerificationStatus('matched', signatureDataUrl);
                setStep('done');
              }}
              onBack={() => setStep('matching')}
            />
          )}
          {step === 'done' && (
            <div className="pt-4">
              <DoneStep onFinish={onComplete} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
