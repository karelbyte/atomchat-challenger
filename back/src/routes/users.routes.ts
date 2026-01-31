import { Router, Request, Response } from 'express';
import { userRepository } from '../repositories/user.repository';
import { CreateUserDto } from '../domain/user';
import { sign } from '../auth/jwt';

const router = Router();

const SESSION_COOKIE = 'session';
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60;

function setSessionCookie(res: Response, token: string): void {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: COOKIE_MAX_AGE,
  });
}

router.get('/', async (req: Request, res: Response) => {
  const email = req.query.email as string;
  if (!email || typeof email !== 'string') {
    res.status(400).json({ error: 'Email es requerido' });
    return;
  }
  const user = await userRepository.findByEmail(email);
  if (!user) {
    res.status(404).json({ error: 'Usuario no encontrado' });
    return;
  }
  const token = sign(user.id);
  setSessionCookie(res, token);
  res.json({
    id: user.id,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
    token,
  });
});

router.post('/', async (req: Request, res: Response) => {
  const body = req.body as CreateUserDto;
  const email = body?.email;
  if (!email || typeof email !== 'string') {
    res.status(400).json({ error: 'Email es requerido' });
    return;
  }
  const user = await userRepository.create(email);
  const token = sign(user.id);
  setSessionCookie(res, token);
  res.status(201).json({
    id: user.id,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
    token,
  });
});

export default router;
