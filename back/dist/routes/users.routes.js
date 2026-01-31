"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_repository_1 = require("../repositories/user.repository");
const jwt_1 = require("../auth/jwt");
const router = (0, express_1.Router)();
const SESSION_COOKIE = 'session';
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60;
function setSessionCookie(res, token) {
    const isProd = process.env.NODE_ENV === 'production';
    res.cookie(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: isProd,
        sameSite: 'lax',
        path: '/',
        maxAge: COOKIE_MAX_AGE,
    });
}
router.get('/', async (req, res) => {
    const email = req.query.email;
    if (!email || typeof email !== 'string') {
        res.status(400).json({ error: 'Email es requerido' });
        return;
    }
    const user = await user_repository_1.userRepository.findByEmail(email);
    if (!user) {
        res.status(404).json({ error: 'Usuario no encontrado' });
        return;
    }
    const token = (0, jwt_1.sign)(user.id);
    setSessionCookie(res, token);
    res.json({
        id: user.id,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
        token,
    });
});
router.post('/', async (req, res) => {
    const body = req.body;
    const email = body === null || body === void 0 ? void 0 : body.email;
    if (!email || typeof email !== 'string') {
        res.status(400).json({ error: 'Email es requerido' });
        return;
    }
    const user = await user_repository_1.userRepository.create(email);
    const token = (0, jwt_1.sign)(user.id);
    setSessionCookie(res, token);
    res.status(201).json({
        id: user.id,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
        token,
    });
});
exports.default = router;
