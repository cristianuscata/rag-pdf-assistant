import { IVectorRepository } from '../../domain/repositories/IVectorRepository';

export interface DeleteDocumentInput {
  documentId: string;
}

export interface DeleteDocumentOutput {
  deletedDocumentId: string;
}

export class DeleteDocumentUseCase {
  constructor(private readonly vectorRepository: IVectorRepository) {}

  async execute(input: DeleteDocumentInput): Promise<DeleteDocumentOutput> {
    const documentId = (input.documentId ?? '').trim();
    if (!documentId) {
      throw new Error('documentId is required');
    }
    await this.vectorRepository.deleteByDocumentId(documentId);
    return { deletedDocumentId: documentId };
  }
}
