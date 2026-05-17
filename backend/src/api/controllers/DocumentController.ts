import { NextFunction, Request, Response } from 'express';
import { IngestDocumentUseCase } from '../../application/use-cases/IngestDocumentUseCase';
import { ClearAllDocumentsUseCase } from '../../application/use-cases/ClearAllDocumentsUseCase';
import { DeleteDocumentUseCase } from '../../application/use-cases/DeleteDocumentUseCase';

export class DocumentController {
  constructor(
    private readonly ingestDocumentUseCase: IngestDocumentUseCase,
    private readonly clearAllDocumentsUseCase: ClearAllDocumentsUseCase,
    private readonly deleteDocumentUseCase: DeleteDocumentUseCase
  ) {}

  upload = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'No file uploaded. Use field name "file".' });
        return;
      }
      if (
        file.mimetype !== 'application/pdf' &&
        !file.originalname.toLowerCase().endsWith('.pdf')
      ) {
        res.status(400).json({ error: 'Only PDF files are accepted' });
        return;
      }

      const result = await this.ingestDocumentUseCase.execute({
        filename: file.originalname,
        fileBuffer: file.buffer,
      });

      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  };

  clearAll = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.clearAllDocumentsUseCase.execute();
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  deleteOne = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const raw = req.params.id;
      const documentId = Array.isArray(raw) ? raw[0] : raw;
      if (!documentId) {
        res.status(400).json({ error: 'documentId param is required' });
        return;
      }
      const result = await this.deleteDocumentUseCase.execute({ documentId });
      res.json(result);
    } catch (err) {
      next(err);
    }
  };
}
