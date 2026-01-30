import { Server } from "socket.io";
import { verifyAccess as verifyAccessToken } from "../../libs/jwt.js";
import Conversation from "./conversation.model.js";
import Message from "./message.model.js";
import mongoose from "mongoose";

const OID = (v) => new mongoose.Types.ObjectId(String(v));

const online = new Map(); // userId -> Set(socketId)
const typing = new Map(); // roomId -> Set(userId)

export function attachChatSocket(httpServer) {
  const io = new Server(httpServer, { cors: { origin: true, credentials: true } });

  // Auth handshake
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) return next(new Error("NO_TOKEN"));
      const payload = verifyAccessToken(token);
      socket.user = { id: String(payload.sub), roles: payload.roles || [] };
      next();
    } catch (e) {
      next(new Error("BAD_TOKEN"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user.id;

    // mark online
    const set = online.get(userId) || new Set();
    set.add(socket.id);
    online.set(userId, set);

    socket.emit("ready", { userId });

    // Join a conversation room
    socket.on("room:join", async ({ roomId }) => {
      try {
        if (!roomId) return;
        const room = await Conversation.findById(OID(roomId));
        if (!room) return;
        const member = room.members.map(String).includes(userId);
        if (!member) return;
        socket.join(roomId);
      } catch (e) {
        console.error("[room:join]", e);
      }
    });

    socket.on("room:leave", ({ roomId }) => {
      try {
        if (!roomId) return;
        socket.leave(roomId);
      } catch (e) {
        console.error("[room:leave]", e);
      }
    });

    // Typing indicator
    socket.on("typing", ({ roomId, kind }) => {
      try {
        if (!roomId) return;
        const set = typing.get(roomId) || new Set();
        if (kind === "start") set.add(userId);
        else set.delete(userId);
        typing.set(roomId, set);
        socket.to(roomId).emit("typing", { roomId, userId, kind });
      } catch (e) {
        console.error("[typing]", e);
      }
    });

    // Send message
    socket.on("message:send", async ({ roomId, clientId, text }, cb) => {
      try {
        if (!roomId || !text || !text.trim()) {
          cb?.(new Error("BAD_MESSAGE"));
          return;
        }
        const msg = await Message.create({
          roomId: OID(roomId),
          from: OID(userId),
          text: text.trim(),
        });
        const serverMsg = {
          id: String(msg._id),
          roomId,
          from: userId,
          text: msg.text,
          ts: msg.createdAt,
        };
        cb?.(null, serverMsg);            // ack to sender
        io.to(roomId).emit("message:new", serverMsg); // broadcast to room
        await Conversation.updateOne({ _id: OID(roomId) }, { $set: { lastMessageAt: new Date() } });
      } catch (e) {
        console.error("[message:send]", e);
        cb?.(e);
      }
    });

    // Read receipts up to timestamp
    socket.on("message:read_upto", async ({ roomId, ts }) => {
      try {
        if (!roomId || !ts) return;
        await Message.updateMany(
          { roomId: OID(roomId), createdAt: { $lte: new Date(ts) } },
          { $addToSet: { readBy: OID(userId) } }
        );
        socket.to(roomId).emit("message:read_upsert", { roomId, readTs: ts });
      } catch (e) {
        console.error("[message:read_upto]", e);
      }
    });

    // Presence for DM header
    socket.on("presence:watch", async ({ roomId }) => {
      try {
        const room = await Conversation.findById(OID(roomId));
        if (!room) return;
        const someoneElseOnline = room.members.some(
          (m) => String(m) !== userId && (online.get(String(m))?.size || 0) > 0
        );
        socket.emit("presence:update", { roomId, status: someoneElseOnline ? "online" : "offline" });
      } catch (e) {
        console.error("[presence:watch]", e);
      }
    });

    socket.on("disconnect", () => {
      const s = online.get(userId);
      if (!s) return;
      s.delete(socket.id);
      if (s.size === 0) online.delete(userId);
    });
  });

  return io;
}
