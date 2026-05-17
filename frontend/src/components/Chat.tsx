import { FormEvent, useState } from 'react';
import { askQuestion, ChatResponse, ChatSource, UploadResponse } from '../services/api';

interface ChatTurn {
  id: string;
  question: string;
  answer: string;
  sources: ChatSource[];
  scope: string;
}

interface Props {
  documents: UploadResponse[];
}

const ALL_DOCS = '__all__';

export function Chat({ documents }: Props) {
  const [input, setInput] = useState('');
  const [scope, setScope] = useState<string>(ALL_DOCS);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const question = input.trim();
    if (!question || isLoading) return;

    setIsLoading(true);
    setError(null);
    try {
      const documentId = scope === ALL_DOCS ? undefined : scope;
      const result: ChatResponse = await askQuestion(question, documentId);
      const scopeLabel =
        scope === ALL_DOCS
          ? 'todos los documentos'
          : documents.find((d) => d.documentId === scope)?.filename ?? scope;
      const turn: ChatTurn = {
        id: `${Date.now()}`,
        question: result.question,
        answer: result.answer,
        sources: result.sources,
        scope: scopeLabel,
      };
      setTurns((prev) => [...prev, turn]);
      setInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al consultar al asistente');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="card">
      <h2>3. Habla con el asistente</h2>
      <p className="muted">
        Las respuestas se generan con Mistral usando los fragmentos más relevantes
        recuperados de Pinecone.
      </p>

      <div className="scope-row">
        <label htmlFor="scope">Preguntar sobre:</label>
        <select
          id="scope"
          value={scope}
          onChange={(e) => setScope(e.target.value)}
          disabled={isLoading}
        >
          <option value={ALL_DOCS}>Todos los documentos</option>
          {documents.map((d) => (
            <option key={d.documentId} value={d.documentId}>
              {d.filename}
            </option>
          ))}
        </select>
      </div>

      <div className="chat-log">
        {turns.length === 0 && !isLoading && (
          <p className="muted">Todavía no hay preguntas. Escribe la primera abajo.</p>
        )}
        {turns.map((turn) => (
          <div key={turn.id} className="turn">
            <div className="bubble user">
              <span className="role">Tú · sobre {turn.scope}</span>
              <p>{turn.question}</p>
            </div>
            <div className="bubble assistant">
              <span className="role">Asistente</span>
              <p>{turn.answer}</p>
              {turn.sources.length > 0 && (
                <details className="sources">
                  <summary>Fuentes ({turn.sources.length})</summary>
                  <ol>
                    {turn.sources.map((s, i) => (
                      <li key={`${turn.id}-src-${i}`}>
                        <strong>{s.filename}</strong> · fragmento {s.chunkIndex} ·{' '}
                        score {s.score.toFixed(3)}
                        <blockquote>{s.text}</blockquote>
                      </li>
                    ))}
                  </ol>
                </details>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="bubble assistant loading">
            <span className="role">Asistente</span>
            <p>Buscando contexto y generando respuesta…</p>
          </div>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      <form className="chat-input" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe tu pregunta…"
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading || input.trim().length === 0}>
          {isLoading ? 'Enviando…' : 'Preguntar'}
        </button>
      </form>
    </section>
  );
}
