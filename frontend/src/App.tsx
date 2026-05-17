import { useState } from 'react';
import { PDFUploader } from './components/PDFUploader';
import { Chat } from './components/Chat';
import { DocumentList } from './components/DocumentList';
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

        <DocumentList
          documents={uploads}
          onCleared={() => setUploads([])}
          onDeleted={(id) =>
            setUploads((prev) => prev.filter((d) => d.documentId !== id))
          }
        />

        <Chat documents={uploads} />
      </main>

      <footer className="footer">
        <small>
          Backend: <code>{import.meta.env.VITE_API_URL ?? 'http://localhost:3000'}</code>
        </small>
      </footer>
    </div>
  );
}
