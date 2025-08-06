"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const db_1 = __importDefault(require("../db"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const index_1 = require("../types/index");
require("dotenv/config");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const userRouter_1 = require("./userRouter");
const adminRouter_1 = require("./adminRouter");
const spaceRouter_1 = require("./spaceRouter");
const middleware_1 = require("../middleware");
exports.router = (0, express_1.Router)();
const salt = parseInt(process.env.SALT);
const PASSWORD = process.env.PASSWORD;
exports.router.post("/signup", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const body = req.body;
    const parsed = index_1.signUpSchema.safeParse(body);
    if (!parsed.success) {
        res.status(411).json({ message: "Incorrect input" });
        return;
    }
    try {
        const hashed = yield bcrypt_1.default.hash(parsed.data.password, salt);
        let result = yield db_1.default.user.create({
            data: {
                username: parsed.data.username,
                password: hashed,
                role: parsed.data.type === "admin" ? "Admin" : "User",
            },
            select: {
                id: true
            }
        });
        res.status(200).json({ userId: result.id });
    }
    catch (e) {
        res.status(400).json({ error: "Error while signup" });
        return;
    }
}));
exports.router.post("/signin", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const body = req.body;
    const parsed = index_1.signInSchema.safeParse(body);
    if (!parsed.success) {
        res.status(411).json({ message: "Incorrect inputs" });
        return;
    }
    try {
        const user = yield db_1.default.user.findFirst({
            where: {
                username: parsed.data.username
            }
        });
        if (!user) {
            res.status(404).json({ message: "Username not found" });
            return;
        }
        const match = yield bcrypt_1.default.compare(parsed.data.password, user.password);
        if (!match) {
            res.status(403).json({ message: "Incorrect password" });
            return;
        }
        const token = jsonwebtoken_1.default.sign({
            userId: user.id,
            role: user.role
        }, PASSWORD, { expiresIn: "12h" });
        res.status(200).json({ token });
    }
    catch (e) {
        res.status(500).json({ message: "Internal server error" });
    }
}));
exports.router.get("/avatars", middleware_1.checkUserMiddleware, (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    let avatarData = yield db_1.default.avatar.findMany({});
    res.status(200).json({
        avatars: avatarData.map(x => ({
            id: x.id,
            imageUrl: x.imageUrl,
            name: x.name
        }))
    });
}));
exports.router.get("/elements", middleware_1.checkUserMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = yield db_1.default.element.findMany({});
        res.json({
            elements: data.map(e => ({
                id: e.id,
                imageUrl: e.imageUrl,
                width: e.width,
                height: e.height,
                static: e.static
            }))
        });
    }
    catch (e) {
        res.status(500).json({ message: "Errow while getting data" });
    }
}));
exports.router.use("/user", userRouter_1.userRouter);
exports.router.use("/space", spaceRouter_1.spaceRouter);
exports.router.use("/admin", adminRouter_1.adminRouter);
exports.router.get("/delete", middleware_1.checkAdminMiddleware, (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield db_1.default.spaceElements.deleteMany({});
        yield db_1.default.mapElements.deleteMany({});
        yield db_1.default.space.deleteMany({});
        yield db_1.default.map.deleteMany({});
        yield db_1.default.element.deleteMany({});
        yield db_1.default.avatar.deleteMany({});
        yield db_1.default.user.deleteMany({});
        res.status(200).json({ message: "successful clean db" });
    }
    catch (e) {
        res.status(500).json({ message: "server error" });
    }
}));
