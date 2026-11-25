import { auth, currentUser } from '@clerk/nextjs/server';

import { ensureContractFlowSchema } from '@/lib/contract-schema';
import sql from '@/lib/sql';

type AppUser = {
  id: string;
  clerkId: string;
  email: string | null;
  username: string | null;
  register: string;
  phone: string | null;
  avatarUrl: string | null;
};

function toNullableString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

export async function getCurrentAppUser(): Promise<AppUser> {
  await ensureContractFlowSchema();

  const { userId: clerkId } = await auth();

  if (!clerkId) {
    throw new Error('Unauthorized');
  }

  const clerkUser = await currentUser();

  if (!clerkUser) {
    throw new Error('Unauthorized');
  }

  const unsafeMetadata =
    clerkUser.unsafeMetadata && typeof clerkUser.unsafeMetadata === 'object'
      ? clerkUser.unsafeMetadata
      : {};

  const email =
    clerkUser.primaryEmailAddress?.emailAddress ??
    clerkUser.emailAddresses[0]?.emailAddress ??
    null;
  const phone =
    toNullableString(unsafeMetadata.phoneNumber) ??
    clerkUser.phoneNumbers[0]?.phoneNumber ??
    null;
  const register =
    toNullableString(unsafeMetadata.register) ?? `CLERK-${clerkId}`;
  const username =
    toNullableString(clerkUser.fullName) ??
    toNullableString(clerkUser.username) ??
    (email ? email.split('@')[0] : null);
  const avatarUrl = clerkUser.imageUrl ?? null;

  const [user] = await sql /* sql */ `
    WITH existing_clerk AS (
      SELECT "id"
      FROM "User"
      WHERE "clerkId" = ${clerkId}
      LIMIT 1
    ),
    updated_by_email AS (
      UPDATE "User"
      SET
        "clerkId" = ${clerkId},
        "phone" = ${phone},
        "username" = ${username},
        "register" = ${register},
        "avatarUrl" = ${avatarUrl}
      WHERE "email" = ${email}
        AND NOT EXISTS (SELECT 1 FROM existing_clerk)
      RETURNING "id", "clerkId", "email", "username", "register", "phone", "avatarUrl"
    ),
    upserted AS (
      INSERT INTO "User" (
        "id",
        "clerkId",
        "email",
        "phone",
        "username",
        "register",
        "password",
        "avatarUrl"
      )
      SELECT
        ${crypto.randomUUID()},
        ${clerkId},
        ${email},
        ${phone},
        ${username},
        ${register},
        ${'clerk-auth'},
        ${avatarUrl}
      WHERE NOT EXISTS (SELECT 1 FROM updated_by_email)
      ON CONFLICT ("clerkId")
      DO UPDATE SET
        "email" = EXCLUDED."email",
        "phone" = EXCLUDED."phone",
        "username" = EXCLUDED."username",
        "register" = EXCLUDED."register",
        "avatarUrl" = EXCLUDED."avatarUrl"
      RETURNING "id", "clerkId", "email", "username", "register", "phone", "avatarUrl"
    )
    SELECT "id", "clerkId", "email", "username", "register", "phone", "avatarUrl"
    FROM updated_by_email
    UNION ALL
    SELECT "id", "clerkId", "email", "username", "register", "phone", "avatarUrl"
    FROM upserted
    LIMIT 1
  `;

  return user as AppUser;
}
