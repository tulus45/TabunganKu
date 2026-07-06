import { all, get, run, transaction } from "../database.js";
import { ApiError } from "../utils/api-error.js";
import { createId } from "../utils/id.js";
import { ensureClassAccessible, ensureStudentAccessible } from "../utils/access.js";
import { nowIso } from "../utils/time.js";
import { writeAuditLog } from "../utils/audit.js";
import { createSchoolAccess, findOrCreateUser } from "./account.service.js";
import { generateDefaultPassword } from "../utils/password.js";

const MAX_STUDENT_PHOTO_URL_LENGTH = 1_500_000;

function normalizeStudentPhotoUrl(value, fallback = null) {
  if (value === undefined) {
    return fallback;
  }

  if (value === null) {
    return null;
  }

  const trimmed = String(value).trim();
  if (!trimmed) {
    return null;
  }

  if (!trimmed.startsWith("data:image/")) {
    throw new ApiError(400, "Foto siswa harus berupa gambar yang valid.");
  }

  if (trimmed.length > MAX_STUDENT_PHOTO_URL_LENGTH) {
    throw new ApiError(400, "Ukuran foto siswa terlalu besar. Coba gunakan gambar yang lebih ringan.");
  }

  return trimmed;
}

function mapStudent(row) {
  return {
    id: row.id,
    schoolId: row.schoolId,
    classId: row.classId,
    className: row.className,
    name: row.name,
    nis: row.nis,
    gender: row.gender,
    photoUrl: row.photoUrl ?? "",
    isActive: Boolean(row.isActive),
    balance: Number(row.balance ?? 0),
    parentNames: row.parentNames ? String(row.parentNames).split(", ").filter(Boolean) : [],
    parentPhones: row.parentPhones ? String(row.parentPhones).split(", ").filter(Boolean) : [],
  };
}

function getStudentRow(studentId) {
  return get(
    `SELECT st.id, st.school_id AS schoolId, st.class_id AS classId, st.name, st.nis, st.gender,
            st.photo_url AS photoUrl, st.is_active AS isActive, c.name AS className,
            COALESCE((SELECT SUM(CASE t.type WHEN 'deposit' THEN t.amount WHEN 'withdraw' THEN -t.amount WHEN 'correction' THEN t.amount END)
                      FROM transactions t WHERE t.student_id = st.id), 0) AS balance,
            (SELECT GROUP_CONCAT(u.name, ', ')
             FROM parent_students ps
             JOIN users u ON u.id = ps.parent_user_id
             WHERE ps.student_id = st.id) AS parentNames,
            (SELECT GROUP_CONCAT(u.phone, ', ')
             FROM parent_students ps
             JOIN users u ON u.id = ps.parent_user_id
             WHERE ps.student_id = st.id) AS parentPhones
     FROM students st
     JOIN classes c ON c.id = st.class_id
     WHERE st.id = ?`,
    studentId,
  );
}

export function listStudents(auth) {
  const roleFilter =
    auth.role === "guru"
      ? `AND EXISTS (
          SELECT 1 FROM teacher_classes tc
          WHERE tc.class_id = st.class_id AND tc.teacher_user_id = ? AND tc.school_id = st.school_id
        )`
      : auth.role === "wali_murid"
        ? `AND EXISTS (
            SELECT 1 FROM parent_students ps
            WHERE ps.student_id = st.id AND ps.parent_user_id = ? AND ps.school_id = st.school_id
          )`
        : "";

  const params = auth.role === "guru" || auth.role === "wali_murid"
    ? [auth.schoolId, auth.userId]
    : [auth.schoolId];

  return all(
    `SELECT st.id, st.school_id AS schoolId, st.class_id AS classId, st.name, st.nis, st.gender,
            st.photo_url AS photoUrl, st.is_active AS isActive, c.name AS className,
            COALESCE((SELECT SUM(CASE t.type WHEN 'deposit' THEN t.amount WHEN 'withdraw' THEN -t.amount WHEN 'correction' THEN t.amount END)
                      FROM transactions t WHERE t.student_id = st.id), 0) AS balance,
            (SELECT GROUP_CONCAT(u.name, ', ')
             FROM parent_students ps
             JOIN users u ON u.id = ps.parent_user_id
             WHERE ps.student_id = st.id) AS parentNames,
            (SELECT GROUP_CONCAT(u.phone, ', ')
             FROM parent_students ps
             JOIN users u ON u.id = ps.parent_user_id
             WHERE ps.student_id = st.id) AS parentPhones
     FROM students st
     JOIN classes c ON c.id = st.class_id
     WHERE st.school_id = ? ${roleFilter}
     ORDER BY c.level, c.name, st.name`,
    ...params,
  ).map(mapStudent);
}

