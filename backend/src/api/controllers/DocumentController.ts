import { NextFunction, Request, Response } from 'express';
import { IngestDocumentUseCase } from '../../application/use-cases/IngestDocumentUseCase';

export class DocumentController {
  constructor(private readonly ingestDocumentUseCase: IngestDocumentUseCase) {}

  upload = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'No file uploaded. Use field name "file".' });
        return;
      }
      if (file.mimetype !== 'application/pdf' && !file.originalname.toLowerCase().endsWith('.pdf')) {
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
}
