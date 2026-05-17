import { env } from './env';
import { PineconeVectorRepository } from '../pinecone/PineconeVectorRepository';
import { MistralEmbeddingService } from '../mistral/MistralEmbeddingService';
import { MistralLLMService } from '../mistral/MistralLLMService';
import { PDFProcessor } from '../pdf/PDFProcessor';
import { IngestDocumentUseCase } from '../../application/use-cases/IngestDocumentUseCase';
import { AskQuestionUseCase } from '../../application/use-cases/AskQuestionUseCase';
import { ClearAllDocumentsUseCase } from '../../application/use-cases/ClearAllDocumentsUseCase';
import { DeleteDocumentUseCase } from '../../application/use-cases/DeleteDocumentUseCase';

export interface AppContainer {
  ingestDocumentUseCase: IngestDocumentUseCase;
  askQuestionUseCase: AskQuestionUseCase;
  clearAllDocumentsUseCase: ClearAllDocumentsUseCase;
  deleteDocumentUseCase: DeleteDocumentUseCase;
}

export function buildContainer(): AppContainer {
  const pdfProcessor = new PDFProcessor({
    chunkSize: env.chunking.chunkSize,
    chunkOverlap: env.chunking.chunkOverlap,
  });

  const embeddingService = new MistralEmbeddingService({
    apiKey: env.mistral.apiKey,
    model: env.mistral.embeddingModel,
  });

  const llmService = new MistralLLMService({
    apiKey: env.mistral.apiKey,
    model: env.mistral.llmModel,
  });

  const vectorRepository = new PineconeVectorRepository({
    apiKey: env.pinecone.apiKey,
    indexName: env.pinecone.indexName,
    cloud: env.pinecone.cloud,
    region: env.pinecone.region,
  });

  const ingestDocumentUseCase = new IngestDocumentUseCase(
    pdfProcessor,
    embeddingService,
    vectorRepository
  );

  const askQuestionUseCase = new AskQuestionUseCase(
    embeddingService,
    vectorRepository,
    llmService,
    env.retrieval.topK
  );

  const clearAllDocumentsUseCase = new ClearAllDocumentsUseCase(vectorRepository);
  const deleteDocumentUseCase = new DeleteDocumentUseCase(vectorRepository);

  return {
    ingestDocumentUseCase,
    askQuestionUseCase,
    clearAllDocumentsUseCase,
    deleteDocumentUseCase,
  };
}