export function getStudentById(auth, studentId) {
  ensureStudentAccessible(auth, studentId);
  return mapStudent(getStudentRow(studentId));
}

export function createStudent(auth, payload) {
  if (!["admin_sekolah", "guru", "super_admin"].includes(auth.role)) {
    throw new ApiError(403, "Anda tidak memiliki izin untuk menambahkan siswa.");
  }

  const classRow = ensureClassAccessible(auth, payload.classId);
  const schoolId = classRow.schoolId;
  const name = String(payload.name ?? "").trim();
  const nis = String(payload.nis ?? "").trim();
  const gender = String(payload.gender ?? "").trim();
  const photoUrl = normalizeStudentPhotoUrl(payload.photoUrl);

  if (!name || !nis || !["L", "P"].includes(gender)) {
    throw new ApiError(400, "Nama, NIS, dan jenis kelamin siswa wajib diisi.");
  }

  const duplicate = get("SELECT id FROM students WHERE school_id = ? AND nis = ?", schoolId, nis);
  if (duplicate) {
    throw new ApiError(409, "NIS sudah terdaftar pada sekolah ini.");
  }

  const studentId = createId("stu");
  const now = nowIso();
  let generatedParentPassword = null;

  transaction(() => {
    run(
      `INSERT INTO students (id, school_id, class_id, name, nis, gender, photo_url, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      studentId,
      schoolId,
      classRow.id,
      name,
      nis,
      gender,
      photoUrl,
      payload.isActive === false ? 0 : 1,
      now,
      now,
    );

    if (payload.parentName && payload.parentPhone) {
      const parentPasswordCandidate = payload.parentPassword || generateDefaultPassword();
      const parentAccount = findOrCreateUser({
        name: payload.parentName,
        phone: payload.parentPhone,
        password: parentPasswordCandidate,
      });
      generatedParentPassword = parentAccount.created ? parentPasswordCandidate : null;

      const parentAccess = get(
        "SELECT id FROM school_users WHERE school_id = ? AND user_id = ? AND role = 'wali_murid'",
        schoolId,
        parentAccount.user.id,
      );
      if (!parentAccess) {
        createSchoolAccess({
          schoolId,
          userId: parentAccount.user.id,
          role: "wali_murid",
          mustChangePassword: true,
        });
      }

      run(
        `INSERT OR IGNORE INTO parent_students (id, school_id, parent_user_id, student_id, relationship, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        createId("ps"),
        schoolId,
        parentAccount.user.id,
        studentId,
        String(payload.relationship ?? "wali").trim() || "wali",
        now,
        now,
      );
    }

    writeAuditLog({
      schoolId,
      userId: auth.userId,
      action: "create_student",
      entityType: "student",
      entityId: studentId,
      newValue: { name, nis, classId: classRow.id, photoUrl: photoUrl ?? "" },
    });
  });

  return {
    student: getStudentById(auth, studentId),
    generatedParentPassword,
  };
}

