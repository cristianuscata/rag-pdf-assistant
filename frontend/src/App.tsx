import { useState } from 'react';
import { PDFUploader } from './components/PDFUploader';
import { Chat } from './components/Chat';
import { UploadResponse } from './services/api';

export default function App() {
  const [uploads, setUploads] = useState<UploadResponse[]>([]);

  return (
    <div className="app">
      <header className="header">
        <h1>📄 RAG PDF Assistant</h1>
        <p className="muted">
          Sube PDFs, indexa con Pinecone y conversa con Mistral usando RAG.
        </p>
      </header>

      <main className="main">
        <PDFUploader onUploaded={(info) => setUploads((prev) => [...prev, info])} />

        {uploads.length > 0 && (
          <section className="card">
            <h3>Documentos indexados</h3>
            <ul>
              {uploads.map((u) => (
                <li key={u.documentId}>
                  <code>{u.filename}</code> — {u.chunkCount} fragmentos
                </li>
              ))}
            </ul>
          </section>
        )}

        <Chat />
      </main>

      <footer className="footer">
        <small>
          Backend: <code>{import.meta.env.VITE_API_URL ?? 'http://localhost:3000'}</code>
        </small>
      </footer>
    </div>
  );
}
