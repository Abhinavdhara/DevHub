// src/modules/users/user.routes.js
import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth } from "../../middlewares/auth.js";
import User from "./user.model.js";
import * as ctrl from "./user.controller.js";

const r = Router();

// All routes require auth
r.use(requireAuth);

// GET /api/users/me  -> current user (sans password)
r.get("/me", async (req, res, next) => {
  try {
    const meId = req.user?.sub;
    const user = await User.findById(meId).select("-passwordHash");
    if (!user) return res.status(404).json({ error: { code: "NOT_FOUND", message: "User not found" } });
    res.json({ user: { ...user.toObject(), id: String(user._id) } });
  } catch (e) {
    next(e);
  }
});

/**
 * GET /api/users
 * Query params:
 *   - search: string (optional, case-insensitive; username|name|email)
 *   - limit: number (optional, default 200, max 500)
 *
 * If search is empty, returns ALL users (excluding current user), sorted by name.
 */
r.get("/", async (req, res, next) => {
  try {
    const q = (req.query.search || "").trim();
    const limit = Math.min(parseInt(req.query.limit ?? "200", 10) || 200, 500);

    const me = req.user?.sub ? new mongoose.Types.ObjectId(String(req.user.sub)) : null;

    const baseFilter = me ? { _id: { $ne: me } } : {};
    const filter = q
      ? {
          $and: [
            baseFilter,
            {
              $or: [
                { username: { $regex: q, $options: "i" } },
                { name: { $regex: q, $options: "i" } },
                { email: { $regex: q, $options: "i" } },
              ],
            },
          ],
        }
      : baseFilter;

    const users = await User.find(filter)
      .select("username name email avatarUrl")
      .sort({ name: 1, username: 1 })
      .limit(limit);

    res.json({
      items: users.map((u) => ({
        id: String(u._id),
        name: u.name,
        username: u.username,
        email: u.email,
        avatarUrl: u.avatarUrl || "",
      })),
    });
  } catch (e) {
    next(e);
  }
});

// Order matters: put more specific routes BEFORE the generic :id

// GET /api/users/:id/projects  -> developer projects
r.get("/:id/projects", ctrl.getUserProjects);

// GET /api/users/:id          -> developer profile (single :id handler)
r.get("/:id", ctrl.getUserProfile);

export default r;
