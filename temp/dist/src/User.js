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
exports.User = void 0;
const RoomManager_1 = require("./RoomManager");
const db_1 = __importDefault(require("./db"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
require("dotenv/config");
const PASSWORD = process.env.PASSWORD;
function getRandomString(length) {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
}
class User {
    constructor(ws) {
        this.ws = ws;
        this.id = getRandomString(10);
        this.x = 0;
        this.y = 0;
    }
    initHandlers() {
        this.ws.on("message", (data) => __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            const parsedData = JSON.parse(data.toString());
            switch (parsedData.type) {
                case "join":
                    this.spaceId = parsedData.payload.spaceId;
                    const token = parsedData.payload.token;
                    const userId = jsonwebtoken_1.default.verify(token, PASSWORD).userId;
                    if (!userId) {
                        this.ws.close();
                        return;
                    }
                    this.userId = userId;
                    const space = yield db_1.default.space.findFirst({
                        where: {
                            id: this.spaceId
                        }
                    });
                    if (!space) {
                        this.ws.close();
                        return;
                    }
                    this.spaceId = space.id;
                    RoomManager_1.RoomManager.getInstance().addUser(this.spaceId, this);
                    this.x = Math.floor(Math.random() * space.width);
                    this.y = Math.floor(Math.random() * ((_a = space.height) !== null && _a !== void 0 ? _a : 0));
                    this.send({
                        type: "space-joined",
                        payload: {
                            spawn: {
                                x: this.x,
                                y: this.y
                            },
                            users: (_c = (_b = RoomManager_1.RoomManager.getInstance().rooms.get(this.spaceId)) === null || _b === void 0 ? void 0 : _b.map((u) => ({ id: u.id }))) !== null && _c !== void 0 ? _c : []
                        }
                    });
                    RoomManager_1.RoomManager.getInstance().broadcast({
                        type: "user-join",
                        payload: {
                            userId: this.userId,
                            x: this.x,
                            y: this.y
                        }
                    }, this, this.spaceId);
                    break;
                case "move":
                    const moveX = parsedData.payload.x;
                    const moveY = parsedData.payload.y;
                    const xDisplacement = Math.abs(this.x - moveX);
                    const yDisplacement = Math.abs(this.y - moveY);
                    if ((xDisplacement == 1 && yDisplacement == 0) || (xDisplacement == 0 && yDisplacement == 1)) {
                        this.x = moveX;
                        this.y = moveY;
                        RoomManager_1.RoomManager.getInstance().broadcast({
                            type: "move",
                            payload: {
                                x: this.x,
                                y: this.y
                            }
                        }, this, this.spaceId);
                        return;
                    }
                    this.send({
                        type: "movement-rejected",
                        payload: {
                            x: this.x,
                            y: this.y
                        }
                    });
            }
        }));
    }
    destory() {
        RoomManager_1.RoomManager.getInstance().broadcast({
            type: "user-left",
            payload: {
                userId: this.userId,
            }
        }, this, this.spaceId);
        RoomManager_1.RoomManager.getInstance().removeUser(this, this.spaceId);
    }
    send(payload) {
        this.ws.send(JSON.stringify(payload));
    }
}
exports.User = User;
