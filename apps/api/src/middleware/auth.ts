import { createHash } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../errors';
import { Agency } from '../models';

declare global {
  namespace Express {
    interface Request {
      agencyId: string;
    }
  }
}

export const hashApiKey = (key: string) => createHash('sha256').update(key).digest('hex');

export async function requireAgency(req: Request, _res: Response, next: NextFunction) {
  const key = req.header('x-api-key');
  const agency = key ? await Agency.findOne({ apiKeyHash: hashApiKey(key) }).lean() : null;
  if (!agency) throw new HttpError(401, 'Invalid API key');
  req.agencyId = String(agency._id);
  next();
}
