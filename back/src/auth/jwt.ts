import jwt from 'jsonwebtoken';

// con fines practicos use un secret hardcodeado pero en producción debería ser un secret dinamico
const SECRET = process.env.JWT_SECRET ?? 'gwggSkAgEAAoIBAQC9SsUbnDW4Z7iA';
const EXPIRES_IN = '7d';

export function sign(userId: string): string {
  return jwt.sign({ userId }, SECRET, { expiresIn: EXPIRES_IN });
}

export function verify(token: string): string | null {
  try {
    const decoded = jwt.verify(token, SECRET) as { userId: string };
    return decoded.userId ?? null;
  } catch {
    return null;
  }
}
