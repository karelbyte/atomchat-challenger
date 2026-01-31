import 'express-async-errors';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import usersRoutes from './routes/users.routes';
import tasksRoutes from './routes/tasks.routes';
import { authMiddleware } from './middleware/auth.middleware';

const app = express();

const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') ?? [
  'http://localhost:4200',
  'https://atomchall-ce20b.web.app',
  'https://atomchat-front.fly.dev',
];
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(require('cookie-parser')());

app.use('/users', usersRoutes);
app.use('/tasks', authMiddleware, tasksRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'No encontrado' });
});

const GRPC_NOT_FOUND = 5; 
const GRPC_FAILED_PRECONDITION = 9; 

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  const code = (err as { code?: number }).code;
  let status = 500;
  let message = 'Error interno del servidor';
  if (code === GRPC_NOT_FOUND) {
    status = 503;
    message = 'Base de datos no disponible';
  } else if (code === GRPC_FAILED_PRECONDITION) {
    status = 503;
    message = 'Firestore en construcción. Espera unos minutos y vuelve a intentar.';
  }
  res.status(status).json({ error: message });
});

export default app;
