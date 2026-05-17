import { Chunk, ChunkMetadata } from '../entities/Chunk';

export interface VectorSearchResult {
  id: string;
  score: number;
  metadata: ChunkMetadata;
}

export interface VectorSearchFilter {
  documentId?: string;
}

export interface IVectorRepository {
  upsertChunks(chunks: Chunk[], embeddings: number[][]): Promise<void>;
  search(
    queryEmbedding: number[],
    topK: number,
    filter?: VectorSearchFilter
  ): Promise<VectorSearchResult[]>;
  deleteByDocumentId(documentId: string): Promise<void>;
  deleteAll(): Promise<void>;
  ensureIndex(dimension: number): Promise<void>;
}
