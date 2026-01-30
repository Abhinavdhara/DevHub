import mongoose from "mongoose";

const ConversationSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ["dm", "group"], default: "dm" },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    title: { type: String },
    lastMessageAt: { type: Date, default: null, index: true },
  },
  { timestamps: true }
);
ConversationSchema.index({ members: 1 });
ConversationSchema.index({ lastMessageAt: -1 });
export default mongoose.model("Conversation", ConversationSchema);
