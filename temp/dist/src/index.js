"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ws_1 = require("ws");
const User_1 = require("./User");
const wss = new ws_1.WebSocketServer({ port: 3001 });
wss.on("connection", (ws) => {
    console.log('user connecting');
    let user;
    ws.on("error", console.error);
    ws.on("message", (data) => {
        user = new User_1.User(ws);
    });
    ws.on("close", () => {
        user === null || user === void 0 ? void 0 : user.destory();
    });
    ws.send("something");
});
console.log('WebSocket server started on port 3001');
