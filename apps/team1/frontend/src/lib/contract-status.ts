import sql from '@/lib/sql';

type SqlClient = typeof sql;

type InternalContractStatus =
  | 'DRAFT'
  | 'DISCUSSION'
  | 'LOCKED'
  | 'SIGNED';

export async function deriveContractStatus(
  contractId: string,
  db: SqlClient = sql,
): Promise<InternalContractStatus> {
  const [row] = await db/* sql */ `
    SELECT
      CASE
        WHEN latest_verification."status" = 'FAILED' THEN 'LOCKED'
        WHEN latest_verification."status" = 'MATCHED' THEN 'SIGNED'
        WHEN EXISTS (
          SELECT 1
          FROM "ContractVersion" cv
          WHERE cv."contractId" = c."id"
        ) THEN 'DISCUSSION'
        ELSE 'DRAFT'
      END AS "status"
    FROM "Contract" c
    LEFT JOIN LATERAL (
      SELECT v."status"
      FROM "Verification" v
      WHERE v."contractId" = c."id"
      ORDER BY v."createdAt" DESC
      LIMIT 1
    ) latest_verification ON TRUE
    WHERE c."id" = ${contractId}
    LIMIT 1
  `;

  return (row?.status as InternalContractStatus | undefined) ?? 'DRAFT';
}

export async function syncContractStatus(
  contractId: string,
  db: SqlClient = sql,
): Promise<InternalContractStatus> {
  const status = await deriveContractStatus(contractId, db);

  await db/* sql */ `
    UPDATE "Contract"
    SET "status" = ${status}, "updatedAt" = NOW()
    WHERE "id" = ${contractId}
  `;

  return status;
}
