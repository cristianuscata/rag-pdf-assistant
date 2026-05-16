import { FormEvent, useState } from 'react';
import { askQuestion, ChatResponse, ChatSource } from '../services/api';

interface ChatTurn {
  id: string;
  question: string;
  answer: string;
  sources: ChatSource[];
}

export function Chat() {
  const [input, setInput] = useState('');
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
      const result: ChatResponse = await askQuestion(question);
      const turn: ChatTurn = {
        id: `${Date.now()}`,
        question: result.question,
        answer: result.answer,
        sources: result.sources,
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
      <h2>2. Habla con el asistente</h2>
      <p className="muted">
        Las respuestas se generan con Mistral usando como contexto los fragmentos más
        relevantes recuperados de Pinecone.
      </p>

      <div className="chat-log">
        {turns.length === 0 && !isLoading && (
          <p className="muted">Todavía no hay preguntas. Escribe la primera abajo.</p>
        )}
        {turns.map((turn) => (
          <div key={turn.id} className="turn">
            <div className="bubble user">
              <span className="role">Tú</span>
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
