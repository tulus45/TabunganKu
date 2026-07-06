import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { env, resolveServerPath } from "./config/env.js";

const databaseFile = resolveServerPath(env.databaseUrl);
fs.mkdirSync(path.dirname(databaseFile), { recursive: true });

export const db = new DatabaseSync(databaseFile);
db.exec("PRAGMA foreign_keys = ON;");

export function all(sql, ...params) {
  return db.prepare(sql).all(...params);
}

export function get(sql, ...params) {
  return db.prepare(sql).get(...params);
}

export function run(sql, ...params) {
  return db.prepare(sql).run(...params);
}

export function transaction(callback) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = callback();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // ignore rollback errors
    }
    throw error;
  }
}

