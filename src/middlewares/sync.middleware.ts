import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';

export const authenticateSync = (req: Request, res: Response, next: NextFunction) => {
  const syncSecret = req.headers['x-sync-secret'];

  if (typeof syncSecret !== 'string' || syncSecret !== env.sheetsSyncSecret) {
    return res.status(401).json({
      message: 'Sincronización no autorizada.',
    });
  }

  next();
};