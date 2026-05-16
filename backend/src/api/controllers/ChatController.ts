import { NextFunction, Request, Response } from 'express';
import { AskQuestionUseCase } from '../../application/use-cases/AskQuestionUseCase';

export class ChatController {
  constructor(private readonly askQuestionUseCase: AskQuestionUseCase) {}

  ask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { question, topK } = (req.body ?? {}) as {
        question?: unknown;
        topK?: unknown;
      };

      if (typeof question !== 'string' || question.trim().length === 0) {
        res.status(400).json({ error: 'Field "question" must be a non-empty string' });
        return;
      }

      const topKValue =
        typeof topK === 'number' && Number.isFinite(topK) && topK > 0
          ? Math.floor(topK)
          : undefined;

      const answer = await this.askQuestionUseCase.execute({
        question,
        topK: topKValue,
      });

      res.json({
        question: answer.question,
        answer: answer.text,
        sources: answer.sources,
        createdAt: answer.createdAt.toISOString(),
      });
    } catch (err) {
      next(err);
    }
  };
}
