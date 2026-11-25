'use client';

import { useState, useRef, useEffect } from 'react';
import { useChat } from '@/hooks/useChat';
import { Bot, MessageCircle, SendHorizonal, Wifi, WifiOff } from 'lucide-react';

interface Props {
  contractId: string;
  userId: string;
}

type AiMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  isError?: boolean;
};

export default function ChatSidebar({ contractId, userId }: Props) {
  const [activeTab, setActiveTab] = useState<'chat' | 'ai'>('chat');
  const [input, setInput] = useState('');
  const [aiInput, setAiInput] = useState('');
  const [aiMessages, setAiMessages] = useState<AiMessage[]>([]);
  const [aiLoading, setAiLoading] = useState(false);

  const { messages, sendMessage, loading, connected, currentAppUserId } =
    useChat(contractId, userId);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, aiMessages, activeTab]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;

    await sendMessage(text);
    setInput('');
  };

  const handleSendAi = async () => {
    const text = aiInput.trim();
    if (!text || aiLoading) return;

    const userMessage: AiMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
    };

    const nextMessages = [...aiMessages, userMessage];

    setAiMessages(nextMessages);
    setAiInput('');
    setAiLoading(true);

    try {
      const response = await fetch('/api/AI-assisstant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chats: nextMessages.map(({ role, content }) => ({ role, content })),
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { message?: string; error?: string }
        | null;

      if (!response.ok) {
        throw new Error(
          data?.error ?? data?.message ?? 'AI assistant failed',
        );
      }

      setAiMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: data?.message ?? 'Хариулт авахад алдаа гарлаа',
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (error) {
      setAiMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content:
            error instanceof Error ? error.message : 'AI assistant failed',
          createdAt: new Date().toISOString(),
          isError: true,
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  const formatTime = (value: string) =>
    new Date(value).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <aside className="w-96 h-full flex flex-col border-l border-slate-200 bg-gradient-to-b from-slate-50 via-white to-slate-100 shadow-[0_0_30px_rgba(15,23,42,0.06)]">
      {/* TABS */}
      <div className="border-b border-slate-200 px-4 py-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-900">Messages</div>
            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
              {connected ? (
                <>
                  <Wifi className="h-3.5 w-3.5 text-emerald-500" />
                  Live connected
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5 text-amber-500" />
                  Reconnecting
                </>
              )}
            </div>
          </div>
          <div className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            {messages.length}
          </div>
        </div>

        <div className="flex rounded-2xl bg-slate-100 p-1">
        {(['chat', 'ai'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 rounded-xl py-2 text-sm transition ${
              activeTab === tab
                ? 'bg-white font-medium text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {tab === 'chat' ? (
                <MessageCircle className="h-4 w-4" />
              ) : (
                <Bot className="h-4 w-4" />
              )}
              {tab.toUpperCase()}
            </span>
          </button>
        ))}
        </div>
      </div>

      {/* CONTENT */}
      <div className="flex-1 overflow-y-auto px-3 py-4 text-sm">
        {/* CHAT */}
        {activeTab === 'chat' && (
          <>
            {loading && (
              <div className="px-2 text-xs text-slate-400">Loading...</div>
            )}

            {!loading && messages.length === 0 && (
              <div className="flex h-full min-h-[240px] items-center justify-center px-6 text-center">
                <div>
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                    <MessageCircle className="h-6 w-6" />
                  </div>
                  <div className="text-sm font-medium text-slate-700">
                    Start the conversation
                  </div>
                  <div className="mt-1 text-xs text-slate-400">
                    Messages will appear here in real time.
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {messages.map((m) => {
                const isMine = m.userId === currentAppUserId;
                const senderName = isMine
                  ? 'You'
                  : m.user?.username?.trim() || 'Participant';

                return (
                  <div
                    key={m.id}
                    className={`flex ${
                      isMine ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[80%] ${
                        isMine ? 'items-end' : 'items-start'
                      } flex flex-col`}
                    >
                      <div
                        className={`mb-1 px-1 text-[11px] ${
                          isMine ? 'text-teal-600' : 'text-slate-400'
                        }`}
                      >
                        {senderName}
                      </div>
                      <div
                        className={`rounded-2xl px-4 py-3 shadow-sm break-words ${
                          isMine
                            ? 'rounded-br-md bg-gradient-to-br from-teal-500 to-teal-600 text-white'
                            : 'rounded-bl-md border border-slate-200 bg-white text-slate-800'
                        }`}
                      >
                        <div className="whitespace-pre-wrap">{m.content}</div>
                        <div
                          className={`mt-2 text-[11px] ${
                            isMine ? 'text-teal-50/90' : 'text-slate-400'
                          }`}
                        >
                          {formatTime(m.createdAt)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div ref={bottomRef} />
          </>
        )}

        {/* AI */}
        {activeTab === 'ai' && (
          <>
            {aiMessages.length === 0 && !aiLoading && (
              <div className="flex h-full min-h-[240px] items-center justify-center px-6 text-center">
                <div className="space-y-2">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                    <Bot className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-medium text-slate-700">
                    AI туслахаас асуултаа асуу
                  </p>
                  <p className="text-xs text-slate-400">
                    Гэрээний талаар тайлбар, эрсдэл, заалтын санал авч болно.
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {aiMessages.map((m) => {
                const isUser = m.role === 'user';

                return (
                  <div
                    key={m.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm break-words ${
                        isUser
                          ? 'rounded-br-md bg-gradient-to-br from-teal-500 to-teal-600 text-white'
                          : m.isError
                            ? 'rounded-bl-md border border-red-200 bg-red-50 text-red-700'
                            : 'rounded-bl-md border border-slate-200 bg-white text-slate-800'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{m.content}</div>
                      <div
                        className={`mt-2 text-[11px] ${
                          isUser ? 'text-teal-50/90' : 'text-slate-400'
                        }`}
                      >
                        {formatTime(m.createdAt)}
                      </div>
                    </div>
                  </div>
                );
              })}

              {aiLoading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 text-slate-500 shadow-sm">
                    Хариулж байна...
                  </div>
                </div>
              )}
            </div>

            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* INPUT */}
      {activeTab === 'chat' && (
        <div className="border-t border-slate-200 bg-white/80 p-3 backdrop-blur">
          <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="min-h-[42px] flex-1 bg-transparent px-3 py-2 text-sm text-slate-700 outline-none placeholder:text-slate-400"
            placeholder="Write a message..."
          />

          <button
            onClick={handleSend}
            disabled={!input.trim()}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-teal-500 px-4 text-sm font-medium text-white transition hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
              <SendHorizonal className="h-4 w-4" />
            Send
          </button>
          </div>
        </div>
      )}

      {activeTab === 'ai' && (
        <div className="border-t border-slate-200 bg-white/80 p-3 backdrop-blur">
          <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
            <input
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSendAi();
                }
              }}
              className="min-h-[42px] flex-1 bg-transparent px-3 py-2 text-sm text-slate-700 outline-none placeholder:text-slate-400"
              placeholder="AI туслахаас асуултаа асуу..."
            />

            <button
              onClick={() => void handleSendAi()}
              disabled={!aiInput.trim() || aiLoading}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-teal-500 px-4 text-sm font-medium text-white transition hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <SendHorizonal className="h-4 w-4" />
              {aiLoading ? 'Thinking...' : 'Ask AI'}
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
