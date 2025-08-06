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
exports.userRouter = void 0;
const express_1 = require("express");
const middleware_1 = require("../middleware");
const index_1 = require("../types/index");
const db_1 = __importDefault(require("../db"));
exports.userRouter = (0, express_1.Router)();
exports.userRouter.post("/metadata", middleware_1.checkUserMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const body = req.body;
    const parsed = index_1.metadata.safeParse(body);
    if (!parsed.success) {
        res.status(400).json({ message: "Invalid inputs" });
        return;
    }
    try {
        let data = yield db_1.default.avatar.findFirst({
            where: {
                id: parsed.data.avatarId
            }
        });
        if (!data) {
            res.status(400).json({ message: "Please give valid id for the avatar" });
            return;
        }
        yield db_1.default.user.update({
            where: { id: req.userId },
            data: { avatarId: parsed.data.avatarId }
        });
        res.status(200).json({ message: "Successfully updated" });
    }
    catch (e) {
        res.status(400).json({ message: "Error While processing metadata" });
    }
}));
exports.userRouter.get("/metadata/bulk", middleware_1.checkUserMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userIdsString = (req.query.ids || "[]");
    const userIds = (userIdsString).slice(1, userIdsString.length - 2).split(",");
    try {
        const metadata = yield db_1.default.user.findMany({
            where: {
                id: { in: userIds }
            },
            select: {
                id: true,
                avatar: true
            }
        });
        res.json({
            avatars: metadata.map(m => {
                var _a;
                return ({
                    userId: m.id,
                    imageurl: (_a = m.avatar) === null || _a === void 0 ? void 0 : _a.imageUrl
                });
            })
        });
    }
    catch (e) {
        res.status(500).json({ message: "Server error" });
    }
}));
