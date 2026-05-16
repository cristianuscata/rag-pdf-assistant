export interface ChunkMetadata {
  documentId: string;
  filename: string;
  chunkIndex: number;
  text: string;
  [key: string]: unknown;
}

export class Chunk {
  constructor(
    public readonly id: string,
    public readonly documentId: string,
    public readonly text: string,
    public readonly index: number,
    public readonly metadata: ChunkMetadata
  ) {
    if (!id) throw new Error('Chunk id is required');
    if (!documentId) throw new Error('Chunk documentId is required');
    if (!text || text.trim().length === 0) {
      throw new Error('Chunk text cannot be empty');
    }
  }
}
