import { NextResponse } from 'next/server';

import type {
  AdminContractKindInsight,
  AdminListUser,
} from '@/app/Admin/adminUserTypes';
import {
  emptyContractStatusSummary,
  prismaStatusToAdminBucket,
} from '@/app/Admin/adminContractStatusBuckets';
import { contractTypeToKindLabel } from '@/app/Admin/contractTypeToLabel';
import type { ContractKindLabel } from '@/app/Admin/contractTypeFilter';
import type { ContractStatus } from '@/generated/prisma/enums';
import { formatLastActive } from '@/app/Admin/formatLastActive';
import prisma from '@/lib/prisma';

function toYmd(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function displayName(u: {
  username: string | null;
  email: string | null;
  register: string;
}): string {
  const n = u.username?.trim();
  if (n) return n;
  if (u.email?.trim()) return u.email.trim();
  return u.register;
}

type ContractEntry = {
  kind: ContractKindLabel;
  status: ContractStatus;
  ms: number;
  createdById: string;
};

export async function GET() {
  try {
    const rows = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        createdContracts: {
          orderBy: { updatedAt: 'desc' },
          select: {
            id: true,
            name: true,
            type: true,
            status: true,
            createdAt: true,
            updatedAt: true,
            createdById: true,
            files: {
              orderBy: { createdAt: 'desc' },
              take: 1,
              select: { fileType: true },
            },
            participants: {
              select: {
                role: true,
                user: {
                  select: {
                    id: true,
                    username: true,
                    email: true,
                    register: true,
                  },
                },
              },
            },
          },
        },
        contracts: {
          include: {
            contract: {
              select: {
                id: true,
                type: true,
                status: true,
                createdAt: true,
                updatedAt: true,
                createdById: true,
              },
            },
          },
        },
        signatures: {
          select: {
            contract: { select: { type: true } },
          },
        },
      },
    });

    const users: AdminListUser[] = rows.map((user) => {
      const contractMap = new Map<string, ContractEntry>();

      for (const c of user.createdContracts) {
        contractMap.set(c.id, {
          kind: contractTypeToKindLabel(c.type),
          status: c.status,
          ms: Math.max(c.createdAt.getTime(), c.updatedAt.getTime()),
          createdById: c.createdById,
        });
      }
      for (const p of user.contracts) {
        const c = p.contract;
        const ms = Math.max(c.createdAt.getTime(), c.updatedAt.getTime());
        const prev = contractMap.get(c.id);
        if (!prev) {
          contractMap.set(c.id, {
            kind: contractTypeToKindLabel(c.type),
            status: c.status,
            ms,
            createdById: c.createdById,
          });
        } else {
          prev.ms = Math.max(prev.ms, ms);
        }
      }

      const kindAgg = new Map<
        ContractKindLabel,
        {
          ids: Set<string>;
          createdIds: Set<string>;
          statusSummary: ReturnType<typeof emptyContractStatusSummary>;
          latestMs: number;
        }
      >();

      for (const [cid, e] of contractMap) {
        let rec = kindAgg.get(e.kind);
        if (!rec) {
          rec = {
            ids: new Set(),
            createdIds: new Set(),
            statusSummary: emptyContractStatusSummary(),
            latestMs: 0,
          };
          kindAgg.set(e.kind, rec);
        }
        rec.ids.add(cid);
        rec.latestMs = Math.max(rec.latestMs, e.ms);
        rec.statusSummary[prismaStatusToAdminBucket(e.status)] += 1;
        if (e.createdById === user.id) rec.createdIds.add(cid);
      }

      const contractKindInsights = Object.fromEntries(
        [...kindAgg.entries()].map(([k, r]) => {
          const insight: AdminContractKindInsight = {
            uniqueContractCount: r.ids.size,
            createdContractCount: r.createdIds.size,
            statusSummary: r.statusSummary,
            latestContractDate: toYmd(new Date(r.latestMs)),
          };
          return [k, insight];
        }),
      ) as Partial<Record<ContractKindLabel, AdminContractKindInsight>>;

      const signaturesByKind: Partial<Record<ContractKindLabel, number>> = {};
      for (const s of user.signatures) {
        const k = contractTypeToKindLabel(s.contract.type);
        signaturesByKind[k] = (signaturesByKind[k] ?? 0) + 1;
      }

      /** Төрөл тус бүрээр: давхаргүй гэрээ (нэг гэрээнд үүсгэгч + OWNER оролцоо хоёул орсон ч 1) */
      const contractKinds = [...kindAgg.keys()].sort((a, b) =>
        a.localeCompare(b, 'mn'),
      );
      const contractCountByKind = Object.fromEntries(
        [...kindAgg.entries()].map(([k, r]) => [k, r.ids.size]),
      ) as Partial<Record<ContractKindLabel, number>>;
      const contractLatestDateByKind = Object.fromEntries(
        [...kindAgg.entries()].map(([k, r]) => [
          k,
          toYmd(new Date(r.latestMs)),
        ]),
      ) as Partial<Record<ContractKindLabel, string>>;

      const contractStatusSummary = emptyContractStatusSummary();
      for (const [, e] of contractMap) {
        contractStatusSummary[prismaStatusToAdminBucket(e.status)] += 1;
      }

      const times: number[] = [user.createdAt.getTime()];
      for (const c of user.createdContracts) {
        times.push(c.createdAt.getTime(), c.updatedAt.getTime());
      }
      for (const p of user.contracts) {
        const c = p.contract;
        times.push(c.createdAt.getTime(), c.updatedAt.getTime());
      }
      const latestMs = Math.max(...times);
      const latestContractDate = toYmd(new Date(latestMs));

      const createdN = user.createdContracts.length;
      const participantN = user.contracts.length;

      const createdContractDetails = user.createdContracts.map((c) => ({
        id: c.id,
        name: c.name,
        kind: contractTypeToKindLabel(c.type),
        status: prismaStatusToAdminBucket(c.status),
        createdAt: toYmd(c.createdAt),
        attachmentFileType: c.files[0]?.fileType ?? null,
        participants: c.participants.map((p) => ({
          userId: p.user.id,
          displayName: displayName(p.user),
          role: p.role,
        })),
      }));

      return {
        id: user.id,
        name: displayName(user),
        email: user.email ?? '',
        amount: createdN + participantN,
        lastActive: formatLastActive(new Date(latestMs)),
        createdContracts: createdN,
        signedContracts: user.signatures.length,
        contractKinds,
        contractCountByKind,
        contractLatestDateByKind,
        registrationDate: toYmd(user.createdAt),
        latestContractDate,
        contractStatusSummary,
        contractKindInsights,
        signaturesByKind,
        createdContractDetails,
        isVerified: user.isVerified,
      };
    });

    return NextResponse.json({ users });
  } catch {
    return NextResponse.json(
      { error: 'Хэрэглэгчийн жагсаалт авахад алдаа гарлаа' },
      { status: 500 },
    );
  }
}
