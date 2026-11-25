"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useQuery, useMutation } from "@apollo/client";
import { GET_USER } from "@/graphql/queries/get-user";
import { gql } from '@apollo/client';
import { AVATARS, INIT_OWNED, INIT_EQUIPPED } from "./_components/avatar-data";
import { Toast } from "./_components/toast";
import { PreviewPanel } from "./_components/preview-panel";
import { CharacterList } from "./_components/character-list";
import { ConfirmDialog } from "./_components/confirm-dialog";
import { XpBlockDialog } from "./_components/xp-block-dialog";
import { CoinBlockDialog } from "./_components/coin-block-dialog";

const PURCHASE_AVATAR = gql`
  mutation PurchaseAvatar($avatarId: Int!) {
    purchaseAvatar(avatarId: $avatarId) {
      id
      avatarId
      userId
    }
  }
`;

const UPDATE_USER_COINS = gql`
  mutation UpdateUserCoins($coins: Int!) {
    updateUserCoins(coins: $coins) {
      id
      coins
    }
  }
`;

const UPDATE_USER_AVATAR = gql`
  mutation UpdateUserAvatar($avatarId: Int!) {
    updateUserAvatar(avatarId: $avatarId) {
      id
      avatarId
    }
  }
`;

export default function AvatarSelectPage() {
  const router = useRouter();
  const { user: clerkUser } = useUser();

  const { data, refetch } = useQuery(GET_USER, {
    variables: { id: clerkUser?.id ?? "" },
    skip: !clerkUser?.id,
  });

  const [purchaseAvatar] = useMutation(PURCHASE_AVATAR);
  const [updateUserCoins] = useMutation(UPDATE_USER_COINS);
  const [updateUserAvatar] = useMutation(UPDATE_USER_AVATAR);

  const dbUser = data?.user;

  const [coins,       setCoins]       = useState<number>(0);
  const [ownedIds,    setOwnedIds]    = useState<number[]>(INIT_OWNED);
  const [selectedId,  setSelectedId]  = useState(INIT_EQUIPPED);
  const [toast,       setToast]       = useState<{ msg: string; type: "error" | "success" } | null>(null);
  const [saved,       setSaved]       = useState(false);
  const [confirmAv,   setConfirmAv]   = useState<typeof AVATARS[0] | null>(null);
  const [xpBlockAv,   setXpBlockAv]   = useState<typeof AVATARS[0] | null>(null);
  const [coinBlockAv, setCoinBlockAv] = useState<typeof AVATARS[0] | null>(null);

  useEffect(() => {
    if (dbUser?.coins !== undefined) setCoins(dbUser.coins);
  }, [dbUser?.coins]);

  useEffect(() => {
    if (dbUser?.purchasedAvatars) {
      const purchased = dbUser.purchasedAvatars.map((p: any) => p.avatarId);
      const unique = Array.from(new Set([1, ...purchased]));
      setOwnedIds(unique);
    }
  }, [dbUser?.purchasedAvatars]);

  useEffect(() => {
    if (dbUser?.avatarId) setSelectedId(dbUser.avatarId);
  }, [dbUser?.avatarId]);

  const currentXP = dbUser?.xp ?? 0;
  const selected = AVATARS.find((a) => a.id === selectedId) ?? AVATARS[0];

  const showToast = (msg: string, type: "error" | "success" = "error") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2200);
  };

  const handleUnlock = (id: number) => {
    const av = AVATARS.find((a) => a.id === id);
    if (!av) return;
    if (currentXP < av.requiredXP) { setXpBlockAv(av); return; }
    if (coins < av.price) { setCoinBlockAv(av); return; }
    setConfirmAv(av);
  };

  const handleConfirmPurchase = async () => {
    if (!confirmAv) return;
    const newCoins = coins - confirmAv.price;

    try {
      await purchaseAvatar({ variables: { avatarId: confirmAv.id } });
      await updateUserCoins({ variables: { coins: newCoins } });

      setCoins(newCoins);
      setOwnedIds((ids) => [...ids, confirmAv.id]);
      setSelectedId(confirmAv.id);
      setConfirmAv(null);
      showToast(`${confirmAv.name} unlocked`, "success");
      refetch();
    } catch (err) {
      showToast("Something went wrong", "error");
      console.error(err);
    }
  };

  const handleSave = async () => {
    if (!ownedIds.includes(selectedId)) return;

    try {
      await updateUserAvatar({ variables: { avatarId: selectedId } });
      setSaved(true);
      setTimeout(() => { setSaved(false); router.push("/dashboard"); }, 900);
    } catch (err) {
      showToast("Failed to save", "error");
      console.error(err);
    }
  };

  return (
    <div
      style={{
        background: "#0f0f1a",
        fontFamily: "'Courier New', monospace",
        minHeight: "100vh",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <AnimatePresence>
        {toast && <Toast msg={toast.msg} type={toast.type} />}
      </AnimatePresence>

      <ConfirmDialog
        av={confirmAv}
        coins={coins}
        onConfirm={handleConfirmPurchase}
        onCancel={() => setConfirmAv(null)}
      />
      <XpBlockDialog
        av={xpBlockAv}
        currentXP={currentXP}
        onClose={() => setXpBlockAv(null)}
      />
      <CoinBlockDialog
        av={coinBlockAv}
        currentCoins={coins}
        onClose={() => setCoinBlockAv(null)}
      />

      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.15, 1], x: [0, 30, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          style={{
            position: "absolute", width: 500, height: 500, borderRadius: "50%",
            background: selected.glow, filter: "blur(90px)", opacity: 0.12,
            top: "5%", left: "15%",
          }}
        />
        <motion.div
          animate={{ scale: [1, 1.1, 1], y: [0, 30, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut", delay: 3 }}
          style={{
            position: "absolute", width: 380, height: 380, borderRadius: "50%",
            background: selected.glow, filter: "blur(80px)", opacity: 0.1,
            bottom: "10%", right: "10%",
          }}
        />
      </div>

      <div className="relative z-10 flex flex-1 overflow-hidden">

        <div className="sticky top-0 flex-1" style={{ height: "calc(100vh - 80px)" }}>
          <PreviewPanel
            selected={selected}
            ownedIds={ownedIds}
            saved={saved}
            onDiscard={() => router.push("/dashboard")}
            onSave={handleSave}
          />
        </div>

        <div style={{
          height: "calc(100vh - 80px)",
          overflowY: "auto",
          background: "rgba(255,255,255,.015)",
        }}>
          <CharacterList
            ownedIds={ownedIds}
            selectedId={selectedId}
            coins={coins}
            currentXP={currentXP}
            onUnlock={handleUnlock}
            onSelect={setSelectedId}
          />
        </div>

      </div>
    </div>
  );
}