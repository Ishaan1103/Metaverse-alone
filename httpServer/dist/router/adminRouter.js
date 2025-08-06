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
exports.adminRouter = void 0;
const express_1 = require("express");
const middleware_1 = require("../middleware");
const index_1 = require("../types/index");
const db_1 = __importDefault(require("../db"));
exports.adminRouter = (0, express_1.Router)();
exports.adminRouter.post("/element", middleware_1.checkAdminMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const parsedData = index_1.createElement.safeParse(req.body);
    if (!parsedData.success) {
        res.status(411).json({ message: "Invalid Inputs" });
        return;
    }
    try {
        const ele = yield db_1.default.element.create({
            data: {
                width: parsedData.data.width,
                height: parsedData.data.height,
                static: parsedData.data.static,
                imageUrl: parsedData.data.imageUrl
            }
        });
        res.json({ id: ele.id });
    }
    catch (e) {
        res.status(500).json({ message: "Error while processing create element" });
    }
}));
exports.adminRouter.put("/element/:elementId", middleware_1.checkAdminMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const eleId = req.params.elementId;
    const parsedData = index_1.updateElement.safeParse(req.body);
    if (!parsedData.success) {
        res.status(411).json({ message: "Invalid Inputs" });
        return;
    }
    try {
        yield db_1.default.element.update({
            where: {
                id: eleId
            },
            data: {
                imageUrl: parsedData.data.imageUrl
            }
        });
        res.json({ message: "Element changed" });
    }
    catch (e) {
        res.status(500).json({ message: "Error while updating element" });
    }
}));
exports.adminRouter.post("/avatar", middleware_1.checkAdminMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const body = req.body;
    const parsedData = index_1.adminAvatarSchema.safeParse(body);
    if (!parsedData.success) {
        res.status(411).json({ message: "Invalid Inputs" });
        return;
    }
    try {
        let data = yield db_1.default.avatar.create({
            data: {
                imageUrl: parsedData.data.imageUrl,
                name: parsedData.data.name,
            }
        });
        res.json({ avatarId: data.id });
    }
    catch (e) {
        res.status(500).json({ message: "Server error while creating avatar" });
    }
}));
exports.adminRouter.post("/map", middleware_1.checkAdminMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const parsedData = index_1.createMapSchema.safeParse(req.body);
    if (!parsedData.success) {
        res.status(400).json({ message: "Invalid input" });
        return;
    }
    try {
        const map = yield db_1.default.map.create({
            data: {
                height: parseInt(parsedData.data.dimensions.split("x")[1]),
                name: parsedData.data.name,
                width: parseInt(parsedData.data.dimensions.split("x")[0]),
                thumbnail: parsedData.data.thumbnail,
                mapElements: {
                    create: parsedData.data.defaultElements.map(e => ({
                        elementId: e.elementId,
                        x: e.x,
                        y: e.y
                    }))
                }
            }
        });
        res.json({ id: map.id });
    }
    catch (e) {
        res.status(500).json({ message: "Server error while creating a map" });
    }
}));
