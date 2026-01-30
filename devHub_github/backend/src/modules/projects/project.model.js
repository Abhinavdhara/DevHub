// src/modules/projects/project.model.js
import mongoose from "mongoose";

const ProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    techStack: { type: [String], default: [] },
    contributors: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    repoLink: { type: String },
    stars: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model("Project", ProjectSchema);
