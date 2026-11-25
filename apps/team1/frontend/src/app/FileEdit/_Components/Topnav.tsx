'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, Phone, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Props {
  contractId: string;
  onStartCall?: () => void;
  onVerify?: () => void;
}

export default function TopNav({
  contractId,
  onStartCall,
  onVerify,
}: Props) {
  const router = useRouter();
  const [contractName, setContractName] = useState('Contract');

  useEffect(() => {
    if (!contractId) return;

    fetch(`/api/contracts/${contractId}`)
      .then((r) => r.json())
      .then((data) => {
        setContractName(data.name || 'Contract');
      })
      .catch(() => {});
  }, [contractId]);

  return (
    <header className="flex items-center justify-between px-4 py-3 bg-white shadow-sm sticky top-0 z-10">
      {/* LEFT */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push('/Dashboard')}
          className="p-2 rounded-lg hover:bg-gray-100 transition"
        >
          <ArrowLeft className="w-5 h-5 text-gray-700" />
        </button>

        <div className="leading-tight">
          <div className="font-semibold text-sm text-gray-900">
            {contractName}
          </div>
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-2">
        <button
          onClick={onVerify}
          className="flex items-center gap-1 px-3 py-1.5 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg transition font-medium"
        >
          <CheckCircle className="w-4 h-4" />
          Verify Identity
        </button>

        <button
          onClick={onStartCall}
          className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition"
        >
          <Phone className="w-4 h-4" />
          Call
        </button>
      </div>
    </header>
  );
}
