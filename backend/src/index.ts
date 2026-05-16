import { env } from './infrastructure/config/env';
import { buildContainer } from './infrastructure/config/container';
import { createApp } from './api/server';

function main(): void {
  const container = buildContainer();
  const app = createApp(container, env.corsOrigin);

  app.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(
      `[server] RAG PDF Assistant API listening on port ${env.port} (${env.nodeEnv})`
    );
  });
}

try {
  main();
} catch (err) {
  // eslint-disable-next-line no-console
  console.error('[fatal] Failed to start server:', err);
  process.exit(1);
}
