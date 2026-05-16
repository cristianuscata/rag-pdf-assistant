import { Router } from 'express';
import multer from 'multer';
import { AppContainer } from '../../infrastructure/config/container';
import { DocumentController } from '../controllers/DocumentController';
import { ChatController } from '../controllers/ChatController';

export function buildRouter(container: AppContainer): Router {
  const router = Router();

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB
  });

  const documentController = new DocumentController(container.ingestDocumentUseCase);
  const chatController = new ChatController(container.askQuestionUseCase);

  router.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  router.post('/documents', upload.single('file'), documentController.upload);
  router.post('/chat', chatController.ask);

  return router;
}
