import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import Conversation from "./conversation.model.js";
import Message from "./message.model.js";
import mongoose from "mongoose";
const OID = (v)=> new mongoose.Types.ObjectId(String(v));

const r = Router();
r.use(requireAuth);

// GET /api/chats/dm/:peerId  -> find or create DM
r.get("/dm/:peerId", async (req, res) => { try {
  const me = req.user.sub;
  const peerId = req.params.peerId;
  if (!mongoose.isValidObjectId(peerId)) return res.status(400).json({ error: { code: "BAD_ID" } });
  if (String(me) === String(peerId)) return res.status(400).json({ error: { code: "SELF_DM" } });

  let room = await Conversation.findOne({ kind: "dm", members: { $all: [OID(me), OID(peerId)], $size: 2 } });
  if (!room) {
    room = await Conversation.create({ kind: "dm", members: [OID(me), OID(peerId)] });
  }
  return res.json({ room: { id: String(room._id), kind: room.kind, members: room.members.map(String) } });
} catch (e) { console.error("[/dm/:peerId]", e); return res.status(500).json({ error: { code: "SERVER", message: e.message } }); } });

// GET /api/chats/:roomId/messages?before=<iso>&limit=50  -> history
r.get("/:roomId/messages", async (req, res) => { try {
  const me = req.user.sub;
  const { roomId } = req.params;
  const before = req.query.before ? new Date(req.query.before) : new Date();
  const limit = Math.min(parseInt(req.query.limit || 30, 10), 100);

  const room = await Conversation.findById(roomId);
  if (!room) return res.status(404).json({ error: { code: "NO_ROOM" } });
  const isMember = room.members.map(String).includes(String(me));
  if (!isMember) return res.status(403).json({ error: { code: "FORBIDDEN" } });

  const items = await Message.find({ roomId: OID(roomId), createdAt: { $lt: before } })
    .sort({ createdAt: -1 })
    .limit(limit);

  res.json({ items: items.reverse().map(m => ({
    id: String(m._id), roomId: String(m.roomId), from: String(m.from), text: m.text, ts: m.createdAt,
  })) });
} catch (e) { console.error("[/:roomId/messages]", e); return res.status(500).json({ error: { code: "SERVER", message: e.message } }); } });

export default r;
