// src/modules/users/user.model.js
import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, index: true, trim: true },
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    avatarUrl: { type: String },
    bio: { type: String, maxlength: 280 },
    skills: { type: [String], default: [] },
    links: { github: String, linkedin: String, website: String },
    roles: { type: [String], default: ["user"] },
    passwordHash: { type: String, select: false },
    connections: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
  },
  { timestamps: true }
);

export default mongoose.model("User", UserSchema);
