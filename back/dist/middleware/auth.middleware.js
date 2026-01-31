"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
const jwt_1 = require("../auth/jwt");
function authMiddleware(req, res, next) {
    var _a;
    let token = (_a = req.cookies) === null || _a === void 0 ? void 0 : _a.session;
    if (!token) {
        const header = req.headers.authorization;
        if (header === null || header === void 0 ? void 0 : header.startsWith('Bearer '))
            token = header.slice(7);
    }
    if (!token) {
        res.status(401).json({ error: 'No autorizado' });
        return;
    }
    const userId = (0, jwt_1.verify)(token);
    if (!userId) {
        res.status(401).json({ error: 'No autorizado' });
        return;
    }
    req.userId = userId;
    next();
}
