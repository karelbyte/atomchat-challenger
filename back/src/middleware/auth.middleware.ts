import { Request, Response, NextFunction } from 'express';
import { verify } from '../auth/jwt';

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  let token: string | undefined = req.cookies?.session;
  if (!token) {
    const header = req.headers.authorization;
    if (header?.startsWith('Bearer ')) token = header.slice(7);
  }
  if (!token) {
    res.status(401).json({ error: 'No autorizado' });
    return;
  }
  const userId = verify(token);
  if (!userId) {
    res.status(401).json({ error: 'No autorizado' });
    return;
  }
  req.userId = userId;
  next();
}
