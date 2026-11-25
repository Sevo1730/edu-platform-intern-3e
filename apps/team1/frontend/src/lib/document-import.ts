import mammoth from 'mammoth';
import { readFile } from 'node:fs/promises';
import * as XLSX from 'xlsx';

type JsonPrimitive = string | number | boolean | null;
type JsonValue =
  | JsonPrimitive
  | JsonValue[]
  | { [key: string]: JsonValue | undefined };

type TipTapNode = {
  [key: string]: JsonValue | undefined;
  type: string;
  text?: string;
  attrs?: { [key: string]: JsonValue | undefined };
  content?: TipTapNode[];
};

type TipTapTextNode = TipTapNode & {
  type: 'text';
  text: string;
};

type TipTapParagraphNode = TipTapNode & {
  type: 'paragraph';
  content?: TipTapTextNode[];
};

type TipTapHeadingNode = TipTapNode & {
  type: 'heading';
  attrs: {
    level: 2;
  };
  content: TipTapTextNode[];
};

export type TipTapDocNode = {
  [key: string]: JsonValue | undefined;
  type: 'doc';
  content: TipTapNode[];
};

function createParagraph(text: string): TipTapParagraphNode {
  const normalized = text.replace(/\s+/g, ' ').trim();

  if (!normalized) {
    return {
      type: 'paragraph',
    };
  }

  return {
    type: 'paragraph',
    content: [
      {
        type: 'text',
        text: normalized,
      },
    ],
  };
}

function createHeading(text: string): TipTapHeadingNode {
  return {
    type: 'heading',
    attrs: {
      level: 2,
    },
    content: [
      {
        type: 'text',
        text,
      },
    ],
  };
}

function createDocument(nodes: TipTapNode[]): TipTapDocNode {
  return {
    type: 'doc',
    content: nodes.length > 0 ? nodes : [createParagraph('')],
  };
}

export function createEmptyEditorContent(): TipTapDocNode {
  return createDocument([createParagraph('')]);
}

function parseJsonLike(value: unknown): unknown {
  if (typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim();

  if (
    !trimmed ||
    (!trimmed.startsWith('{') &&
      !trimmed.startsWith('[') &&
      !trimmed.startsWith('"'))
  ) {
    return value;
  }

  try {
    const parsed = JSON.parse(trimmed);

    if (parsed === value) {
      return value;
    }

    return parseJsonLike(parsed);
  } catch {
    return value;
  }
}

function isTipTapNode(value: unknown): value is TipTapNode {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as {
    type?: unknown;
    text?: unknown;
    content?: unknown;
  };

  return (
    typeof candidate.type === 'string' &&
    (candidate.text === undefined || typeof candidate.text === 'string') &&
    (candidate.content === undefined || Array.isArray(candidate.content))
  );
}

function isTipTapDocNode(value: unknown): value is TipTapDocNode {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as {
    type?: unknown;
    content?: unknown;
  };

  return (
    candidate.type === 'doc' &&
    Array.isArray(candidate.content) &&
    candidate.content.every((entry) => isTipTapNode(entry))
  );
}

function extractPlainText(value: unknown): string {
  const parsed = parseJsonLike(value);

  if (!parsed) {
    return '';
  }

  if (typeof parsed === 'string') {
    return parsed;
  }

  if (Array.isArray(parsed)) {
    return parsed.map((entry) => extractPlainText(entry)).join('\n');
  }

  if (typeof parsed !== 'object') {
    return '';
  }

  const candidate = parsed as {
    text?: unknown;
    content?: unknown;
  };

  const ownText = typeof candidate.text === 'string' ? candidate.text : '';
  const childText = Array.isArray(candidate.content)
    ? candidate.content.map((entry) => extractPlainText(entry)).join('\n')
    : '';

  return [ownText, childText].filter(Boolean).join('\n');
}

function isEmptyParagraphNode(value: TipTapNode): boolean {
  return (
    value.type === 'paragraph' && (!value.content || value.content.length === 0)
  );
}

function getParagraphText(value: TipTapNode): string | null {
  if (value.type !== 'paragraph' || !Array.isArray(value.content)) {
    return null;
  }

  if (value.content.length !== 1) {
    return null;
  }

  const [textNode] = value.content;

  if (textNode?.type !== 'text' || typeof textNode.text !== 'string') {
    return null;
  }

  return textNode.text;
}

function getEmbeddedDoc(value: TipTapDocNode): TipTapDocNode | null {
  const meaningfulNodes = value.content.filter(
    (node) => !isEmptyParagraphNode(node),
  );

  if (meaningfulNodes.length === 0) {
    return null;
  }

  const nestedDocs = meaningfulNodes
    .map((node) => {
      const paragraphText = getParagraphText(node);

      if (!paragraphText) {
        return null;
      }

      const parsedDoc = parseJsonLike(paragraphText);

      return isTipTapDocNode(parsedDoc)
        ? { doc: parsedDoc, sourceLength: paragraphText.length }
        : null;
    })
    .filter(
      (entry): entry is { doc: TipTapDocNode; sourceLength: number } =>
        entry !== null,
    );

  if (nestedDocs.length === 0 || nestedDocs.length !== meaningfulNodes.length) {
    return null;
  }

  nestedDocs.sort((left, right) => right.sourceLength - left.sourceLength);

  return nestedDocs[0]?.doc ?? null;
}

function unwrapNestedEditorContent(value: unknown): unknown {
  const parsed = parseJsonLike(value);

  if (!isTipTapDocNode(parsed)) {
    return parsed;
  }

  const embeddedDoc = getEmbeddedDoc(parsed);

  if (!embeddedDoc) {
    return parsed;
  }

  return unwrapNestedEditorContent(embeddedDoc);
}

function createDocumentFromText(value: string): TipTapDocNode {
  const paragraphs = value
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => createParagraph(line));

  return createDocument(paragraphs);
}

