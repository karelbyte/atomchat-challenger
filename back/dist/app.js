"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a, _b;
Object.defineProperty(exports, "__esModule", { value: true });
require("express-async-errors");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const users_routes_1 = __importDefault(require("./routes/users.routes"));
const tasks_routes_1 = __importDefault(require("./routes/tasks.routes"));
const auth_middleware_1 = require("./middleware/auth.middleware");
const app = (0, express_1.default)();
const allowedOrigins = (_b = (_a = process.env.ALLOWED_ORIGINS) === null || _a === void 0 ? void 0 : _a.split(',')) !== null && _b !== void 0 ? _b : [
    'http://localhost:4200',
    'https://atomchall-ce20b.web.app',
    'https://atomchat-front.fly.dev',
];
app.use((0, cors_1.default)({ origin: allowedOrigins, credentials: true }));
app.use(express_1.default.json());
app.use(require('cookie-parser')());
app.use('/users', users_routes_1.default);
app.use('/tasks', auth_middleware_1.authMiddleware, tasks_routes_1.default);
app.use((_req, res) => {
    res.status(404).json({ error: 'No encontrado' });
});
app.use((err, _req, res, _next) => {
    console.error(err);
    const code = err.code;
    let status = 500;
    let message = 'Error interno del servidor';
    if (code === 5) {
        status = 503;
        message = 'Base de datos no disponible';
    }
    else if (code === 9) {
        status = 503;
        message = 'Índice de Firestore en construcción. Espera unos minutos y vuelve a intentar.';
    }
    res.status(status).json({ error: message });
});
exports.default = app;
