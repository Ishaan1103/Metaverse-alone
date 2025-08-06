"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkUserMiddleware = checkUserMiddleware;
exports.checkAdminMiddleware = checkAdminMiddleware;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
require("dotenv/config");
const PASSWORD = process.env.PASSWORD;
function checkUserMiddleware(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) {
        res.status(401).json({ error: "Please signIn again" });
        return;
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, PASSWORD);
        req.userId = decoded.userId;
        next();
    }
    catch (e) {
        res.status(401).json({ error: "Invalid or expired token" });
        return;
    }
}
let temp;
function checkAdminMiddleware(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) {
        res.status(403).json({ error: "Please signIn again" });
        return;
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, PASSWORD);
        temp = decoded;
        if (decoded.role !== "Admin") {
            res.status(403).json({ message: "You are not allowed" });
            return;
        }
        req.userId = decoded.userId;
        next();
    }
    catch (e) {
        res.status(401).json({ error: "Invalid or expired token" });
        return;
    }
}
