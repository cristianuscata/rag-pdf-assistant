import { Answer, AnswerSource } from '../../domain/entities/Answer';
import { IVectorRepository } from '../../domain/repositories/IVectorRepository';
import { IEmbeddingService } from '../../domain/services/IEmbeddingService';
import { ILLMService, LLMMessage } from '../../domain/services/ILLMService';

export interface AskQuestionInput {
  question: string;
  topK?: number;
  documentId?: string;
}

const SYSTEM_PROMPT = `Eres un asistente experto que responde preguntas usando exclusivamente el CONTEXTO proporcionado.

Reglas:
- Responde de forma clara, concisa y en el mismo idioma de la pregunta.
- Si el contexto no contiene información suficiente para responder, dilo abiertamente.
- No inventes datos que no estén en el contexto.
- Cuando sea útil, cita el fragmento referenciándolo como [fuente N].`;

export class AskQuestionUseCase {
  constructor(
    private readonly embeddingService: IEmbeddingService,
    private readonly vectorRepository: IVectorRepository,
    private readonly llmService: ILLMService,
    private readonly defaultTopK: number = 4
  ) {}

  async execute(input: AskQuestionInput): Promise<Answer> {
    const question = (input.question ?? '').trim();
    if (!question) {
      throw new Error('Question cannot be empty');
    }

    const topK = input.topK ?? this.defaultTopK;
    const queryEmbedding = await this.embeddingService.embedQuery(question);

    const filter =
      input.documentId && input.documentId.trim() !== ''
        ? { documentId: input.documentId.trim() }
        : undefined;

    const results = await this.vectorRepository.search(queryEmbedding, topK, filter);

    const sources: AnswerSource[] = results.map((r) => ({
      documentId: String(r.metadata.documentId ?? ''),
      filename: String(r.metadata.filename ?? ''),
      chunkIndex: Number(r.metadata.chunkIndex ?? 0),
      text: String(r.metadata.text ?? ''),
      score: r.score,
    }));

    const contextBlock = sources.length
      ? sources
          .map(
            (s, i) =>
              `[fuente ${i + 1}] (archivo: ${s.filename}, fragmento: ${s.chunkIndex})\n${s.text}`
          )
          .join('\n\n---\n\n')
      : '(sin contexto disponible)';

    const messages: LLMMessage[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `CONTEXTO:\n${contextBlock}\n\nPREGUNTA:\n${question}`,
      },
    ];

    const text = await this.llmService.generate(messages);
    return new Answer(question, text, sources);
  }
}
