import bcrypt from "bcrypt";
import User from "../users/user.model.js";
import { signAccessToken, signRefreshToken, verifyRefresh } from "../../libs/jwt.js";

const REFRESH_COOKIE = "devhub_refresh";

function setRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth/refresh",
    maxAge: 1000 * 60 * 60 * 24 * 7 // 7d
  });
}

export async function signup(req, res) {
  try {
    const { username, email, name, password } = req.body;

    if (!username || !email || !name || !password) {
      return res.status(400).json({ error: { code: "VALIDATION_FAILED", message: "All fields are required" } });
    }

    const exists = await User.findOne({ $or: [{ email }, { username }] });
    if (exists) {
      return res.status(409).json({ error: { code: "ALREADY_EXISTS", message: "Email or username already in use" } });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ username, email, name, passwordHash });

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    setRefreshCookie(res, refreshToken);

    return res.status(201).json({
      user: { id: user._id, username: user.username, email: user.email, name: user.name, roles: user.roles },
      accessToken
    });
  } catch (e) {
    return res.status(500).json({ error: { code: "INTERNAL_ERROR", message: e.message } });
  }
}

export async function login(req, res) {
  try {
    const { identifier, password } = req.body; // email or username
    if (!identifier || !password) {
      return res.status(400).json({ error: { code: "VALIDATION_FAILED", message: "identifier and password required" } });
    }

    const user = await User.findOne({
      $or: [{ email: identifier.toLowerCase() }, { username: identifier }]
    }).select("+passwordHash");

    if (!user) {
      return res.status(401).json({ error: { code: "INVALID_CREDENTIALS", message: "Invalid credentials" } });
    }

    const ok = await bcrypt.compare(password, user.passwordHash || "");
    if (!ok) {
      return res.status(401).json({ error: { code: "INVALID_CREDENTIALS", message: "Invalid credentials" } });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    setRefreshCookie(res, refreshToken);

    return res.json({
      user: { id: user._id, username: user.username, email: user.email, name: user.name, roles: user.roles },
      accessToken
    });
  } catch (e) {
    return res.status(500).json({ error: { code: "INTERNAL_ERROR", message: e.message } });
  }
}

export async function refresh(req, res) {
  try {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (!token) return res.status(401).json({ error: { code: "NO_REFRESH", message: "Missing refresh token" } });

    const payload = verifyRefresh(token); // throws if invalid/expired
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ error: { code: "INVALID_REFRESH", message: "User no longer exists" } });

    // Rotate
    const accessToken = signAccessToken(user);
    const newRefresh = signRefreshToken(user);
    setRefreshCookie(res, newRefresh);

    return res.json({ accessToken });
  } catch {
    return res.status(401).json({ error: { code: "INVALID_REFRESH", message: "Invalid or expired refresh token" } });
  }
}

export async function logout(_req, res) {
  res.clearCookie(REFRESH_COOKIE, { path: "/api/auth/refresh" });
  return res.json({ ok: true });
}

export async function me(req, res) {
  const user = await User.findById(req.user.sub);
  if (!user) return res.status(404).json({ error: { code: "NOT_FOUND", message: "User not found" } });
  return res.json({ user: { id: user._id, username: user.username, email: user.email, name: user.name, roles: user.roles } });
}
