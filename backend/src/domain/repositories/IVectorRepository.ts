import { Chunk, ChunkMetadata } from '../entities/Chunk';

export interface VectorSearchResult {
  id: string;
  score: number;
  metadata: ChunkMetadata;
}

export interface IVectorRepository {
  upsertChunks(chunks: Chunk[], embeddings: number[][]): Promise<void>;
  search(queryEmbedding: number[], topK: number): Promise<VectorSearchResult[]>;
  deleteByDocumentId(documentId: string): Promise<void>;
  ensureIndex(dimension: number): Promise<void>;
}
