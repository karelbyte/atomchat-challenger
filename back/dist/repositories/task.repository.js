"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.taskRepository = void 0;
const firebase_1 = require("../config/firebase");
const firestore_1 = require("firebase-admin/firestore");
const COLLECTION = 'tasks';
exports.taskRepository = {
    async findAllByUserId(userId) {
        const snapshot = await firebase_1.db
            .collection(COLLECTION)
            .where('userId', '==', userId)
            .orderBy('createdAt', 'desc')
            .get();
        return snapshot.docs.map((doc) => {
            var _a, _b, _c, _d;
            const data = doc.data();
            return {
                id: doc.id,
                userId: data.userId,
                title: data.title,
                description: data.description,
                createdAt: (_c = (_b = (_a = data.createdAt) === null || _a === void 0 ? void 0 : _a.toDate) === null || _b === void 0 ? void 0 : _b.call(_a)) !== null && _c !== void 0 ? _c : new Date(data.createdAt),
                completed: (_d = data.completed) !== null && _d !== void 0 ? _d : false,
            };
        });
    },
    async create(userId, title, description) {
        var _a;
        const ref = firebase_1.db.collection(COLLECTION).doc();
        const now = firestore_1.FieldValue.serverTimestamp();
        await ref.set({
            userId,
            title,
            description,
            createdAt: now,
            completed: false,
        });
        const doc = await ref.get();
        const data = doc.data();
        return {
            id: doc.id,
            userId: data.userId,
            title: data.title,
            description: data.description,
            createdAt: new Date(),
            completed: (_a = data.completed) !== null && _a !== void 0 ? _a : false,
        };
    },
    async findById(id) {
        var _a, _b, _c, _d;
        const doc = await firebase_1.db.collection(COLLECTION).doc(id).get();
        if (!doc.exists)
            return null;
        const data = doc.data();
        return {
            id: doc.id,
            userId: data.userId,
            title: data.title,
            description: data.description,
            createdAt: (_c = (_b = (_a = data.createdAt) === null || _a === void 0 ? void 0 : _a.toDate) === null || _b === void 0 ? void 0 : _b.call(_a)) !== null && _c !== void 0 ? _c : new Date(data.createdAt),
            completed: (_d = data.completed) !== null && _d !== void 0 ? _d : false,
        };
    },
    async update(id, dto) {
        var _a, _b, _c, _d;
        const ref = firebase_1.db.collection(COLLECTION).doc(id);
        const doc = await ref.get();
        if (!doc.exists)
            return null;
        const updates = {};
        if (dto.title !== undefined)
            updates.title = dto.title;
        if (dto.description !== undefined)
            updates.description = dto.description;
        if (dto.completed !== undefined)
            updates.completed = dto.completed;
        if (Object.keys(updates).length > 0)
            await ref.update(updates);
        const updated = await ref.get();
        const data = updated.data();
        return {
            id: updated.id,
            userId: data.userId,
            title: data.title,
            description: data.description,
            createdAt: (_c = (_b = (_a = data.createdAt) === null || _a === void 0 ? void 0 : _a.toDate) === null || _b === void 0 ? void 0 : _b.call(_a)) !== null && _c !== void 0 ? _c : new Date(data.createdAt),
            completed: (_d = data.completed) !== null && _d !== void 0 ? _d : false,
        };
    },
    async delete(id) {
        const ref = firebase_1.db.collection(COLLECTION).doc(id);
        const doc = await ref.get();
        if (!doc.exists)
            return false;
        await ref.delete();
        return true;
    },
};
