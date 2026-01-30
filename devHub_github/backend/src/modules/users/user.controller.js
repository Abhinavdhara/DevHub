// src/modules/users/user.controller.js
import User from "./user.model.js";
import ConnectionRequest from "../connections/connection.model.js";

// GET /api/users/:id
export async function getUserProfile(req, res, next) {
  try {
    const { id } = req.params;
    const loggedUserId = req.user?.sub;

    const user = await User.findById(id)
      .select("-passwordHash -__v")
      .lean();

    if (!user)
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "User not found" } });

    // Compute connection status between logged user and target profile
    let connectionStatus = "none";
    if (loggedUserId && loggedUserId !== id) {
      const existing = await ConnectionRequest.findOne({
        $or: [
          { from: loggedUserId, to: id },
          { from: id, to: loggedUserId },
        ],
      });

      if (existing) connectionStatus = existing.status;
    }

    const followersCount = user.followers?.length || 0;
    const followingCount = user.following?.length || 0;
    const projectsCount = user.projects?.length || 0;

    const profile = {
      ...user,
      followersCount,
      followingCount,
      projectsCount,
      connectionStatus,
      isConnected: connectionStatus === "accepted",
    };

    res.json(profile);
  } catch (err) {
    next(err);
  }
}

// GET /api/users/:id/projects
export async function getUserProjects(req, res, next) {
  try {
    const user = await User.findById(req.params.id)
      .populate("projects")
      .select("projects")
      .lean();
    res.json({ items: user?.projects || [] });
  } catch (err) {
    next(err);
  }
}
