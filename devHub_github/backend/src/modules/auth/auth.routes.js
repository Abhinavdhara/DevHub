import { Router } from "express";
import { signup, login, refresh, logout, me } from "./auth.controller.js";
import { requireAuth } from "../../middlewares/auth.js";

const r = Router();

// Public
r.post("/signup", signup);
r.post("/login", login);

// Refresh via httpOnly cookie
r.post("/refresh", refresh);

// Authenticated
r.post("/logout", requireAuth, logout);
r.get("/me", requireAuth, me);

export default r;