export function updateStudent(auth, studentId, payload) {
  const existing = getStudentById(auth, studentId);

  if (auth.role === "wali_murid") {
    const payloadKeys = Object.keys(payload ?? {}).filter((key) => payload[key] !== undefined);
    if (payloadKeys.length === 0 || payloadKeys.some((key) => key !== "photoUrl")) {
      throw new ApiError(403, "Wali murid hanya dapat mengubah foto anak.");
    }

    const nextPhotoUrl = normalizeStudentPhotoUrl(payload.photoUrl, existing.photoUrl || null);
    run(
      `UPDATE students
       SET photo_url = ?, updated_at = ?
       WHERE id = ?`,
      nextPhotoUrl,
      nowIso(),
      studentId,
    );

    writeAuditLog({
      schoolId: existing.schoolId,
      userId: auth.userId,
      action: "update_student_photo",
      entityType: "student",
      entityId: studentId,
      oldValue: { photoUrl: existing.photoUrl ?? "" },
      newValue: { photoUrl: nextPhotoUrl ?? "" },
    });

    return getStudentById(auth, studentId);
  }

  if (!["admin_sekolah", "guru", "super_admin"].includes(auth.role)) {
    throw new ApiError(403, "Anda tidak memiliki izin untuk mengubah siswa.");
  }

  const existingRow = ensureStudentAccessible(auth, studentId);
  const nextClass = payload.classId ? ensureClassAccessible(auth, payload.classId) : existingRow;
  const nextName = String(payload.name ?? existing.name).trim();
  const nextNis = String(payload.nis ?? existing.nis).trim();
  const nextGender = String(payload.gender ?? existing.gender).trim();
  const nextPhotoUrl = normalizeStudentPhotoUrl(payload.photoUrl, existing.photoUrl || null);

  if (!nextName || !nextNis || !["L", "P"].includes(nextGender)) {
    throw new ApiError(400, "Nama, NIS, dan jenis kelamin siswa wajib diisi.");
  }

  const duplicate = get(
    "SELECT id FROM students WHERE school_id = ? AND nis = ? AND id != ?",
    existing.schoolId,
    nextNis,
    studentId,
  );
  if (duplicate) {
    throw new ApiError(409, "NIS sudah digunakan siswa lain pada sekolah ini.");
  }

  run(
    `UPDATE students
     SET class_id = ?, name = ?, nis = ?, gender = ?, photo_url = ?, is_active = ?, updated_at = ?
     WHERE id = ?`,
    nextClass.id,
    nextName,
    nextNis,
    nextGender,
    nextPhotoUrl,
    typeof payload.isActive === "boolean" ? (payload.isActive ? 1 : 0) : existingRow.isActive,
    nowIso(),
    studentId,
  );

  writeAuditLog({
    schoolId: existing.schoolId,
    userId: auth.userId,
    action: "update_student",
    entityType: "student",
    entityId: studentId,
    oldValue: existing,
    newValue: { name: nextName, nis: nextNis, gender: nextGender, classId: nextClass.id, photoUrl: nextPhotoUrl ?? "" },
  });

  return getStudentById(auth, studentId);
}

export function listParentStudents(auth) {
  return all(
    `SELECT ps.id, ps.parent_user_id AS parentUserId, u.name AS parentName, u.phone AS parentPhone,
            ps.student_id AS studentId, st.name AS studentName, ps.relationship
     FROM parent_students ps
     JOIN users u ON u.id = ps.parent_user_id
     JOIN students st ON st.id = ps.student_id
     WHERE ps.school_id = ?
     ORDER BY u.name, st.name`,
    auth.schoolId,
  );
}

export function createParentStudent(auth, payload) {
  if (!["admin_sekolah", "guru", "super_admin"].includes(auth.role)) {
    throw new ApiError(403, "Anda tidak memiliki izin untuk menghubungkan wali dengan siswa.");
  }

  const student = ensureStudentAccessible(auth, payload.studentId);
  const parentAccess = get(
    "SELECT id FROM school_users WHERE school_id = ? AND user_id = ? AND role = 'wali_murid'",
    student.schoolId,
    payload.parentUserId,
  );
  if (!parentAccess) {
    throw new ApiError(404, "Akun wali murid tidak ditemukan pada sekolah ini.");
  }

  const relationId = createId("ps");
  const now = nowIso();
  run(
    `INSERT OR IGNORE INTO parent_students (id, school_id, parent_user_id, student_id, relationship, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    relationId,
    student.schoolId,
    payload.parentUserId,
    payload.studentId,
    String(payload.relationship ?? "wali").trim() || "wali",
    now,
    now,
  );

  writeAuditLog({
    schoolId: student.schoolId,
    userId: auth.userId,
    action: "create_parent_student",
    entityType: "parent_student",
    entityId: relationId,
    newValue: { parentUserId: payload.parentUserId, studentId: payload.studentId },
  });

  return listParentStudents(auth).find((row) => row.id === relationId) ?? { id: relationId };
}