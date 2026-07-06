import { all, get, run } from "../database.js";
import { ApiError } from "../utils/api-error.js";
import { requireSchoolContext } from "../utils/access.js";
import { createId } from "../utils/id.js";
import { nowIso } from "../utils/time.js";
import { writeAuditLog } from "../utils/audit.js";

function requireTeacherClassAdmin(auth, message) {
  if (!["admin_sekolah", "super_admin"].includes(auth.role)) {
    throw new ApiError(403, message);
  }
}

function normalizeAssignmentPayload(payload) {
  const teacherUserId = String(payload.teacherUserId ?? "").trim();
  const classId = String(payload.classId ?? "").trim();

  if (!teacherUserId || !classId) {
    throw new ApiError(400, "Guru dan kelas wajib dipilih.");
  }

  return { teacherUserId, classId };
}

function ensureTeacherAndClass(schoolId, payload) {
  const teacher = get(
    "SELECT id FROM school_users WHERE school_id = ? AND user_id = ? AND role = 'guru'",
    schoolId,
    payload.teacherUserId,
  );
  if (!teacher) {
    throw new ApiError(404, "Guru tidak ditemukan pada sekolah ini.");
  }

  const classRow = get("SELECT id FROM classes WHERE id = ? AND school_id = ?", payload.classId, schoolId);
  if (!classRow) {
    throw new ApiError(404, "Kelas tidak ditemukan pada sekolah ini.");
  }
}

export function listTeacherClasses(auth) {
  const schoolId = requireSchoolContext(auth);
  return all(
    `SELECT tc.id, tc.teacher_user_id AS teacherUserId, u.name AS teacherName,
            tc.class_id AS classId, c.name AS className
     FROM teacher_classes tc
     JOIN users u ON u.id = tc.teacher_user_id
     JOIN classes c ON c.id = tc.class_id
     WHERE tc.school_id = ?
     ORDER BY u.name, c.level, c.name`,
    schoolId,
  );
}

export function createTeacherClass(auth, payload) {
  requireTeacherClassAdmin(auth, "Hanya admin sekolah yang dapat mengatur penugasan guru.");

  const schoolId = requireSchoolContext(auth);
  const nextAssignment = normalizeAssignmentPayload(payload);
  ensureTeacherAndClass(schoolId, nextAssignment);

  const existing = get(
    "SELECT id FROM teacher_classes WHERE school_id = ? AND teacher_user_id = ? AND class_id = ?",
    schoolId,
    nextAssignment.teacherUserId,
    nextAssignment.classId,
  );
  if (existing) {
    throw new ApiError(409, "Guru sudah ditugaskan ke kelas tersebut.");
  }

  const assignmentId = createId("tc");
  const now = nowIso();
  run(
    `INSERT INTO teacher_classes (id, school_id, teacher_user_id, class_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    assignmentId,
    schoolId,
    nextAssignment.teacherUserId,
    nextAssignment.classId,
    now,
    now,
  );

  writeAuditLog({
    schoolId,
    userId: auth.userId,
    action: "assign_teacher_class",
    entityType: "teacher_class",
    entityId: assignmentId,
    newValue: nextAssignment,
  });

  return listTeacherClasses(auth).find((row) => row.id === assignmentId);
}

export function updateTeacherClass(auth, assignmentId, payload) {
  requireTeacherClassAdmin(auth, "Hanya admin sekolah yang dapat mengubah penugasan guru.");

  const schoolId = requireSchoolContext(auth);
  const existing = get(
    `SELECT id, teacher_user_id AS teacherUserId, class_id AS classId
     FROM teacher_classes WHERE id = ? AND school_id = ?`,
    assignmentId,
    schoolId,
  );
  if (!existing) {
    throw new ApiError(404, "Penugasan guru tidak ditemukan.");
  }

  const nextAssignment = normalizeAssignmentPayload(payload);
  ensureTeacherAndClass(schoolId, nextAssignment);

  const duplicate = get(
    `SELECT id FROM teacher_classes
     WHERE school_id = ? AND teacher_user_id = ? AND class_id = ? AND id <> ?`,
    schoolId,
    nextAssignment.teacherUserId,
    nextAssignment.classId,
    assignmentId,
  );
  if (duplicate) {
    throw new ApiError(409, "Guru sudah ditugaskan ke kelas tersebut.");
  }

  run(
    `UPDATE teacher_classes
     SET teacher_user_id = ?, class_id = ?, updated_at = ?
     WHERE id = ?`,
    nextAssignment.teacherUserId,
    nextAssignment.classId,
    nowIso(),
    assignmentId,
  );

  writeAuditLog({
    schoolId,
    userId: auth.userId,
    action: "update_teacher_class",
    entityType: "teacher_class",
    entityId: assignmentId,
    oldValue: existing,
    newValue: nextAssignment,
  });

  return listTeacherClasses(auth).find((row) => row.id === assignmentId);
}

export function deleteTeacherClass(auth, assignmentId) {
  requireTeacherClassAdmin(auth, "Hanya admin sekolah yang dapat menghapus penugasan guru.");

  const schoolId = requireSchoolContext(auth);
  const existing = get(
    `SELECT id, teacher_user_id AS teacherUserId, class_id AS classId
     FROM teacher_classes WHERE id = ? AND school_id = ?`,
    assignmentId,
    schoolId,
  );
  if (!existing) {
    throw new ApiError(404, "Penugasan guru tidak ditemukan.");
  }

  run("DELETE FROM teacher_classes WHERE id = ?", assignmentId);
  writeAuditLog({
    schoolId,
    userId: auth.userId,
    action: "delete_teacher_class",
    entityType: "teacher_class",
    entityId: assignmentId,
    oldValue: existing,
  });

  return { deleted: true };
}
