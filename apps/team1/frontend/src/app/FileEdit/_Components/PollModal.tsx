'use client';

import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

type ContractStatus =
  | 'DRAFT'
  | 'DISCUSSION'
  | 'POLL'
  | 'VERIFY'
  | 'LOCKED'
  | 'SIGNED';

interface Vote {
  userId: string;
  user: { id: string; username: string };
  decision: 'APPROVE' | 'REJECT' | null;
}

interface Poll {
  id: string;
  status: string;
  votes: Vote[];
}

interface Participant {
  userId: string;
  user: { id: string; username: string };
}

interface Props {
  contractId: string;
  isOwner: boolean;
  currentUserId: string;
  onClose: () => void;
  onStatusChange: (status: ContractStatus) => void;
}

export default function PollModal({
  contractId,
  isOwner,
  currentUserId,
  onClose,
  onStatusChange,
}: Props) {
  const [poll, setPoll] = useState<Poll | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);

  useEffect(() => {
    const fetchPoll = async () => {
      const res = await fetch(`/api/contracts/${contractId}/poll`);
      const data = await res.json();

      setPoll(data.poll);
      setParticipants(data.participants || []);
      setLoading(false);
    };

    fetchPoll();
  }, [contractId]);

  const handleStartPoll = async () => {
    setLoading(true);

    await fetch(`/api/contracts/${contractId}/poll`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ createdById: currentUserId }),
    });

    const res = await fetch(`/api/contracts/${contractId}/poll`);
    const data = await res.json();

    setPoll(data.poll);
    setParticipants(data.participants || []);

    onStatusChange('POLL');
    setLoading(false);
  };

  const handleVote = async (decision: 'APPROVE' | 'REJECT') => {
    setVoting(true);

    const res = await fetch(`/api/contracts/${contractId}/poll/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUserId, decision }),
    });

    const data = await res.json();

    const pollRes = await fetch(`/api/contracts/${contractId}/poll`);
    const pollData = await pollRes.json();

    setPoll(pollData.poll);
    setParticipants(pollData.participants || []);

    if (data.contractStatus) {
      onStatusChange(data.contractStatus as ContractStatus);

      if (
        data.contractStatus === 'VERIFY' ||
        data.contractStatus === 'LOCKED'
      ) {
        onClose();
      }
    }

    setVoting(false);
  };

  const myVote = poll?.votes.find((v) => v.userId === currentUserId);
  const approveCount =
    poll?.votes.filter((v) => v.decision === 'APPROVE').length ?? 0;
  const rejectCount =
    poll?.votes.filter((v) => v.decision === 'REJECT').length ?? 0;
  const totalParticipants = participants.length;
  const pendingCount = totalParticipants - approveCount - rejectCount;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-white w-[420px] rounded-2xl p-5">
        <div className="flex justify-between">
          <h2 className="font-bold">Poll</h2>
          <button onClick={onClose}>✕</button>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <>
            {!poll && isOwner && (
              <button
                onClick={handleStartPoll}
                className="w-full mt-4 bg-blue-600 text-white py-2 rounded-xl"
              >
                Start Poll
              </button>
            )}

            {poll && (
              <>
                {/* Vote Progress */}
                <div className="mt-4 flex gap-2">
                  <div className="flex-1 bg-green-50 rounded-lg p-3 text-center">
                    <p className="text-xl font-bold text-green-600">
                      {approveCount}
                    </p>
                    <p className="text-xs text-green-600">Approve</p>
                  </div>
                  <div className="flex-1 bg-red-50 rounded-lg p-3 text-center">
                    <p className="text-xl font-bold text-red-500">
                      {rejectCount}
                    </p>
                    <p className="text-xs text-red-500">Reject</p>
                  </div>
                  <div className="flex-1 bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-xl font-bold text-gray-500">
                      {pendingCount}
                    </p>
                    <p className="text-xs text-gray-500">Pending</p>
                  </div>
                </div>

                {/* Participants List */}
                <div className="mt-4 flex flex-col gap-2 max-h-64 overflow-y-auto">
                  {participants && participants.length > 0 ? (
                    participants.map((participant) => {
                      const vote = poll?.votes.find(
                        (v) => v.userId === participant.userId,
                      );
                      return (
                        <div
                          key={participant.userId}
                          className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg"
                        >
                          <span className="text-sm text-gray-700">
                            {participant.user.username}
                          </span>
                          {vote?.decision === 'APPROVE' && (
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          )}
                          {vote?.decision === 'REJECT' && (
                            <XCircle className="w-5 h-5 text-red-500" />
                          )}
                          {!vote?.decision && (
                            <Clock className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-center text-sm text-gray-500">
                      No participants
                    </p>
                  )}
                </div>

                {/* Voting Buttons */}
                <div className="mt-4 flex gap-2">
                  <button
                    disabled={voting || myVote?.decision !== null}
                    onClick={() => handleVote('REJECT')}
                    className="flex-1 bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white py-2 rounded-lg font-medium"
                  >
                    Reject
                  </button>

                  <button
                    disabled={voting || myVote?.decision !== null}
                    onClick={() => handleVote('APPROVE')}
                    className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 rounded-lg font-medium"
                  >
                    Approve
                  </button>
                </div>

                {myVote?.decision && (
                  <p className="text-center mt-3 text-sm text-gray-500">
                    You voted: {myVote.decision}
                  </p>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
