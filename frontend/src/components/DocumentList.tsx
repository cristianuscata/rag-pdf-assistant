import { useState } from 'react';
import {
  clearAllDocuments,
  deleteDocument,
  UploadResponse,
} from '../services/api';

interface Props {
  documents: UploadResponse[];
  onCleared: () => void;
  onDeleted: (documentId: string) => void;
}

export function DocumentList({ documents, onCleared, onDeleted }: Props) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleClearAll = async () => {
    if (!confirm('¿Borrar TODOS los documentos indexados? Esta acción no se puede deshacer.')) {
      return;
    }
    setBusy('all');
    setError(null);
    try {
      await clearAllDocuments();
      onCleared();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al limpiar el índice');
    } finally {
      setBusy(null);
    }
  };

  const handleDelete = async (documentId: string, filename: string) => {
    if (!confirm(`¿Eliminar "${filename}" del índice?`)) return;
    setBusy(documentId);
    setError(null);
    try {
      await deleteDocument(documentId);
      onDeleted(documentId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar el documento');
    } finally {
      setBusy(null);
    }
  };

  if (documents.length === 0) return null;

  return (
    <section className="card">
      <div className="doc-header">
        <h3>2. Documentos indexados ({documents.length})</h3>
        <button
          type="button"
          className="danger"
          onClick={handleClearAll}
          disabled={busy !== null}
        >
          {busy === 'all' ? 'Limpiando…' : '🗑 Limpiar todo'}
        </button>
      </div>
      <ul className="doc-list">
        {documents.map((d) => (
          <li key={d.documentId}>
            <span>
              <code>{d.filename}</code> · {d.chunkCount} fragmentos
            </span>
            <button
              type="button"
              className="danger-outline"
              onClick={() => handleDelete(d.documentId, d.filename)}
              disabled={busy !== null}
            >
              {busy === d.documentId ? '…' : 'Eliminar'}
            </button>
          </li>
        ))}
      </ul>
      {error && <p className="error">{error}</p>}
    </section>
  );
}
