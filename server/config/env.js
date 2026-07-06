import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const serverRoot = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const envPath = path.join(serverRoot, ".env");

if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

export function resolveServerPath(targetPath) {
  return path.isAbsolute(targetPath) ? targetPath : path.resolve(serverRoot, targetPath);
}

export const env = {
  port: Number(process.env.PORT ?? 4719),
  jwtSecret: process.env.JWT_SECRET ?? "dev_secret_change_later",
  databaseUrl: process.env.DATABASE_URL ?? "./database/tabunganku.sqlite",
  nodeEnv: process.env.NODE_ENV ?? "development",
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  serverRoot,
};