export function normalizeEditorContent(value: unknown): TipTapDocNode {
  const parsed = unwrapNestedEditorContent(value);

  if (isTipTapDocNode(parsed)) {
    return createDocument(parsed.content);
  }

  const plainText = extractPlainText(parsed).trim();

  if (!plainText) {
    return createEmptyEditorContent();
  }

  return createDocumentFromText(plainText);
}

export function normalizeEditorSnapshot(value: unknown): TipTapDocNode | null {
  if (value === null || value === undefined) {
    return null;
  }

  return normalizeEditorContent(value);
}

async function importWordDocument(buffer: Buffer): Promise<TipTapDocNode> {
  const result = await mammoth.extractRawText({ buffer });
  const paragraphs = result.value
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => createParagraph(line));

  return createDocument(paragraphs);
}

async function importSpreadsheet(buffer: Buffer): Promise<TipTapDocNode> {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const nodes: Array<TipTapParagraphNode | TipTapHeadingNode> = [];

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];

    if (!sheet) {
      continue;
    }

    nodes.push(createHeading(sheetName));

    const rows = XLSX.utils.sheet_to_json<(string | number | boolean | null)[]>(
      sheet,
      {
        header: 1,
        blankrows: false,
        defval: '',
      },
    );

    for (const row of rows) {
      const line = row
        .map((cell) => String(cell ?? '').trim())
        .filter(Boolean)
        .join(' | ');

      if (line) {
        nodes.push(createParagraph(line));
      }
    }

    if (nodes[nodes.length - 1]?.type !== 'paragraph') {
      nodes.push(createParagraph(''));
    }
  }

  return createDocument(nodes);
}

function createImportFallback(
  fileName: string,
  reason?: string,
): TipTapDocNode {
  return createDocument([
    createHeading(fileName),
    createParagraph('Файлын агуулгыг автоматаар бүрэн хөрвүүлж чадсангүй.'),
    createParagraph(
      'Энэ төрлийн файл дээр DOCX, XLSX формат хамгийн сайн ажиллана.',
    ),
    ...(reason ? [createParagraph(`Алдаа: ${reason}`)] : []),
  ]);
}

async function importBufferToEditorContent(
  fileName: string,
  buffer: Buffer,
): Promise<TipTapDocNode> {
  const extension = fileName.split('.').pop()?.toLowerCase();

  try {
    if (extension === 'xls' || extension === 'xlsx') {
      return await importSpreadsheet(buffer);
    }

    if (extension === 'doc' || extension === 'docx') {
      return await importWordDocument(buffer);
    }

    return createImportFallback(fileName);
  } catch (error) {
    return createImportFallback(
      fileName,
      error instanceof Error ? error.message : undefined,
    );
  }
}

export async function importFileToEditorContent(
  file: File,
): Promise<TipTapDocNode> {
  return importBufferToEditorContent(
    file.name,
    Buffer.from(await file.arrayBuffer()),
  );
}

export async function importStoredFileToEditorContent(
  filePath: string,
  fileName: string,
): Promise<TipTapDocNode> {
  return importBufferToEditorContent(fileName, await readFile(filePath));
}
