'use client';

import type { Content } from '@tiptap/core';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEditorStore } from '@/store/use-editor-store';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import FontFamily from '@tiptap/extension-font-family';
import { TextStyle } from '@tiptap/extension-text-style';
import TextAlign from '@tiptap/extension-text-align';
import { FontSize } from '@/extensions/font-size';
import { useLiveblocksExtension } from '@liveblocks/react-tiptap';
import { useEffect, useRef, useState } from 'react';
import { ySyncPluginKey } from 'y-prosemirror';
import type { Editor as TiptapEditor } from '@tiptap/react';

const EDIT_LOG_DELAY_MS = 1200;

function serializeContent(content: Content | null) {
  return JSON.stringify(content ?? null);
}

/* =========================
   COLLAB EDITOR
========================= */

function CollaborativeEditor({
  contractId,
  initialContent,
  readOnly = false,
}: {
  contractId: string;
  initialContent: Content | null;
  readOnly?: boolean;
}) {
  const setEditor = useEditorStore((state) => state.setEditor);

  const editorRef = useRef<TiptapEditor | null>(null);
  const lastLoggedSnapshotRef = useRef<Content | null>(initialContent);

  const flushTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasPendingLocalEditRef = useRef(false);
  const isLoggingRef = useRef(false);

  const liveblocks = useLiveblocksExtension({
    initialContent: initialContent ?? undefined,
  });

  function clearQueuedEditLog() {
    if (flushTimeoutRef.current) {
      clearTimeout(flushTimeoutRef.current);
      flushTimeoutRef.current = null;
    }
  }

  useEffect(() => {
    lastLoggedSnapshotRef.current = initialContent;
    hasPendingLocalEditRef.current = false;
    clearQueuedEditLog();

    return () => {
      clearQueuedEditLog();
    };
  }, [contractId, initialContent]);

  function scheduleEditLogFlush(delay = EDIT_LOG_DELAY_MS) {
    clearQueuedEditLog();
    flushTimeoutRef.current = setTimeout(() => {
      void flushEditActivity();
    }, delay);
  }

  async function flushEditActivity() {
    if (readOnly) return; // 🔥 IMPORTANT GUARD

    if (isLoggingRef.current) return;
    if (!hasPendingLocalEditRef.current) return;

    const editor = editorRef.current;
    if (!editor) return;

    const before = lastLoggedSnapshotRef.current;
    const after = editor.getJSON();

    if (serializeContent(before) === serializeContent(after)) {
      hasPendingLocalEditRef.current = false;
      lastLoggedSnapshotRef.current = after;
      return;
    }

    isLoggingRef.current = true;

    try {
      const response = await fetch(`/api/contracts/${contractId}/edits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ before, after }),
      });

      if (!response.ok) throw new Error('save failed');

      hasPendingLocalEditRef.current = false;
      lastLoggedSnapshotRef.current = after;
    } finally {
      isLoggingRef.current = false;
    }
  }

  function queueEditLog() {
    if (readOnly) return;
    hasPendingLocalEditRef.current = true;
    if (!isLoggingRef.current) scheduleEditLogFlush();
  }

  const editor = useEditor({
    immediatelyRender: false,
    editable: !readOnly, // 🔥 THIS IS MAIN FIX

    shouldRerenderOnTransaction: false,

    onCreate({ editor }) {
      editorRef.current = editor;
      setEditor(editor);
    },

    onDestroy() {
      editorRef.current = null;
      setEditor(null);
    },

    onUpdate({ editor, transaction }) {
      setEditor(editor);
      editorRef.current = editor;

      if (readOnly) return;

      const syncMeta = transaction.getMeta(ySyncPluginKey) as
        | { isChangeOrigin?: boolean }
        | undefined;

      if (syncMeta?.isChangeOrigin) {
        return;
      }

      if (transaction.docChanged) {
        queueEditLog();
      }
    },

    editorProps: {
      attributes: {
        class:
          'focus:outline-none bg-white flex flex-col min-h-[1054px] w-[816px] pt-10 pr-14 pb-10 cursor-text',
      },
    },

    extensions: [
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      StarterKit.configure({ undoRedo: false }),
      FontFamily,
      TextStyle,
      TaskList,
      FontSize,
      TaskItem.configure({ nested: true }),
      liveblocks,
    ],
  });

  return (
    <div className="w-full flex justify-center">
      <EditorContent editor={editor} />
    </div>
  );
}

/* =========================
   MAIN WRAPPER
========================= */

export const Editor = ({
  contractId,
  readOnly = false,
}: {
  contractId: string;
  readOnly?: boolean;
}) => {
  const [initialContent, setInitialContent] = useState<Content | null>();

  useEffect(() => {
    fetch(`/api/contracts/contractsController?id=${contractId}`)
      .then((r) => r.json())
      .then((d) => setInitialContent(d.content ?? null));
  }, [contractId]);

  if (initialContent === undefined) {
    return <div>Loading...</div>;
  }

  return (
    <CollaborativeEditor
      contractId={contractId}
      initialContent={initialContent}
      readOnly={readOnly}
    />
  );
};
