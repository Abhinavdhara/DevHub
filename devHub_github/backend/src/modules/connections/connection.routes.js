// src/modules/connections/connection.routes.js
import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import {
  listConnections,
  listRequests,
  sendRequest,
  acceptRequest,
  rejectRequest,
  removeConnection,
} from "./connection.controller.js";
import ConnectionRequest from "./connection.model.js";

const r = Router();

// ✅ Require authentication for all routes
r.use(requireAuth);

/* ------------------------------------------
   🔹 CONNECTION MANAGEMENT
------------------------------------------ */

// 🟢 Get all accepted connections
// → GET /api/connections
r.get("/", listConnections);

// 🟡 Get all pending requests (sent or received)
// → GET /api/connections/requests?type=received|sent
r.get("/requests", listRequests);

// ➕ Send new connection request
// → POST /api/connections/requests
// body: { "toUserId": "<target_user_id>" }
r.post("/requests", sendRequest);

// ✅ Accept connection request
// → PATCH /api/connections/requests/:id/accept
r.patch("/requests/:id/accept", acceptRequest);

// ❌ Reject connection request
// → PATCH /api/connections/requests/:id/reject
r.patch("/requests/:id/reject", rejectRequest);

// 🔴 Remove an existing connection
// → DELETE /api/connections/:userId
r.delete("/:userId", removeConnection);

/* ------------------------------------------
   🔹 CONNECTION STATUS CHECK
------------------------------------------ */

// 🔍 Check current connection status between logged user and target
// → GET /api/connections/status/:id
r.get("/status/:id", async (req, res) => {
  const userId = req.user.sub;
  const targetId = req.params.id;

  const existing = await ConnectionRequest.findOne({
    $or: [
      { from: userId, to: targetId },
      { from: targetId, to: userId },
    ],
  });

  res.json({
    status: existing ? existing.status : "none",
    isConnected: existing?.status === "accepted",
  });
});

export default r;
