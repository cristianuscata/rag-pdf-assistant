import { Pinecone, Index } from '@pinecone-database/pinecone';
import {
  IVectorRepository,
  VectorSearchFilter,
  VectorSearchResult,
} from '../../domain/repositories/IVectorRepository';
import { Chunk, ChunkMetadata } from '../../domain/entities/Chunk';

export interface PineconeRepoConfig {
  apiKey: string;
  indexName: string;
  cloud: string;
  region: string;
}

export class PineconeVectorRepository implements IVectorRepository {
  private readonly client: Pinecone;
  private readonly indexName: string;
  private readonly cloud: string;
  private readonly region: string;
  private indexReady: boolean = false;

  constructor(config: PineconeRepoConfig) {
    this.client = new Pinecone({ apiKey: config.apiKey });
    this.indexName = config.indexName;
    this.cloud = config.cloud;
    this.region = config.region;
  }

  async ensureIndex(dimension: number): Promise<void> {
    if (this.indexReady) return;

    const { indexes = [] } = await this.client.listIndexes();
    const exists = indexes.some((i) => i.name === this.indexName);

    if (!exists) {
      await this.client.createIndex({
        name: this.indexName,
        dimension,
        metric: 'cosine',
        spec: {
          serverless: {
            cloud: this.cloud as 'aws' | 'gcp' | 'azure',
            region: this.region,
          },
        },
        waitUntilReady: true,
      });
    }

    this.indexReady = true;
  }

  private getIndex(): Index {
    return this.client.Index(this.indexName);
  }

  async upsertChunks(chunks: Chunk[], embeddings: number[][]): Promise<void> {
    if (chunks.length === 0) return;
    const index = this.getIndex();

    const vectors = chunks.map((chunk, i) => ({
      id: chunk.id,
      values: embeddings[i],
      metadata: chunk.metadata as unknown as Record<string, string | number | boolean | string[]>,
    }));

    const batchSize = 100;
    for (let i = 0; i < vectors.length; i += batchSize) {
      const batch = vectors.slice(i, i + batchSize);
      await index.upsert(batch);
    }
  }

  async search(
    queryEmbedding: number[],
    topK: number,
    filter?: VectorSearchFilter
  ): Promise<VectorSearchResult[]> {
    const index = this.getIndex();

    const pineconeFilter =
      filter?.documentId !== undefined && filter.documentId !== ''
        ? { documentId: { $eq: filter.documentId } }
        : undefined;

    const response = await index.query({
      vector: queryEmbedding,
      topK,
      includeMetadata: true,
      ...(pineconeFilter ? { filter: pineconeFilter } : {}),
    });

    return (response.matches ?? []).map((match) => ({
      id: match.id,
      score: match.score ?? 0,
      metadata: (match.metadata ?? {}) as unknown as ChunkMetadata,
    }));
  }

  async deleteByDocumentId(documentId: string): Promise<void> {
    const index = this.getIndex();
    await index.deleteMany({ documentId: { $eq: documentId } });
  }

  async deleteAll(): Promise<void> {
    // Serverless indexes don't support deleteAll on the root namespace directly
    // in all SDK versions; using the default namespace works reliably.
    const index = this.getIndex();
    try {
      await index.namespace('').deleteAll();
    } catch {
      await index.deleteAll();
    }
  }
}
