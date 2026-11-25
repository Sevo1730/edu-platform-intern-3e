import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

function sanitizeFileName(fileName: string) {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
}

export function buildStoredFilePath(joinCode: string, fileName: string) {
  const cleanedName = sanitizeFileName(fileName);
  return `/uploads/${joinCode}/${crypto.randomUUID()}-${cleanedName}`;
}

export function resolvePublicFilePath(fileUrl: string) {
  const relativePath = fileUrl.replace(/^\/+/, '');
  return path.join(process.cwd(), 'apps/team1/frontend/public', relativePath);
}

export async function saveUploadedContractFile(
  file: File,
  joinCode: string,
): Promise<string> {
  const fileUrl = buildStoredFilePath(joinCode, file.name);
  const destinationPath = resolvePublicFilePath(fileUrl);

  await mkdir(path.dirname(destinationPath), { recursive: true });
  await writeFile(destinationPath, Buffer.from(await file.arrayBuffer()));

  return fileUrl;
}
