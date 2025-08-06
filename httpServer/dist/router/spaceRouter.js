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
exports.spaceRouter = void 0;
const express_1 = require("express");
const db_1 = __importDefault(require("../db"));
const middleware_1 = require("../middleware");
const types_1 = require("../types");
exports.spaceRouter = (0, express_1.Router)();
exports.spaceRouter.post("/", middleware_1.checkUserMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const body = req.body;
    const parsed = types_1.createSpaceSchema.safeParse(body);
    if (!parsed.success) {
        res.status(411).json({ message: "Invalid input" });
        return;
    }
    try {
        if (!parsed.data.mapId) {
            const space = yield db_1.default.space.create({
                data: {
                    name: parsed.data.name,
                    width: parseInt(parsed.data.dimensions.split("x")[0]),
                    height: parseInt(parsed.data.dimensions.split("x")[1]),
                    creatorId: req.userId
                }
            });
            res.json({ spaceId: space.id });
            return;
        }
        const map = yield db_1.default.map.findUnique({
            where: {
                id: parsed.data.mapId
            },
            select: {
                mapElements: true,
                width: true,
                height: true
            }
        });
        if (!map) {
            res.status(400).json({ message: "Map not found" });
            return;
        }
        let space = yield db_1.default.$transaction(() => __awaiter(void 0, void 0, void 0, function* () {
            const space = yield db_1.default.space.create({
                data: {
                    name: parsed.data.name,
                    width: map.width,
                    height: map.height,
                    creatorId: req.userId
                }
            });
            yield db_1.default.spaceElements.createMany({
                data: map.mapElements.map(e => ({
                    spaceId: space.id,
                    elementId: e.elementId,
                    x: e.x,
                    y: e.y
                }))
            });
            return space;
        }));
        res.json({ spaceId: space.id });
    }
    catch (e) {
        res.status(500).json({ message: "error while creating the space" });
    }
}));
exports.spaceRouter.delete("/element", middleware_1.checkUserMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const parsedData = types_1.DeleteElementSchema.safeParse(req.body);
    if (!parsedData.success) {
        res.status(411).json({ message: "Invalid Inputs" });
        return;
    }
    try {
        const space = yield db_1.default.spaceElements.findUnique({
            where: {
                id: parsedData.data.id
            },
            include: {
                space: true
            }
        });
        if (!(space === null || space === void 0 ? void 0 : space.space.creatorId) || space.space.creatorId !== req.userId) {
            res.status(403).json({ message: "Forbidden" });
            return;
        }
        yield db_1.default.spaceElements.delete({
            where: {
                id: parsedData.data.id
            }
        });
        res.json({ message: "Element deleted" });
    }
    catch (e) {
        res.status(500).json({ message: "Server issue while deleting the message" });
    }
}));
exports.spaceRouter.delete('/:spaceId', middleware_1.checkUserMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const id = req.params.spaceId;
    const space = yield db_1.default.space.findUnique({
        where: {
            id
        },
        select: {
            creatorId: true
        }
    });
    if (!space) {
        res.status(400).json({ message: "Cannot find space" });
        return;
    }
    if (space.creatorId !== req.userId) {
        res.status(403).json({ message: "Not allowed to delete" });
        return;
    }
    try {
        yield db_1.default.space.delete({
            where: {
                id
            },
        });
        res.json({ message: "deleted space" });
    }
    catch (e) {
        res.status(500).json({ message: "Error while deleting space" });
    }
}));
exports.spaceRouter.get("/all", middleware_1.checkUserMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let space = yield db_1.default.space.findMany({
            where: {
                creatorId: req.userId
            }
        });
        res.json({
            spaces: space.map(s => ({
                id: s.id,
                name: s.name,
                thumbnail: s.thumbnail,
                dimensions: `${s.width}x${s.height}`
            }))
        });
    }
    catch (e) {
        res.status(500).json({ message: "Error while getting space" });
        return;
    }
}));
exports.spaceRouter.get("/:spaceId", middleware_1.checkUserMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const spaceId = req.params.spaceId;
    try {
        const data = yield db_1.default.space.findUnique({
            where: {
                id: spaceId
            },
            include: {
                elements: {
                    include: {
                        element: true
                    }
                }
            }
        });
        if (!data) {
            res.status(400).json({ message: "No space found" });
            return;
        }
        res.json({
            dimensions: `${data.width}x${data.height}`,
            elements: data.elements.map(e => ({
                id: e.id,
                element: {
                    id: e.element.id,
                    imageUrl: e.element.imageUrl,
                    static: e.element.static,
                    height: e.element.height,
                    width: e.element.width
                },
                x: e.x,
                y: e.y
            }))
        });
    }
    catch (e) {
        res.status(500).json({ message: "Error while getting the space from spaceid" });
    }
}));
exports.spaceRouter.post("/element", middleware_1.checkUserMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const parsedData = types_1.AddElementSchema.safeParse(req.body);
    if (!parsedData.success) {
        res.status(400).json({ message: "Invalid Inputs" });
        return;
    }
    try {
        const space = yield db_1.default.space.findUnique({
            where: {
                id: parsedData.data.spaceId,
                creatorId: req.userId
            },
            select: {
                width: true,
                height: true
            }
        });
        if (!space) {
            res.status(400).json({ message: "Please provide a valid space" });
            return;
        }
        yield db_1.default.spaceElements.create({
            data: {
                spaceId: parsedData.data.spaceId,
                elementId: parsedData.data.elementId,
                x: parsedData.data.x,
                y: parsedData.data.y
            }
        });
        res.status(200).json({ message: "Element added" });
    }
    catch (e) {
        res.status(500).json({ message: "Server error while adding element" });
    }
}));
