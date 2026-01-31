import { Router, Request, Response } from 'express';
import { taskRepository } from '../repositories/task.repository';
import { UpdateTaskDto } from '../domain/task';

const router = Router();

/*Lla validación la hago a mano en las rutas pero realmente debería usar una librería de validación como Zod, etc */ 

function toTaskJson(task: {
  id: string;
  userId: string;
  title: string;
  description: string;
  createdAt: Date;
  completed: boolean;
}) {
  return {
    id: task.id,
    userId: task.userId,
    title: task.title,
    description: task.description,
    createdAt: task.createdAt.toISOString(),
    completed: task.completed,
  };
}

router.get('/', async (req: Request, res: Response) => {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: 'No autorizado' });
    return;
  }
  const tasks = await taskRepository.findAllByUserId(userId);
  res.json(tasks.map(toTaskJson));
});

router.post('/', async (req: Request, res: Response) => {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: 'No autorizado' });
    return;
  }
  const body = req.body as { title?: string; description?: string };
  const title = body?.title;
  const description = body?.description;
  if (!title || typeof title !== 'string') {
    res.status(400).json({ error: 'título es requerido' });
    return;
  }
  if (description === undefined || typeof description !== 'string') {
    res.status(400).json({ error: 'descripción es requerida' });
    return;
  }
  const task = await taskRepository.create(userId, title, description);
  res.status(201).json(toTaskJson(task));
});

router.put('/:id', async (req: Request, res: Response) => {
  const id = req.params.id;
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: 'No autorizado' });
    return;
  }
  const existing = await taskRepository.findById(id);
  if (!existing) {
    res.status(404).json({ error: 'Tarea no encontrada' });
    return;
  }
  if (existing.userId !== userId) {
    res.status(403).json({ error: 'No autorizado' });
    return;
  }
  const body = req.body as UpdateTaskDto;
  const dto: UpdateTaskDto = {};
  if (body?.title !== undefined) dto.title = body.title;
  if (body?.description !== undefined) dto.description = body.description;
  if (body?.completed !== undefined) dto.completed = Boolean(body.completed);
  const task = await taskRepository.update(id, dto);
  if (!task) {
    res.status(404).json({ error: 'Tarea no encontrada' });
    return;
  }
  res.json(toTaskJson(task));
});

router.delete('/:id', async (req: Request, res: Response) => {
  const id = req.params.id;
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: 'No autorizado' });
    return;
  }
  const existing = await taskRepository.findById(id);
  if (!existing) {
    res.status(404).json({ error: 'Tarea no encontrada' });
    return;
  }
  if (existing.userId !== userId) {
    res.status(403).json({ error: 'No autorizado' });
    return;
  }
  await taskRepository.delete(id);
  res.status(204).send();
});

export default router;
