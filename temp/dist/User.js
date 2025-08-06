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
/*
function getRandomString(length: number) {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
}
export class User {
    public id: string;
    private spaceId?: string;
    private x: number;
    private y: number;
    public userId?: string;
    private ws: WebSocket;
    constructor(ws: WebSocket) {
        this.id = getRandomString(10);
        this.x = 0;
        this.y = 0;
        this.ws = ws;
        this.initHandlers()
    }
    initHandlers() {
        this.ws.on("message", async (data) => {
            const parsedData = JSON.parse(data.toString());
            switch (parsedData.type) {
                case "join":
                    this.spaceId = parsedData.payload.spaceId;
                    const token = parsedData.payload.token;
                    const userId = (jwt.verify(token, PASSWORD) as JwtPayload).userId
                    if (!userId) {
                        this.ws.close()
                        return
                    }
                    this.userId = userId
                    const space = await client.space.findFirst({
                        where: {
                            id: this.spaceId
                        }
                    })
                    if (!space) {
                        this.ws.close();
                        return
                    }
                    this.spaceId = space.id
                    RoomManager.getInstance().addUser(this.spaceId!, this)
                    this.x = Math.floor(Math.random() * space.width)
                    this.y = Math.floor(Math.random() * (space.height ?? 0))

                    this.send({
                        type: "space-joined",
                        payload: {
                            spawn: {
                                x: this.x,
                                y: this.y
                            },
                            users: RoomManager.getInstance().rooms.get(this.spaceId!)?.map((u) => ({ id: u.id })) ?? []
                        }
                    });
                    RoomManager.getInstance().broadcast({
                        type: "user-join",
                        payload: {
                            userId: this.userId,
                            x: this.x,
                            y: this.y
                        }

                    }, this, this.spaceId!)
                    break;
                case "move":
                    const moveX = parsedData.payload.x;
                    const moveY = parsedData.payload.y;
                    const xDisplacement = Math.abs(this.x - moveX);
                    const yDisplacement = Math.abs(this.y - moveY);
                    if ((xDisplacement == 1 && yDisplacement == 0) || (xDisplacement == 0 && yDisplacement == 1)) {
                        this.x = moveX;
                        this.y = moveY;
                        RoomManager.getInstance().broadcast({
                            type: "move",
                            payload: {
                                x: this.x,
                                y: this.y
                            }
                        }, this, this.spaceId!)
                        return
                    }
                    this.send({
                        type: "movement-rejected",
                        payload: {
                            x: this.x,
                            y: this.y
                        }
                    })
            }
        })
    }
    destory() {
        RoomManager.getInstance().broadcast({
            type: "user-left",
            payload: {
                userId: this.userId,

            }
        }, this, this.spaceId!)
        RoomManager.getInstance().removeUser(this, this.spaceId!);
    }
    send(payload: OutgoingMessage) {
        this.ws.send(JSON.stringify(payload))
    }
}
*/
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
        this.id = getRandomString(10);
        this.x = 0;
        this.y = 0;
        this.ws = ws;
        this.initHandlers();
    }
    initHandlers() {
        this.ws.on("message", (data) => __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            console.log(data);
            const parsedData = JSON.parse(data.toString());
            console.log(parsedData);
            console.log("parsedData");
            switch (parsedData.type) {
                case "join":
                    console.log("jouin receiverdfd");
                    const spaceId = parsedData.payload.spaceId;
                    const token = parsedData.payload.token;
                    const userId = jsonwebtoken_1.default.verify(token, PASSWORD).userId;
                    if (!userId) {
                        this.ws.close();
                        return;
                    }
                    console.log("jouin receiverdfd 2");
                    this.userId = userId;
                    const space = yield db_1.default.space.findFirst({
                        where: {
                            id: spaceId
                        }
                    });
                    console.log("jouin receiverdfd 3");
                    if (!space) {
                        this.ws.close();
                        return;
                    }
                    console.log("jouin receiverdfd 4");
                    this.spaceId = spaceId;
                    RoomManager_1.RoomManager.getInstance().addUser(spaceId, this);
                    this.x = Math.floor(Math.random() * (space === null || space === void 0 ? void 0 : space.width));
                    this.y = Math.floor(Math.random() * (space === null || space === void 0 ? void 0 : space.height));
                    this.send({
                        type: "space-joined",
                        payload: {
                            spawn: {
                                x: this.x,
                                y: this.y
                            },
                            users: (_c = (_b = (_a = RoomManager_1.RoomManager.getInstance().rooms.get(spaceId)) === null || _a === void 0 ? void 0 : _a.filter(x => x.id !== this.id)) === null || _b === void 0 ? void 0 : _b.map((u) => ({ id: u.id }))) !== null && _c !== void 0 ? _c : []
                        }
                    });
                    console.log("jouin receiverdf5");
                    RoomManager_1.RoomManager.getInstance().broadcast({
                        type: "user-joined",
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
                            type: "movement",
                            payload: {
                                x: this.x,
                                y: this.y,
                                userId: this.userId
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
                userId: this.userId
            }
        }, this, this.spaceId);
        RoomManager_1.RoomManager.getInstance().removeUser(this, this.spaceId);
    }
    send(payload) {
        this.ws.send(JSON.stringify(payload));
    }
}
exports.User = User;
