"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.sign = sign;
exports.verify = verify;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const SECRET = (_a = process.env.JWT_SECRET) !== null && _a !== void 0 ? _a : 'dev-secret-change-in-production';
const EXPIRES_IN = '7d';
function sign(userId) {
    return jsonwebtoken_1.default.sign({ userId }, SECRET, { expiresIn: EXPIRES_IN });
}
function verify(token) {
    var _a;
    try {
        const decoded = jsonwebtoken_1.default.verify(token, SECRET);
        return (_a = decoded.userId) !== null && _a !== void 0 ? _a : null;
    }
    catch (_b) {
        return null;
    }
}
