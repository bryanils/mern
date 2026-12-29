import express from 'express';
import { pino } from 'pino';
import { pinoHttp } from 'pino-http';
import { errorHandler } from './middleware/errorHandler';
import { requireAgency } from './middleware/auth';
import { routes } from './routes';

export function createApp() {
  const app = express();
  const logger = pino({
    level: process.env.LOG_LEVEL ?? 'info',
    redact: ['req.headers["x-api-key"]'],
  });

  app.use(pinoHttp({ logger }));
  app.use(express.json({ limit: '100kb' }));
  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });
  app.use('/api', requireAgency, routes);
  app.use(errorHandler);
  return app;
}
