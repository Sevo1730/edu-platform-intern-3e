'use client';
import { useEffect, useState } from 'react';
import { getCollaboratorColor } from '@/lib/collab-colors';

interface Edit {
  id: string;
  userId: string;
  userName: string;
  action: string;
  detail?: string;
  createdAt: string;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return name.slice(0, 2).toUpperCase();
}

interface Participant {
  id: string;
  userId: string;
  name: string;
  role: string;
  joinedAt: string;
}

interface Props {
  contractId: string;
}

export default function LeftSidebar({ contractId }: Props) {
  const [edits, setEdits] = useState<Edit[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);

  useEffect(() => {
    if (!contractId) {
      return;
    }

    let cancelled = false;

    const loadSidebarData = async () => {
      try {
        const response = await fetch(
          `/api/contracts/contractsController?id=${contractId}`,
          {
            cache: 'no-store',
          },
        );

        if (!response.ok) {
          return;
        }

        const data = (await response.json()) as {
          participants?: Participant[];
          edits?: Edit[];
        };

        if (cancelled) {
          return;
        }

        if (Array.isArray(data.participants)) {
          setParticipants(data.participants);
        }

        if (Array.isArray(data.edits)) {
          setEdits(data.edits);
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Оролцогчдыг татаж чадсангүй', error);
        }
      }
    };

    const handleEditLogged = (event: Event) => {
      const detail = (event as CustomEvent<{ contractId?: string }>).detail;

      if (detail?.contractId === contractId) {
        void loadSidebarData();
      }
    };

    void loadSidebarData();

    const intervalId = window.setInterval(() => {
      void loadSidebarData();
    }, 3000);

    window.addEventListener('contract-edit-logged', handleEditLogged);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      window.removeEventListener('contract-edit-logged', handleEditLogged);
    };
  }, [contractId]);

  return (
    <aside className="w-56 bg-white border-r border-gray-200 flex flex-col overflow-y-auto">
      <div className="p-3 border-b border-gray-100">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Оролцогчид
          </span>
          <span className="text-xs text-gray-400">
            {participants.length}/4 суудал
          </span>
        </div>
        <div className="space-y-3">
          {participants.map((p) => {
            const initials = getInitials(p.name);
            const color = getCollaboratorColor(p.userId).className;
            return (
              <div key={p.id} className="space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-6 h-6 rounded-full ${color} flex items-center justify-center text-white text-xs font-bold`}
                    >
                      {initials}
                    </div>
                    <div>
                      <div className="text-xs font-medium text-gray-800">
                        {p.name}
                      </div>
                      <div className="text-xs text-gray-400">
                        {p.role === 'OWNER' ? 'Үүсгэгч' : 'Оролцогч'}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-gray-400 pl-8">
                  {p.joinedAt}-д нэгдсэн
                </div>
              </div>
            );
          })}
          {participants.length === 0 && (
            <div className="text-xs text-gray-400">Оролцогч байхгүй байна.</div>
          )}
        </div>
      </div>
      <div className="p-3 flex-1">
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Үйл ажиллагаа
        </div>
        <div className="space-y-3">
          {edits.map((e) => {
            const initials = getInitials(e.userName);
            const color = getCollaboratorColor(e.userId).className;
            return (
              <div key={e.id} className="flex gap-2">
                <div
                  className={`w-5 h-5 rounded-full ${color} flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5`}
                >
                  {initials}
                </div>
                <div>
                  <div className="text-xs text-gray-700">
                    <span className="font-medium">{e.userName}</span> {e.action}
                  </div>
                  {e.detail ? (
                    <div className="text-xs text-gray-500 break-words leading-4 mt-0.5">
                      {e.detail}
                    </div>
                  ) : null}
                  <div className="text-xs text-gray-300">{e.createdAt}</div>
                </div>
              </div>
            );
          })}
          {edits.length === 0 && (
            <div className="text-xs text-gray-400">Өөрчлөлт байхгүй байна.</div>
          )}
        </div>
      </div>
    </aside>
  );
}
