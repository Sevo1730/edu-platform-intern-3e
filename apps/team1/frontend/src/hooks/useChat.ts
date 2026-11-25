'use client';

import { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';

type SocketType = ReturnType<typeof io>;

interface MessageUser {
  id: string;
  username: string | null;
  avatarUrl?: string | null;
}

interface Message {
  id: string;
  contractId: string;
  userId: string | null;
  content: string;
  createdAt: string;
  user?: MessageUser | null;
}

export function useChat(contractId: string, userId: string) {
  const socketRef = useRef<SocketType | null>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentAppUserId, setCurrentAppUserId] = useState<string>(userId);

  useEffect(() => {
    const loadCurrentUser = async () => {
      const res = await fetch('/api/user', { method: 'POST' });
      if (!res.ok) return;

      const appUser = await res.json();
      setCurrentAppUserId(appUser.id ?? userId);
    };

    void loadCurrentUser();
  }, [userId]);

  // ================= LOAD =================
  useEffect(() => {
    const load = async () => {
      const res = await fetch(`/api/contracts/${contractId}/messages`);
      const data = await res.json();
      setMessages(data.messages || []);
      setLoading(false);
    };

    if (contractId) load();
  }, [contractId]);

  // ================= SOCKET =================
  useEffect(() => {
    if (!contractId) return;

    const socket = io(
      process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000',
      {
        transports: ['websocket'],
        reconnection: true,
      },
    );

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('[useChat] connected', {
        socketId: socket.id,
        contractId,
        userId,
      });
      setConnected(true);
      socket.emit('join_room', { contractId, userId });
    });

    socket.on('receive_message', (message: Message) => {
      console.log('[useChat] receive_message', message);
      setMessages((prev) => {
        if (prev.some((m) => m.id === message.id)) return prev;
        return [...prev, message];
      });
    });

    socket.on('disconnect', () => {
      console.log('[useChat] disconnected', {
        contractId,
        userId,
      });
      setConnected(false);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [contractId]);

  // ================= SEND =================
  const sendMessage = async (content: string) => {
    if (!content.trim()) return;

    if (socketRef.current?.connected) {
      console.log('[useChat] emit send_message', {
        contractId,
        userId,
        content: content.trim(),
      });
      socketRef.current.emit('send_message', {
        contractId,
        userId,
        content: content.trim(),
      });
      return;
    }

    console.log('[useChat] fallback POST', {
      contractId,
      userId,
      content: content.trim(),
    });
    const res = await fetch(`/api/contracts/${contractId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: content.trim() }),
    });

    console.log('[useChat] fallback POST response', {
      ok: res.ok,
      status: res.status,
    });
    if (!res.ok) return;

    const message = await res.json();
    setMessages((prev) => {
      if (prev.some((m) => m.id === message.id)) return prev;
      return [...prev, message];
  // MESSAGE илгээх — зөвхөн API, socket emit хийхгүй
  const sendMessage = (content: string) => {
    if (!content.trim()) return;

    socketRef.current?.emit('send_message', {
      contractId,
      userId,
      content,
    });
  };

  return {
    messages,
    connected,
    currentAppUserId,
    loading,
    sendMessage,
  };
}
