import { ensureContractFlowSchema } from '@/lib/contract-schema';
import sql from '@/lib/sql';

type SqlClient = typeof sql;
type MessageReadState = {
  messageReadTablePromise?: Promise<void>;
};

const globalForMessageRead = globalThis as typeof globalThis & {
  __team1MessageReadState?: MessageReadState;
};

function getMessageReadState() {
  if (!globalForMessageRead.__team1MessageReadState) {
    globalForMessageRead.__team1MessageReadState = {};
  }

  return globalForMessageRead.__team1MessageReadState;
}

export async function ensureMessageReadTable(db: SqlClient = sql) {
  const state = getMessageReadState();

  if (!state.messageReadTablePromise) {
    state.messageReadTablePromise = (async () => {
      await ensureContractFlowSchema(db);
      await db/* sql */ `
        CREATE TABLE IF NOT EXISTS "MessageRead" (
          "id" TEXT NOT NULL,
          "messageId" TEXT NOT NULL,
          "userId" TEXT NOT NULL,
          "readAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT "MessageRead_pkey" PRIMARY KEY ("id"),
          CONSTRAINT "MessageRead_messageId_userId_key" UNIQUE ("messageId", "userId"),
          CONSTRAINT "MessageRead_messageId_fkey"
            FOREIGN KEY ("messageId") REFERENCES "Message"("id") ON DELETE CASCADE ON UPDATE CASCADE,
          CONSTRAINT "MessageRead_userId_fkey"
            FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
        )
      `;
    })().catch((error) => {
      state.messageReadTablePromise = undefined;
      throw error;
    });
  }

  await state.messageReadTablePromise;
}
