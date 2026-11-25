// 'use client';

// import { createClient } from '@liveblocks/client';
// import { createRoomContext } from '@liveblocks/react';

// // Liveblocks client үүсгэнэ
// const client = createClient({
//   authEndpoint: '/api/liveblocks-auth',
// });

// const { RoomProvider } = createRoomContext(client);

// // contractId болон children авна
// export function Room({ contractId, children }: any) {
//   return <RoomProvider id={`contract-${contractId}`}>{children}</RoomProvider>;
// }

'use client';

import type { ReactNode } from 'react';
import { LiveblocksProvider, RoomProvider } from '@liveblocks/react';

type RoomProps = {
  contractId: string;
  children: ReactNode;
  userId?: string;
};

export function Room({ contractId, children }: RoomProps) {
  return (
    <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
      <RoomProvider id={`contract-${contractId}`}>{children}</RoomProvider>
    </LiveblocksProvider>
  );
}
