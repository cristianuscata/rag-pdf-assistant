const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/$/, '');

export interface UploadResponse {
  documentId: string;
  filename: string;
  pageCount: number;
  chunkCount: number;
}

export interface ChatSource {
  documentId: string;
  filename: string;
  chunkIndex: number;
  text: string;
  score: number;
}

export interface ChatResponse {
  question: string;
  answer: string;
  sources: ChatSource[];
  createdAt: string;
}

async function parseError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (data && typeof data.error === 'string') return data.error;
  } catch {
    /* ignore */
  }
  return `Request failed with status ${res.status}`;
}

export async function uploadPdf(file: File): Promise<UploadResponse> {
  const form = new FormData();
  form.append('file', file);

  const res = await fetch(`${API_URL}/api/documents`, {
    method: 'POST',
    body: form,
  });

  if (!res.ok) throw new Error(await parseError(res));
  return (await res.json()) as UploadResponse;
}

export async function askQuestion(
  question: string,
  documentId?: string
): Promise<ChatResponse> {
  const body: Record<string, unknown> = { question };
  if (documentId) body.documentId = documentId;

  const res = await fetch(`${API_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) throw new Error(await parseError(res));
  return (await res.json()) as ChatResponse;
}

export async function clearAllDocuments(): Promise<{ cleared: boolean }> {
  const res = await fetch(`${API_URL}/api/documents`, { method: 'DELETE' });
  if (!res.ok) throw new Error(await parseError(res));
  return (await res.json()) as { cleared: boolean };
}

export async function deleteDocument(documentId: string): Promise<void> {
  const res = await fetch(`${API_URL}/api/documents/${encodeURIComponent(documentId)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(await parseError(res));
}
