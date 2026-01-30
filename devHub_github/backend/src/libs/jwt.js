// src/libs/jwt.js
import dotenv from "dotenv";
dotenv.config(); // ✅ ensure environment variables are loaded before anything else

import jwt from "jsonwebtoken";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES || "15m";
const REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES || "7d";

// Optional: helpful logs (will show only if something is missing)
if (!ACCESS_SECRET) {
  console.error("❌ JWT_ACCESS_SECRET missing or empty");
}
if (!REFRESH_SECRET) {
  console.error("❌ JWT_REFRESH_SECRET missing or empty");
}

/**
 * Sign an access token (short-lived)
 */
export function signAccessToken(user) {
  if (!ACCESS_SECRET) throw new Error("JWT_ACCESS_SECRET not defined");
  return jwt.sign(
    {
      sub: String(user._id),
      email: user.email,
      roles: user.roles || ["user"],
    },
    ACCESS_SECRET,
    { expiresIn: ACCESS_EXPIRES }
  );
}

/**
 * Sign a refresh token (long-lived)
 */
export function signRefreshToken(user) {
  if (!REFRESH_SECRET) throw new Error("JWT_REFRESH_SECRET not defined");
  return jwt.sign(
    { sub: String(user._id), typ: "refresh" },
    REFRESH_SECRET,
    { expiresIn: REFRESH_EXPIRES }
  );
}

/**
 * Verify access token
 */
export function verifyAccess(token) {
  if (!ACCESS_SECRET) throw new Error("JWT_ACCESS_SECRET not defined");
  return jwt.verify(token, ACCESS_SECRET);
}

/**
 * Verify refresh token
 */
export function verifyRefresh(token) {
  if (!REFRESH_SECRET) throw new Error("JWT_REFRESH_SECRET not defined");
  return jwt.verify(token, REFRESH_SECRET);
}
