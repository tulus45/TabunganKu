import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function signLoginToken(payload) {
  return jwt.sign({ ...payload, tokenType: "login" }, env.jwtSecret, { expiresIn: "15m" });
}

export function signSessionToken(payload) {
  return jwt.sign({ ...payload, tokenType: "session" }, env.jwtSecret, { expiresIn: "30d" });
}

export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

