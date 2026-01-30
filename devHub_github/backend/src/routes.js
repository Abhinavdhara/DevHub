import { Router } from "express";
import authRoutes from "./modules/auth/auth.routes.js";
import chatRoutes from "./modules/chats/chat.routes.js";
import connRoutes from "./modules/connections/connection.routes.js";
import userRoutes from "./modules/users/user.routes.js";
import connectionRoutes from "./modules/connections/connection.routes.js";
import searchRoutes from "./modules/search/search.routes.js";

const r = Router();

r.use("/auth", authRoutes);
r.use("/connections", connRoutes);
r.use("/users", userRoutes);
r.use("/connections", connectionRoutes);
r.use("/search", searchRoutes);
r.use("/chats", chatRoutes);

export default r;
