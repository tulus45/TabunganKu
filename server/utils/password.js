import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";

export function normalizePhone(phone) {
  return String(phone ?? "").replace(/\D/g, "");
}

export function generateDefaultPassword(prefix = "TK") {
  return `${prefix}-${randomInt(100000, 1000000)}`;
}

export function hashPassword(password) {
  return bcrypt.hashSync(password, 10);
}

export function comparePassword(password, passwordHash) {
  return bcrypt.compareSync(password, passwordHash);
}

