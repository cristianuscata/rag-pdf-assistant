import { IVectorRepository } from '../../domain/repositories/IVectorRepository';

export interface ClearAllDocumentsOutput {
  cleared: boolean;
}

export class ClearAllDocumentsUseCase {
  constructor(private readonly vectorRepository: IVectorRepository) {}

  async execute(): Promise<ClearAllDocumentsOutput> {
    await this.vectorRepository.deleteAll();
    return { cleared: true };
  }
}
