import { verifyAccess } from "../libs/jwt.js";

export function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Missing token" } });

    const payload = verifyAccess(token);
    req.user = { sub: payload.sub, roles: payload.roles || [] };
    next();
  } catch {
    return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Invalid or expired token" } });
  }
}
