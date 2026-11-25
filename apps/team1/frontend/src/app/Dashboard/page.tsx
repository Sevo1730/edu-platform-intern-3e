"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { UserButton, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  FileText,
  Users,
  Bell,
  FolderOpen,
  LoaderCircle,
  Hash,
  Settings2,
  Trash2,
} from "lucide-react";

import type { DashboardContract, DashboardContractStatus } from "@/lib/contracts";

const statusFilters = ["all", "pending", "done", "declined", "draft"] as const;

const statusLabels: Record<(typeof statusFilters)[number], string> = {
  all: "Бүгд",
  pending: "Хүлээгдэж буй",
  done: "Дууссан",
  declined: "Татгалзсан",
  draft: "Ноорог",
};

type ButtonVariant = "primary" | "accent" | "ghost" | "outline";
type ButtonSize = "sm" | "md";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

  const variants: Record<ButtonVariant, string> = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    accent: "bg-emerald-600 text-white hover:bg-emerald-700",
    ghost: "bg-transparent text-gray-700 hover:bg-gray-100",
    outline: "border border-gray-300 bg-white text-gray-900 hover:bg-gray-50",
  };

  const sizes: Record<ButtonSize, string> = {
    sm: "h-9 px-3 text-sm",
    md: "h-10 px-4 text-sm",
  };

  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

function Input({ className = "", ...props }: InputProps) {
  return (
    <input
      className={`h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 ${className}`}
      {...props}
    />
  );
}

async function readApiResponse<T>(response: Response): Promise<T | { error?: string }> {
  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return (await response.json()) as T | { error?: string };
  }

  const text = await response.text();

  return {
    error: text.startsWith("<!DOCTYPE")
      ? "Сервер талд алдаа гарлаа. API route-аа шалгана уу."
      : text || "Серверээс ойлгомжгүй хариу ирлээ.",
  };
}

