"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRepository = void 0;
const firebase_1 = require("../config/firebase");
const firestore_1 = require("firebase-admin/firestore");
const COLLECTION = 'users';
exports.userRepository = {
    async findByEmail(email) {
        var _a, _b, _c;
        const sanitizedEmail = email.trim().toLowerCase();
        const doc = await firebase_1.db.collection(COLLECTION).doc(sanitizedEmail).get();
        if (!doc.exists)
            return null;
        const data = doc.data();
        return {
            id: doc.id,
            email: data.email,
            createdAt: (_c = (_b = (_a = data.createdAt) === null || _a === void 0 ? void 0 : _a.toDate) === null || _b === void 0 ? void 0 : _b.call(_a)) !== null && _c !== void 0 ? _c : new Date(data.createdAt),
        };
    },
    async create(email) {
        var _a, _b, _c, _d, _e, _f;
        const sanitizedEmail = email.trim().toLowerCase();
        const ref = firebase_1.db.collection(COLLECTION).doc(sanitizedEmail);
        const exists = (await ref.get()).exists;
        if (exists) {
            const doc = await ref.get();
            const data = doc.data();
            return {
                id: doc.id,
                email: data.email,
                createdAt: (_c = (_b = (_a = data.createdAt) === null || _a === void 0 ? void 0 : _a.toDate) === null || _b === void 0 ? void 0 : _b.call(_a)) !== null && _c !== void 0 ? _c : new Date(data.createdAt),
            };
        }
        await ref.set({
            email: sanitizedEmail,
            createdAt: firestore_1.FieldValue.serverTimestamp(),
        });
        const doc = await ref.get();
        const data = doc.data();
        return {
            id: doc.id,
            email: data.email,
            createdAt: (_f = (_e = (_d = data.createdAt) === null || _d === void 0 ? void 0 : _d.toDate) === null || _e === void 0 ? void 0 : _e.call(_d)) !== null && _f !== void 0 ? _f : new Date(data.createdAt),
        };
    },
};
