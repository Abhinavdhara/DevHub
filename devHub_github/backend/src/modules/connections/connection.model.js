// src/modules/connections/connection.model.js
import mongoose from "mongoose";

const ConnectionRequestSchema = new mongoose.Schema(
  {
    from: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    to: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" }
  },
  { timestamps: true }
);

ConnectionRequestSchema.index({ from: 1, to: 1 }, { unique: true });

export default mongoose.model("ConnectionRequest", ConnectionRequestSchema);