function StatusBadge({ status }: { status: DashboardContractStatus }) {
  const statusStyles: Record<DashboardContractStatus, string> = {
    pending: "bg-amber-100 text-amber-700",
    done: "bg-emerald-100 text-emerald-700",
    declined: "bg-red-100 text-red-700",
    draft: "bg-gray-200 text-gray-700",
  };

  const labels: Record<DashboardContractStatus, string> = {
    pending: "Хүлээгдэж буй",
    done: "Дууссан",
    declined: "Татгалзсан",
    draft: "Ноорог",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function ContractRow({
  contract,
  onOpen,
  onDelete,
  deleting,
}: {
  contract: DashboardContract;
  onOpen: (contract: DashboardContract) => void;
  onDelete: (contract: DashboardContract) => void;
  deleting: boolean;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <button
          type="button"
          onClick={() => onOpen(contract)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50">
            <FileText className="h-5 w-5 text-blue-500" />
          </div>

          <div className="min-w-0">
            <h3 className="truncate font-medium text-gray-900">{contract.name}</h3>
            <p className="text-sm text-gray-500">{contract.category}</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpen(contract)}
          className="flex flex-1 flex-wrap items-center gap-4 text-left text-sm text-gray-500 sm:justify-end sm:gap-6"
        >
          <div className="flex items-center gap-1.5">
            <Users className="h-4 w-4" />
            <span>
              {contract.participants}/{contract.maxParticipants}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Hash className="h-4 w-4" />
            <span className="font-mono">{contract.joinCode}</span>
          </div>

          <span className="hidden sm:inline">{contract.lastUpdated}</span>

          <StatusBadge status={contract.status} />
        </button>

        {contract.canDelete ? (
          <button
            type="button"
            onClick={() => onDelete(contract)}
            disabled={deleting}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Гэрээ устгах"
          >
            {deleting ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useUser();
  const router = useRouter();
  const notificationRef = useRef<HTMLDivElement | null>(null);
  const [search, setSearch] = useState<string>("");
  const [statusFilter, setStatusFilter] =
    useState<(typeof statusFilters)[number]>("all");
  const [contracts, setContracts] = useState<DashboardContract[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsRefreshing, setNotificationsRefreshing] = useState(false);

  const loadContracts = async ({
    background = false,
  }: { background?: boolean } = {}) => {
    try {
      if (background) {
        setNotificationsRefreshing(true);
      } else {
        setLoading(true);
        setErrorMessage("");
      }

      const response = await fetch("/api/contracts", {
        cache: "no-store",
      });

      const data = await readApiResponse<DashboardContract[]>(response);

      if (!response.ok || !Array.isArray(data)) {
        throw new Error(
          Array.isArray(data) ? "Гэрээнүүдийг ачаалж чадсангүй." : data.error,
        );
      }

      setContracts(data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Гэрээнүүдийг ачаалж чадсангүй.";

      setErrorMessage(message);
    } finally {
      if (background) {
        setNotificationsRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    void loadContracts();
  }, []);

  useEffect(() => {
    if (!notificationsOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [notificationsOpen]);

  const filtered = useMemo(() => {
    return contracts.filter((contract: DashboardContract) => {
      const query = search.toLowerCase();

      const matchSearch =
        contract.name.toLowerCase().includes(query) ||
        contract.category.toLowerCase().includes(query) ||
        contract.joinCode.toLowerCase().includes(query);

      const matchStatus =
        statusFilter === "all" || contract.status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [contracts, search, statusFilter]);

  const openContract = (contract: DashboardContract) => {
    router.push(`/GenerateCode?contractId=${contract.id}`);
  };

  const displayName =
    user?.fullName?.trim() ||
    user?.firstName?.trim() ||
    user?.username?.trim() ||
    user?.primaryEmailAddress?.emailAddress?.split("@")[0] ||
    "хэрэглэгч";

  const notifications = useMemo(() => {
    const drafts = contracts.filter((contract) => contract.status === "draft");
    const pending = contracts.filter((contract) => contract.status === "pending");
    const done = contracts.filter((contract) => contract.status === "done");

    const items: Array<{
      id: string;
      title: string;
      description: string;
      actionLabel: string;
      onClick?: () => void;
    }> = [];

    if (pending.length > 0) {
      items.push({
        id: "pending-contracts",
        title: `${pending.length} гэрээ хүлээгдэж байна`,
        description: "Хянаж, үргэлжлүүлэх шаардлагатай гэрээнүүд байна.",
        actionLabel: "Нээх",
        onClick: () => {
          setStatusFilter("pending");
          setNotificationsOpen(false);
        },
      });
    }

    if (drafts.length > 0) {
      items.push({
        id: "draft-contracts",
        title: `${drafts.length} ноорог бэлэн байна`,
        description: "Дуусаагүй гэрээнүүдээ үргэлжлүүлж болно.",
        actionLabel: "Шүүх",
        onClick: () => {
          setStatusFilter("draft");
          setNotificationsOpen(false);
        },
      });
    }

    if (done.length > 0) {
      const latestDone = [...done].sort((a, b) =>
        b.lastUpdated.localeCompare(a.lastUpdated),
      )[0];

      items.push({
        id: "done-contracts",
        title: `${done.length} гэрээ дууссан`,
        description: latestDone
          ? `Сүүлд шинэчлэгдсэн: ${latestDone.name}`
          : "Дууссан гэрээнүүдээ шалгаж болно.",
        actionLabel: "Харах",
        onClick: () => {
          setStatusFilter("done");
          setNotificationsOpen(false);
        },
      });
    }

    if (items.length === 0) {
      items.push({
        id: "empty-notifications",
        title: "Шинэ мэдэгдэл алга",
        description: "Гэрээнүүд дээр шинэ өөрчлөлт гарахад энд харагдана.",
        actionLabel: "",
      });
    }

    return items;
  }, [contracts]);

  const actionableNotificationCount = contracts.filter(
    (contract) => contract.status === "pending" || contract.status === "draft",
  ).length;

  const deleteContract = async (contract: DashboardContract) => {
    const confirmed = window.confirm(
      `"${contract.name}" гэрээг устгах уу? Энэ үйлдлийг буцаах боломжгүй.`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(contract.id);
      setErrorMessage("");

      const response = await fetch(`/api/contracts/${contract.id}`, {
        method: "DELETE",
      });

      const data = (await readApiResponse<{ error?: string }>(response)) as {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error ?? "Гэрээ устгаж чадсангүй.");
      }

      setContracts((current) =>
        current.filter((item) => item.id !== contract.id),
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Гэрээ устгаж чадсангүй.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex items-center gap-2"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600">
              <FileText className="h-4 w-4 text-white" />
            </div>
            <span className="text-base font-bold text-gray-900">E-Contract</span>
          </button>

          <div className="flex items-center gap-3">
            <div className="relative" ref={notificationRef}>
              <button
                type="button"
                onClick={() => setNotificationsOpen((current) => !current)}
                className="relative rounded-full p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
                aria-label="Мэдэгдэл"
                aria-expanded={notificationsOpen}
                aria-haspopup="dialog"
              >
                <Bell className="h-5 w-5" />
                {actionableNotificationCount > 0 ? (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-emerald-500" />
                ) : null}
              </button>

              {notificationsOpen ? (
                <div className="absolute right-0 top-12 w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-gray-200 bg-white p-3 shadow-xl">
                  <div className="mb-2 flex items-center justify-between px-1">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Мэдэгдэл</p>
                      <p className="text-xs text-gray-500">
                        Таны гэрээнүүдтэй холбоотой төлөвүүд
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        void loadContracts({ background: true });
                      }}
                      disabled={notificationsRefreshing}
                      className="text-xs font-medium text-emerald-600 transition-colors hover:text-emerald-700"
                    >
                      {notificationsRefreshing ? "Шалгаж байна..." : "Шинэчлэх"}
                    </button>
                  </div>

                  <div className="space-y-2">
                    {notifications.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-gray-200 bg-gray-50 p-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {item.title}
                            </p>
                            <p className="mt-1 text-xs leading-5 text-gray-500">
                              {item.description}
                            </p>
                          </div>

                          {item.actionLabel && item.onClick ? (
                            <button
                              type="button"
                              onClick={item.onClick}
                              className="shrink-0 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200 transition-colors hover:bg-emerald-50"
                            >
                              {item.actionLabel}
                            </button>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <UserButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              {`Тавтай морил, ${displayName}`}
            </h1>
            <p className="mt-1 text-gray-600">
              Бүх гэрээнүүдээ нэг дороос удирдах, хянах.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={() => router.push("/JoinRoom")}
              className="gap-2"
            >
              <Settings2 className="h-4 w-4" />
              Нэгдэх тохиргоо
            </Button>

            <Button
              variant="accent"
              onClick={() => router.push("/GenerateCode?flow=create")}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Шинэ гэрээ үүсгэх
            </Button>
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <Input
              placeholder="Гэрээ хайх…"
              className="pl-9"
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearch(e.target.value)
              }
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {statusFilters.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                  statusFilter === status
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                {statusLabels[status]}
              </button>
            ))}
          </div>
        </div>

        {errorMessage && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm sm:p-16">
            <LoaderCircle className="mx-auto mb-4 h-8 w-8 animate-spin text-emerald-600" />
            <p className="text-gray-600">Гэрээнүүдийг ачаалж байна...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm sm:p-16">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100">
              <FolderOpen className="h-7 w-7 text-gray-500" />
            </div>

            <h3 className="mb-2 text-xl font-semibold text-gray-900">
              {contracts.length === 0
                ? "Танд гэрээ байхгүй байна"
                : "Шүүлтүүрт тохирох гэрээ олдсонгүй"}
            </h3>

            <p className="mx-auto mb-6 max-w-sm text-gray-600">
              {contracts.length === 0
                ? "Эхний гэрээгээ үүсгэх эсвэл кодоор нэгдээд ажлаа эхлүүлээрэй."
                : "Хайлт эсвэл шүүлтүүрээ өөрчилж үзнэ үү."}
            </p>

            {contracts.length === 0 && (
              <Button
                variant="accent"
                onClick={() => router.push("/GenerateCode?flow=create")}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                Шинэ гэрээ үүсгэх
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((contract: DashboardContract) => (
              <ContractRow
                key={contract.id}
                contract={contract}
                onOpen={openContract}
                onDelete={deleteContract}
                deleting={deletingId === contract.id}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
