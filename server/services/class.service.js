import { all, get, run } from "../database.js";
import { ApiError } from "../utils/api-error.js";
import { ensureClassAccessible, requireSchoolContext } from "../utils/access.js";
import { createId } from "../utils/id.js";
import { nowIso } from "../utils/time.js";
import { writeAuditLog } from "../utils/audit.js";

function mapClass(row) {
  return {
    id: row.id,
    schoolId: row.schoolId,
    name: row.name,
    level: row.level,
    academicYear: row.academicYear,
    isActive: Boolean(row.isActive),
    studentCount: Number(row.studentCount ?? 0),
    totalBalance: Number(row.totalBalance ?? 0),
    teacherNames: row.teacherNames ? String(row.teacherNames).split(", ").filter(Boolean) : [],
  };
}

export function listClasses(auth) {
  const schoolId = requireSchoolContext(auth);
  const roleFilter =
    auth.role === "guru"
      ? `AND EXISTS (
          SELECT 1 FROM teacher_classes tc
          WHERE tc.class_id = c.id AND tc.teacher_user_id = ? AND tc.school_id = c.school_id
        )`
      : "";

  const rows = all(
    `SELECT c.id, c.school_id AS schoolId, c.name, c.level, c.academic_year AS academicYear, c.is_active AS isActive,
            (SELECT COUNT(*) FROM students st WHERE st.class_id = c.id AND st.is_active = 1) AS studentCount,
            (SELECT COALESCE(SUM(CASE t.type WHEN 'deposit' THEN t.amount WHEN 'withdraw' THEN -t.amount WHEN 'correction' THEN t.amount END), 0)
             FROM transactions t
             JOIN students st ON st.id = t.student_id
             WHERE st.class_id = c.id) AS totalBalance,
            (SELECT GROUP_CONCAT(u.name, ', ')
             FROM teacher_classes tc
             JOIN users u ON u.id = tc.teacher_user_id
             WHERE tc.class_id = c.id) AS teacherNames
     FROM classes c
     WHERE c.school_id = ? ${roleFilter}
     ORDER BY c.level, c.name`,
    ...(auth.role === "guru" ? [schoolId, auth.userId] : [schoolId]),
  );

  return rows.map(mapClass);
}

export function createClass(auth, payload) {
  if (!["admin_sekolah", "super_admin"].includes(auth.role)) {
    throw new ApiError(403, "Hanya admin sekolah yang dapat menambah kelas.");
  }

  const schoolId = requireSchoolContext(auth);
  const name = String(payload.name ?? "").trim();
  const level = String(payload.level ?? "").trim();
  const academicYear = String(payload.academicYear ?? "").trim();

  if (!name || !level || !academicYear) {
    throw new ApiError(400, "Nama kelas, tingkat, dan tahun ajaran wajib diisi.");
  }

  const duplicate = get(
    "SELECT id FROM classes WHERE school_id = ? AND name = ? AND academic_year = ?",
    schoolId,
    name,
    academicYear,
  );
  if (duplicate) {
    throw new ApiError(409, "Kelas dengan tahun ajaran yang sama sudah ada.");
  }

  const now = nowIso();
  const classId = createId("cls");

  run(
    `INSERT INTO classes (id, school_id, name, level, academic_year, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    classId,
    schoolId,
    name,
    level,
    academicYear,
    payload.isActive === false ? 0 : 1,
    now,
    now,
  );

  writeAuditLog({
    schoolId,
    userId: auth.userId,
    action: "create_class",
    entityType: "class",
    entityId: classId,
    newValue: { name, level, academicYear },
  });

  return mapClass(get(
    `SELECT id, school_id AS schoolId, name, level, academic_year AS academicYear, is_active AS isActive
     FROM classes WHERE id = ?`,
    classId,
  ));
}

export function updateClass(auth, classId, payload) {
  if (!["admin_sekolah", "super_admin"].includes(auth.role)) {
    throw new ApiError(403, "Hanya admin sekolah yang dapat mengubah kelas.");
  }

  const existing = ensureClassAccessible(auth, classId);
  const updatedAt = nowIso();
  const nextData = {
    name: String(payload.name ?? existing.name).trim(),
    level: String(payload.level ?? existing.level).trim(),
    academicYear: String(payload.academicYear ?? existing.academicYear).trim(),
    isActive: typeof payload.isActive === "boolean" ? payload.isActive : Boolean(existing.isActive),
  };

  if (!nextData.name || !nextData.level || !nextData.academicYear) {
    throw new ApiError(400, "Nama kelas, tingkat, dan tahun ajaran wajib diisi.");
  }

  const duplicate = get(
    `SELECT id FROM classes
     WHERE school_id = ? AND name = ? AND academic_year = ? AND id <> ?`,
    existing.schoolId,
    nextData.name,
    nextData.academicYear,
    classId,
  );
  if (duplicate) {
    throw new ApiError(409, "Kelas dengan tahun ajaran yang sama sudah ada.");
  }

  run(
    `UPDATE classes
     SET name = ?, level = ?, academic_year = ?, is_active = ?, updated_at = ?
     WHERE id = ?`,
    nextData.name,
    nextData.level,
    nextData.academicYear,
    nextData.isActive ? 1 : 0,
    updatedAt,
    classId,
  );

  writeAuditLog({
    schoolId: existing.schoolId,
    userId: auth.userId,
    action: "update_class",
    entityType: "class",
    entityId: classId,
    oldValue: existing,
    newValue: nextData,
  });

  return mapClass(get(
    `SELECT id, school_id AS schoolId, name, level, academic_year AS academicYear, is_active AS isActive
     FROM classes WHERE id = ?`,
    classId,
  ));
}

export function deleteClass(auth, classId) {
  if (!["admin_sekolah", "super_admin"].includes(auth.role)) {
    throw new ApiError(403, "Hanya admin sekolah yang dapat menghapus kelas.");
  }

  const existing = ensureClassAccessible(auth, classId);
  const linkedStudents = get(
    "SELECT COUNT(*) AS count FROM students WHERE class_id = ?",
    classId,
  );

  if (Number(linkedStudents?.count ?? 0) > 0) {
    throw new ApiError(409, "Kelas masih memiliki siswa. Pindahkan atau hapus siswa terlebih dahulu.");
  }

  const linkedTeachers = get(
    "SELECT COUNT(*) AS count FROM teacher_classes WHERE class_id = ?",
    classId,
  );

  run("DELETE FROM classes WHERE id = ?", classId);

  writeAuditLog({
    schoolId: existing.schoolId,
    userId: auth.userId,
    action: "delete_class",
    entityType: "class",
    entityId: classId,
    oldValue: {
      ...existing,
      teacherAssignmentCount: Number(linkedTeachers?.count ?? 0),
      studentCount: Number(linkedStudents?.count ?? 0),
    },
  });

  return { deleted: true };
}
