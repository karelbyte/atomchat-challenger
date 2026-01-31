import { FieldValue } from 'firebase-admin/firestore';
import { db } from '../config/firebase';
import { Task } from '../domain/task';

const COLLECTION = 'tasks';


const toTask = (doc: FirebaseFirestore.DocumentSnapshot<FirebaseFirestore.DocumentData>) => {
  const data = doc.data()!;
  return {
    id: doc.id,
    userId: data.userId,
    title: data.title,
    description: data.description,
    createdAt: data.createdAt?.toDate?.() ?? new Date(data.createdAt),
    completed: data.completed ?? false,
  };
};

export const taskRepository = {
  async findAllByUserId(userId: string): Promise<Task[]> {
    const tasks = await db
      .collection(COLLECTION)
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();
    return tasks.docs.map((doc) => {
      return toTask(doc);
    });
  },

  async create(userId: string, title: string, description: string): Promise<Task> {
    const ref = db.collection(COLLECTION).doc();
    const now = FieldValue.serverTimestamp();
    await ref.set({
      userId,
      title,
      description,
      createdAt: now,
      completed: false,
    });
    const doc = await ref.get();
    return toTask(doc);
  },

  async findById(id: string): Promise<Task | null> {
    const doc = await db.collection(COLLECTION).doc(id).get();
    if (!doc.exists) return null;
    return toTask(doc);
  },

  async update(id: string, dto: { title?: string; description?: string; completed?: boolean }): Promise<Task | null> {
    const ref = db.collection(COLLECTION).doc(id);
    const doc = await ref.get();
    if (!doc.exists) return null;
    const updates: Record<string, unknown> = {};
    if (dto.title !== undefined) updates.title = dto.title;
    if (dto.description !== undefined) updates.description = dto.description;
    if (dto.completed !== undefined) updates.completed = dto.completed;
    if (Object.keys(updates).length > 0) await ref.update(updates);
    const updated = await ref.get();
    return toTask(updated);
  },

  async delete(id: string): Promise<boolean> {
    const ref = db.collection(COLLECTION).doc(id);
    const doc = await ref.get();
    if (!doc.exists) return false;
    await ref.delete();
    return true;
  },
};
