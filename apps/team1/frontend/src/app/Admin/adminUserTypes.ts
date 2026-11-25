import type { AdminContractStatusBucket } from './adminContractStatusBuckets';
import type { ContractKindLabel } from './contractTypeFilter';

export interface AdminCreatedContractParticipant {
  userId: string;
  displayName: string;
  role: 'OWNER' | 'MEMBER';
}

/** ContractFile-ийн сүүлийн хавсралтын төрөл (байхгүй бол null) */
export type AdminAttachmentFileType = 'PDF' | 'WORD' | 'EXCEL';

export interface AdminCreatedContractDetail {
  id: string;
  name: string;
  kind: ContractKindLabel;
  status: AdminContractStatusBucket;
  /** YYYY-MM-DD */
  createdAt: string;
  participants: AdminCreatedContractParticipant[];
  attachmentFileType: AdminAttachmentFileType | null;
}

/** Нэг төрлийн гэрээнд хэрэглэгчийн оролцоо (давхаргүй гэрээгээр) */
export interface AdminContractKindInsight {
  uniqueContractCount: number;
  createdContractCount: number;
  statusSummary: Record<AdminContractStatusBucket, number>;
  latestContractDate: string;
}

/** Admin жагсаалт / дэлгэрэнгүйд нийлэх хэрэглэгчийн хэлбэр */
export interface AdminListUser {
  id: string;
  name: string;
  email: string;
  /** Үүсгэсэн + оролцогчийн мөр (давхар тоололт орж болно) */
  amount: number;
  lastActive: string;
  createdContracts: number;
  signedContracts: number;
  contractKinds: ContractKindLabel[];
  contractCountByKind: Partial<Record<ContractKindLabel, number>>;
  contractLatestDateByKind?: Partial<Record<ContractKindLabel, string>>;
  registrationDate: string;
  latestContractDate: string;
  contractStatusSummary?: Record<AdminContractStatusBucket, number>;
  /** Төрөл тус бүрээр: уникаль гэрээ, төлөв, сүүлийн огноо */
  contractKindInsights?: Partial<
    Record<ContractKindLabel, AdminContractKindInsight>
  >;
  /** Төрөл тус бүрийн гарын үсгийн тоо */
  signaturesByKind?: Partial<Record<ContractKindLabel, number>>;
  createdContractDetails?: AdminCreatedContractDetail[];
  isVerified: boolean;
}
