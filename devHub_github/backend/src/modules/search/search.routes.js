import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { globalSearch } from "./search.controller.js";

const r = Router();
r.use(requireAuth);
r.get("/", globalSearch);

export default r;
