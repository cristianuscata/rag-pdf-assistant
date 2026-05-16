import { ChangeEvent, useRef, useState } from 'react';
import { uploadPdf, UploadResponse } from '../services/api';

interface Props {
  onUploaded: (info: UploadResponse) => void;
}

export function PDFUploader({ onUploaded }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [filename, setFilename] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<UploadResponse | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setError(null);
    if (!file) {
      setFilename('');
      return;
    }
    setFilename(file.name);
  };

  const handleUpload = async () => {
    const file = inputRef.current?.files?.[0];
    if (!file) {
      setError('Selecciona un archivo PDF primero');
      return;
    }
    setIsUploading(true);
    setError(null);
    try {
      const result = await uploadPdf(file);
      setLastResult(result);
      onUploaded(result);
      if (inputRef.current) inputRef.current.value = '';
      setFilename('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al subir el PDF');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section className="card">
      <h2>1. Sube un PDF</h2>
      <p className="muted">
        El documento se trocea, se generan embeddings con Mistral y se almacenan en
        Pinecone.
      </p>
      <div className="uploader">
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleChange}
          disabled={isUploading}
        />
        <button
          type="button"
          onClick={handleUpload}
          disabled={isUploading || !filename}
        >
          {isUploading ? 'Procesando…' : 'Subir y procesar'}
        </button>
      </div>
      {error && <p className="error">{error}</p>}
      {lastResult && (
        <p className="success">
          ✓ <strong>{lastResult.filename}</strong> — {lastResult.pageCount} páginas,{' '}
          {lastResult.chunkCount} fragmentos indexados.
        </p>
      )}
    </section>
  );
}
