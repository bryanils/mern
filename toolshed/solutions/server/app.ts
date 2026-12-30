import express, { type NextFunction, type Request, type Response } from 'express';
import { HttpError } from './errors';
import { routes } from './routes';
import { webhookRoutes } from './webhookRoutes';

export function createApp() {
  const app = express();
  // Webhooks need the untouched body, so they come before the JSON parser.
  app.use('/api/webhooks', express.raw({ type: 'application/json' }), webhookRoutes);
  app.use(express.json());
  app.use('/api', routes);
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof HttpError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });
  return app;
}
