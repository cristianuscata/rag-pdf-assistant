import express, { Application } from 'express';
import cors from 'cors';
import { AppContainer } from '../infrastructure/config/container';
import { buildRouter } from './routes';
import { errorHandler } from './middlewares/errorHandler';

export function createApp(container: AppContainer, corsOrigin: string): Application {
  const app = express();

  const origins =
    corsOrigin === '*'
      ? '*'
      : corsOrigin.split(',').map((o) => o.trim()).filter(Boolean);

  app.use(cors({ origin: origins }));
  app.use(express.json({ limit: '2mb' }));

  app.use('/api', buildRouter(container));

  app.use(errorHandler);

  return app;
}
