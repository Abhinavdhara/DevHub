// src/modules/connections/connection.controller.js
import ConnectionRequest from "./connection.model.js";
import User from "../users/user.model.js";

// 🟢 List accepted connections
export const listConnections = async (req, res) => {
  const me = req.user.sub;
  const user = await User.findById(me).populate(
    "connections",
    "username name avatarUrl email"
  );
  res.json({ items: user.connections });
};

// 🟡 List requests (sent / received)
export const listRequests = async (req, res) => {
  const me = req.user.sub;
  const type = req.query.type || "received";

  const filter =
    type === "sent"
      ? { from: me, status: "pending" }
      : { to: me, status: "pending" };

  const requests = await ConnectionRequest.find(filter)
    .populate("from", "username name email avatarUrl")
    .populate("to", "username name email avatarUrl")
    .sort({ createdAt: -1 });

  res.json({ items: requests });
};

// ➕ Send new request
export const sendRequest = async (req, res) => {
  const me = req.user.sub;
  const { toUserId } = req.body;

  if (me.toString() === toUserId)
    return res
      .status(400)
      .json({ message: "Cannot connect to yourself" });

  const existing = await ConnectionRequest.findOne({
    from: me,
    to: toUserId,
    status: "pending",
  });
  if (existing)
    return res.status(409).json({ message: "Request already pending" });

  const doc = await ConnectionRequest.create({ from: me, to: toUserId });
  res.status(201).json(doc);
};

// ✅ Accept request
export const acceptRequest = async (req, res) => {
  const me = req.user.sub;
  const { id } = req.params;

  const request = await ConnectionRequest.findOne({
    _id: id,
    to: me,
    status: "pending",
  });
  if (!request)
    return res.status(404).json({ message: "Request not found" });

  request.status = "accepted";
  await request.save();

  await User.findByIdAndUpdate(me, { $addToSet: { connections: request.from } });
  await User.findByIdAndUpdate(request.from, {
    $addToSet: { connections: me },
  });

  res.json({ message: "Connection accepted" });
};

// ❌ Reject request
export const rejectRequest = async (req, res) => {
  const me = req.user.sub;
  const { id } = req.params;

  const request = await ConnectionRequest.findOne({
    _id: id,
    to: me,
    status: "pending",
  });
  if (!request)
    return res.status(404).json({ message: "Request not found" });

  request.status = "rejected";
  await request.save();

  res.json({ message: "Request rejected" });
};

// 🟠 Remove connection
export const removeConnection = async (req, res) => {
  const me = req.user.sub;
  const { userId } = req.params;

  await User.findByIdAndUpdate(me, { $pull: { connections: userId } });
  await User.findByIdAndUpdate(userId, { $pull: { connections: me } });

  res.json({ message: "Connection removed" });
};
