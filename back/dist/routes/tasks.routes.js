"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const task_repository_1 = require("../repositories/task.repository");
const router = (0, express_1.Router)();
function toTaskJson(task) {
    return {
        id: task.id,
        userId: task.userId,
        title: task.title,
        description: task.description,
        createdAt: task.createdAt.toISOString(),
        completed: task.completed,
    };
}
router.get('/', async (req, res) => {
    const userId = req.userId;
    if (!userId) {
        res.status(401).json({ error: 'No autorizado' });
        return;
    }
    const tasks = await task_repository_1.taskRepository.findAllByUserId(userId);
    res.json(tasks.map(toTaskJson));
});
router.post('/', async (req, res) => {
    const userId = req.userId;
    if (!userId) {
        res.status(401).json({ error: 'No autorizado' });
        return;
    }
    const body = req.body;
    const title = body === null || body === void 0 ? void 0 : body.title;
    const description = body === null || body === void 0 ? void 0 : body.description;
    if (!title || typeof title !== 'string') {
        res.status(400).json({ error: 'título es requerido' });
        return;
    }
    if (description === undefined || typeof description !== 'string') {
        res.status(400).json({ error: 'descripción es requerida' });
        return;
    }
    const task = await task_repository_1.taskRepository.create(userId, title, description);
    res.status(201).json(toTaskJson(task));
});
router.put('/:id', async (req, res) => {
    const id = req.params.id;
    const userId = req.userId;
    if (!userId) {
        res.status(401).json({ error: 'No autorizado' });
        return;
    }
    const existing = await task_repository_1.taskRepository.findById(id);
    if (!existing) {
        res.status(404).json({ error: 'Tarea no encontrada' });
        return;
    }
    if (existing.userId !== userId) {
        res.status(403).json({ error: 'No autorizado' });
        return;
    }
    const body = req.body;
    const dto = {};
    if ((body === null || body === void 0 ? void 0 : body.title) !== undefined)
        dto.title = body.title;
    if ((body === null || body === void 0 ? void 0 : body.description) !== undefined)
        dto.description = body.description;
    if ((body === null || body === void 0 ? void 0 : body.completed) !== undefined)
        dto.completed = Boolean(body.completed);
    const task = await task_repository_1.taskRepository.update(id, dto);
    if (!task) {
        res.status(404).json({ error: 'Tarea no encontrada' });
        return;
    }
    res.json(toTaskJson(task));
});
router.delete('/:id', async (req, res) => {
    const id = req.params.id;
    const userId = req.userId;
    if (!userId) {
        res.status(401).json({ error: 'No autorizado' });
        return;
    }
    const existing = await task_repository_1.taskRepository.findById(id);
    if (!existing) {
        res.status(404).json({ error: 'Tarea no encontrada' });
        return;
    }
    if (existing.userId !== userId) {
        res.status(403).json({ error: 'No autorizado' });
        return;
    }
    await task_repository_1.taskRepository.delete(id);
    res.status(204).send();
});
exports.default = router;
