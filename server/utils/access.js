import { get } from "../database.js";
import { ApiError } from "./api-error.js";

export function requireSchoolContext(auth) {
  if (!auth.schoolId) {
    throw new ApiError(400, "Context sekolah belum dipilih.");
  }
  return auth.schoolId;
}

export function assertSchoolAccess(auth, schoolId) {
  if (auth.role === "super_admin") {
    return;
  }
  if (!schoolId || auth.schoolId !== schoolId) {
    throw new ApiError(403, "Anda tidak memiliki akses ke sekolah ini.");
  }
}

export function ensureClassAccessible(auth, classId) {
  const classRow = get(
    `SELECT id, school_id AS schoolId, name, level, academic_year AS academicYear, is_active AS isActive
     FROM classes WHERE id = ?`,
    classId,
  );

  if (!classRow) {
    throw new ApiError(404, "Kelas tidak ditemukan.");
  }

  assertSchoolAccess(auth, classRow.schoolId);

  if (auth.role === "guru") {
    const assignment = get(
      "SELECT id FROM teacher_classes WHERE school_id = ? AND teacher_user_id = ? AND class_id = ?",
      classRow.schoolId,
      auth.userId,
      classId,
    );
    if (!assignment) {
      throw new ApiError(403, "Guru hanya boleh mengakses kelas yang ditugaskan.");
    }
  }

  if (auth.role === "wali_murid") {
    throw new ApiError(403, "Wali murid tidak dapat mengakses data kelas secara langsung.");
  }

  return classRow;
}

export function ensureStudentAccessible(auth, studentId) {
  const student = get(
    `SELECT st.id, st.school_id AS schoolId, st.class_id AS classId, st.name, st.nis, st.gender,
            st.photo_url AS photoUrl, st.is_active AS isActive, c.name AS className
     FROM students st
     JOIN classes c ON c.id = st.class_id
     WHERE st.id = ?`,
    studentId,
  );

  if (!student) {
    throw new ApiError(404, "Siswa tidak ditemukan.");
  }

  assertSchoolAccess(auth, student.schoolId);

  if (auth.role === "guru") {
    const assignment = get(
      "SELECT id FROM teacher_classes WHERE school_id = ? AND teacher_user_id = ? AND class_id = ?",
      student.schoolId,
      auth.userId,
      student.classId,
    );
    if (!assignment) {
      throw new ApiError(403, "Guru hanya boleh mengakses siswa dari kelas yang ditugaskan.");
    }
  }

  if (auth.role === "wali_murid") {
    const relation = get(
      "SELECT id FROM parent_students WHERE school_id = ? AND parent_user_id = ? AND student_id = ?",
      student.schoolId,
      auth.userId,
      student.id,
    );
    if (!relation) {
      throw new ApiError(403, "Wali murid hanya boleh melihat anak yang terhubung dengannya.");
    }
  }

  return student;
}