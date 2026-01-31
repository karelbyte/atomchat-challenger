import { db } from '../config/firebase';
import { User } from '../domain/user';
import { FieldValue } from 'firebase-admin/firestore';

const COLLECTION = 'users';

const toUser = (doc: FirebaseFirestore.DocumentSnapshot<FirebaseFirestore.DocumentData>) => {
  const data = doc.data()!;
  return {
    id: doc.id,
    email: data.email,
    createdAt: data.createdAt?.toDate?.() ?? new Date(data.createdAt),
  };
};

export const userRepository = {
  async findByEmail(email: string): Promise<User | null> {
    const sanitizedEmail = email.trim().toLowerCase();
    const doc = await db.collection(COLLECTION).doc(sanitizedEmail).get();
    if (!doc.exists) return null;
    return toUser(doc);
  },

  async create(email: string): Promise<User> {
    const sanitizedEmail = email.trim().toLowerCase();
    const ref = db.collection(COLLECTION).doc(sanitizedEmail);
    const exists = (await ref.get()).exists;
    if (exists) {
      const doc = await ref.get();
      return toUser(doc);
    }
    await ref.set({
      email: sanitizedEmail,
      createdAt: FieldValue.serverTimestamp(),
    });
    const doc = await ref.get();
    return toUser(doc);
  },
};
