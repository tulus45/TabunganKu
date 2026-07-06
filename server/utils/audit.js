import { run } from "../database.js";
import { createId } from "./id.js";
import { nowIso } from "./time.js";

export function writeAuditLog({
  schoolId = null,
  userId = null,
  action,
  entityType,
  entityId,
  oldValue = null,
  newValue = null,
}) {
  run(
    `INSERT INTO audit_logs (
      id, school_id, user_id, action, entity_type, entity_id, old_value, new_value, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    createId("audit"),
    schoolId,
    userId,
    action,
    entityType,
    entityId,
    oldValue == null ? null : JSON.stringify(oldValue),
    newValue == null ? null : JSON.stringify(newValue),
    nowIso(),
  );
}

