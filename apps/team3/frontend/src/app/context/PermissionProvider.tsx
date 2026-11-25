// contexts/PermissionContext.tsx
'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

// These are the only 4 states a permission can ever be in
type PermissionStatus = 'idle' | 'pending' | 'granted' | 'denied';

interface PermissionContextValue {
  micPermission: PermissionStatus;
  requestMicPermission: () => Promise<void>;
}

const PermissionContext = createContext<PermissionContextValue | null>(null);

export function PermissionProvider({ children }: { children: ReactNode }) {
  const [micPermission, setMicPermission] = useState<PermissionStatus>('idle');

  useEffect(() => {
    navigator.permissions
      .query({ name: 'microphone' as PermissionName })
      .then((result) => {
        if (result.state === 'granted') setMicPermission('granted');
        if (result.state === 'denied') setMicPermission('denied');

        // Watch for changes (user might revoke from browser settings)
        result.onchange = () => {
          setMicPermission(result.state as PermissionStatus);
        };
      })
      .catch(() => {});
  }, []);

  async function requestMicPermission() {
    setMicPermission('pending');
    try {
      // This is the ONLY place in the entire codebase that calls getUserMedia
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());

      setMicPermission('granted');
    } catch (err: any) {
      setMicPermission('denied');
    }
  }

  return (
    <PermissionContext.Provider value={{ micPermission, requestMicPermission }}>
      {children}
    </PermissionContext.Provider>
  );
}

export function usePermission() {
  const ctx = useContext(PermissionContext);
  if (!ctx)
    throw new Error('usePermission must be used inside PermissionProvider');
  return ctx;
}
