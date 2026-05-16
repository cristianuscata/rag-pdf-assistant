import { v4 as uuidv4 } from 'uuid';
import { Document } from '../../domain/entities/Document';
import { Chunk } from '../../domain/entities/Chunk';
import { IVectorRepository } from '../../domain/repositories/IVectorRepository';
import { IEmbeddingService } from '../../domain/services/IEmbeddingService';
import { IPDFProcessor } from '../../domain/services/IPDFProcessor';

export interface IngestDocumentInput {
  filename: string;
  fileBuffer: Buffer;
}

export interface IngestDocumentOutput {
  documentId: string;
  filename: string;
  pageCount: number;
  chunkCount: number;
}

export class IngestDocumentUseCase {
  constructor(
    private readonly pdfProcessor: IPDFProcessor,
    private readonly embeddingService: IEmbeddingService,
    private readonly vectorRepository: IVectorRepository
  ) {}

  async execute(input: IngestDocumentInput): Promise<IngestDocumentOutput> {
    const { filename, fileBuffer } = input;

    const { text, pageCount } = await this.pdfProcessor.extractText(fileBuffer);
    if (!text || text.trim().length === 0) {
      throw new Error('The PDF appears to be empty or contains no extractable text');
    }

    const documentId = uuidv4();
    const document = new Document(documentId, filename, text);

    const chunkTexts = await this.pdfProcessor.splitIntoChunks(document.content);
    if (chunkTexts.length === 0) {
      throw new Error('Could not split the document into chunks');
    }

    const chunks: Chunk[] = chunkTexts.map((chunkText, index) => {
      const chunkId = `${documentId}::${index}`;
      return new Chunk(chunkId, documentId, chunkText, index, {
        documentId,
        filename: document.filename,
        chunkIndex: index,
        text: chunkText,
      });
    });

    await this.vectorRepository.ensureIndex(this.embeddingService.getDimension());

    const embeddings = await this.embeddingService.embedDocuments(
      chunks.map((c) => c.text)
    );

    if (embeddings.length !== chunks.length) {
      throw new Error('Mismatch between number of chunks and embeddings');
    }

    await this.vectorRepository.upsertChunks(chunks, embeddings);

    return {
      documentId,
      filename: document.filename,
      pageCount,
      chunkCount: chunks.length,
    };
  }
}
