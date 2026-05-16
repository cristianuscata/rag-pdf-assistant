import { MistralAIEmbeddings } from '@langchain/mistralai';
import { IEmbeddingService } from '../../domain/services/IEmbeddingService';

const MISTRAL_EMBED_DIMENSION = 1024;

export interface MistralEmbeddingConfig {
  apiKey: string;
  model: string;
}

export class MistralEmbeddingService implements IEmbeddingService {
  private readonly embeddings: MistralAIEmbeddings;

  constructor(config: MistralEmbeddingConfig) {
    this.embeddings = new MistralAIEmbeddings({
      apiKey: config.apiKey,
      model: config.model,
    });
  }

  async embedDocuments(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return [];
    return this.embeddings.embedDocuments(texts);
  }

  async embedQuery(text: string): Promise<number[]> {
    return this.embeddings.embedQuery(text);
  }

  getDimension(): number {
    return MISTRAL_EMBED_DIMENSION;
  }
}
