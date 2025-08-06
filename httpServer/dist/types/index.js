"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createMapSchema = exports.updateElement = exports.createElement = exports.DeleteElementSchema = exports.AddElementSchema = exports.createSpaceSchema = exports.adminAvatarSchema = exports.metadata = exports.signInSchema = exports.signUpSchema = void 0;
const zod_1 = require("zod");
exports.signUpSchema = zod_1.z.object({
    username: zod_1.z.string().min(5),
    password: zod_1.z.string().min(5),
    type: zod_1.z.enum(["admin", "user"]),
});
exports.signInSchema = zod_1.z.object({
    username: zod_1.z.string().min(5),
    password: zod_1.z.string().min(5),
});
exports.metadata = zod_1.z.object({
    avatarId: zod_1.z.string()
});
exports.adminAvatarSchema = zod_1.z.object({
    imageUrl: zod_1.z.string(),
    name: zod_1.z.string()
});
exports.createSpaceSchema = zod_1.z.object({
    name: zod_1.z.string(),
    dimensions: zod_1.z.string(),
    mapId: zod_1.z.string().optional()
});
exports.AddElementSchema = zod_1.z.object({
    elementId: zod_1.z.string(),
    spaceId: zod_1.z.string(),
    x: zod_1.z.number(),
    y: zod_1.z.number()
});
exports.DeleteElementSchema = zod_1.z.object({
    id: zod_1.z.string(),
});
exports.createElement = zod_1.z.object({
    imageUrl: zod_1.z.string(),
    width: zod_1.z.number(),
    height: zod_1.z.number(),
    static: zod_1.z.boolean()
});
exports.updateElement = zod_1.z.object({
    imageUrl: zod_1.z.string(),
});
const element = zod_1.z.object({
    elementId: zod_1.z.string(),
    x: zod_1.z.number(),
    y: zod_1.z.number()
});
exports.createMapSchema = zod_1.z.object({
    thumbnail: zod_1.z.string(),
    dimensions: zod_1.z.string(),
    name: zod_1.z.string(),
    defaultElements: zod_1.z.array(element)
});
