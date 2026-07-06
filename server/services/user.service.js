import { all, get, run, transaction } from "../database.js";
import { ApiError } from "../utils/api-error.js";
import { requireSchoolContext } from "../utils/access.js";
import { hashPassword, generateDefaultPassword } from "../utils/password.js";
import { nowIso } from "../utils/time.js";
import { writeAuditLog } from "../utils/audit.js";
import {
  createSchoolAccess,
  findOrCreateUser,
  purgeUserIfReusable,
  sanitizeUser,
  updateUserProfile,
} from "./account.service.js";

function getMembershipOrThrow(schoolId, userId, role) {
  const membership = get(
    `SELECT id, school_id AS schoolId, user_id AS userId, role,
            must_change_password AS mustChangePassword, is_active AS isActive
     FROM school_users
     WHERE school_id = ? AND user_id = ? AND role = ?`,
    schoolId,
    userId,
    role,
  );

  if (!membership) {
    throw new ApiError(404, "Akses pengguna untuk sekolah ini tidak ditemukan.");
  }

  return membership;
}

function splitGroupedList(value) {
  return value ? String(value).split("||").filter(Boolean) : [];
}

export function listTeachers(auth) {
  const schoolId = requireSchoolContext(auth);
  return all(
    `SELECT u.id, u.name, u.phone, u.is_active AS userActive,
            su.must_change_password AS mustChangePassword, su.is_active AS schoolActive,
            COALESCE((
              SELECT GROUP_CONCAT(item, '||') FROM (
                SELECT c.name AS item
                FROM teacher_classes tc
                JOIN classes c ON c.id = tc.class_id
                WHERE tc.teacher_user_id = u.id AND tc.school_id = su.school_id
                ORDER BY CAST(c.level AS INTEGER), c.name
              )
            ), '') AS classNames,
            (SELECT c.level
             FROM teacher_classes tc
             JOIN classes c ON c.id = tc.class_id
             WHERE tc.teacher_user_id = u.id AND tc.school_id = su.school_id
             ORDER BY CAST(c.level AS INTEGER), c.name
             LIMIT 1) AS firstClassLevel,
            (SELECT c.name
             FROM teacher_classes tc
             JOIN classes c ON c.id = tc.class_id
             WHERE tc.teacher_user_id = u.id AND tc.school_id = su.school_id
             ORDER BY CAST(c.level AS INTEGER), c.name
             LIMIT 1) AS firstClassName
     FROM school_users su
     JOIN users u ON u.id = su.user_id
     WHERE su.school_id = ? AND su.role = 'guru'
     ORDER BY CAST(COALESCE(firstClassLevel, '999') AS INTEGER),
              COALESCE(firstClassName, ''),
              u.name COLLATE NOCASE,
              u.phone`,
    schoolId,
  ).map((row) => ({
    id: row.id,
    name: row.name,
    phone: row.phone,
    isActive: Boolean(row.userActive) && Boolean(row.schoolActive),
    mustChangePassword: Boolean(row.mustChangePassword),
    classNames: splitGroupedList(row.classNames),
  }));
}

export function createTeacher(auth, payload) {
  if (!["admin_sekolah", "super_admin"].includes(auth.role)) {
    throw new ApiError(403, "Hanya admin sekolah yang dapat menambahkan guru.");
  }

  const schoolId = requireSchoolContext(auth);
  const password = payload.password || generateDefaultPassword();
  const account = findOrCreateUser({
    name: payload.name,
    phone: payload.phone,
    password,
  });

  createSchoolAccess({
    schoolId,
    userId: account.user.id,
    role: "guru",
    mustChangePassword: true,
  });

  const classIds = Array.isArray(payload.classIds) ? payload.classIds : [];
  const now = nowIso();
  for (const classId of classIds) {
    const classRow = get("SELECT id FROM classes WHERE id = ? AND school_id = ?", classId, schoolId);
    if (!classRow) {
      continue;
    }
    run(
      `INSERT OR IGNORE INTO teacher_classes (id, school_id, teacher_user_id, class_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      `tc_${classId}_${account.user.id}`,
      schoolId,
      account.user.id,
      classId,
      now,
      now,
    );
  }

  writeAuditLog({
    schoolId,
    userId: auth.userId,
    action: "create_teacher",
    entityType: "user",
    entityId: account.user.id,
    newValue: { name: payload.name, phone: payload.phone },
  });

  return {
    teacherId: account.user.id,
    password,
  };
}

export function updateTeacher(auth, userId, payload) {
  if (!["admin_sekolah", "super_admin"].includes(auth.role)) {
    throw new ApiError(403, "Hanya admin sekolah yang dapat mengubah guru.");
  }

  const schoolId = requireSchoolContext(auth);
  const membership = getMembershipOrThrow(schoolId, userId, "guru");
  const previousUser = get("SELECT * FROM users WHERE id = ?", userId);
  const updatedUser = updateUserProfile(userId, {
    name: payload.name,
    phone: payload.phone,
    isActive: payload.isActive,
  });

  if (typeof payload.isActive === "boolean") {
    run(
      "UPDATE school_users SET is_active = ?, updated_at = ? WHERE id = ?",
      payload.isActive ? 1 : 0,
      nowIso(),
      membership.id,
    );
  }

  writeAuditLog({
    schoolId,
    userId: auth.userId,
    action: "update_teacher",
    entityType: "user",
    entityId: userId,
    oldValue: sanitizeUser(previousUser),
    newValue: sanitizeUser(updatedUser),
  });

  return { id: userId };
}

export function deleteTeacher(auth, userId) {
  if (!["admin_sekolah", "super_admin"].includes(auth.role)) {
    throw new ApiError(403, "Hanya admin sekolah yang dapat menghapus guru.");
  }

  const schoolId = requireSchoolContext(auth);
  const membership = getMembershipOrThrow(schoolId, userId, "guru");
  const existingUser = get("SELECT * FROM users WHERE id = ?", userId);
  const teacherAssignments = all(
    `SELECT id, class_id AS classId
     FROM teacher_classes
     WHERE school_id = ? AND teacher_user_id = ?`,
    schoolId,
    userId,
  );
  const createdTransactions = get(
    "SELECT COUNT(*) AS count FROM transactions WHERE school_id = ? AND created_by = ?",
    schoolId,
    userId,
  );

  transaction(() => {
    run(
      "DELETE FROM teacher_classes WHERE school_id = ? AND teacher_user_id = ?",
      schoolId,
      userId,
    );
    run("DELETE FROM school_users WHERE id = ?", membership.id);
    purgeUserIfReusable(userId);

    writeAuditLog({
      schoolId,
      userId: auth.userId,
      action: "delete_teacher",
      entityType: "user",
      entityId: userId,
      oldValue: {
        ...sanitizeUser(existingUser),
        role: "guru",
        classAssignmentCount: teacherAssignments.length,
        createdTransactionCount: Number(createdTransactions?.count ?? 0),
      },
    });
  });

  return { deleted: true };
}

export function listParents(auth) {
  const schoolId = requireSchoolContext(auth);
  return all(
    `SELECT u.id, u.name, u.phone, u.is_active AS userActive,
            su.must_change_password AS mustChangePassword, su.is_active AS schoolActive,
            su.last_login_at AS lastLoginAt,
            COALESCE((
              SELECT GROUP_CONCAT(item, '||') FROM (
                SELECT st.name AS item
                FROM parent_students ps
                JOIN students st ON st.id = ps.student_id
                JOIN classes c ON c.id = st.class_id
                WHERE ps.parent_user_id = u.id AND ps.school_id = su.school_id
                ORDER BY c.level, c.name, st.name, st.nis
              )
            ), '') AS childNames,
            COALESCE((
              SELECT GROUP_CONCAT(item, '||') FROM (
                SELECT st.nis AS item
                FROM parent_students ps
                JOIN students st ON st.id = ps.student_id
                JOIN classes c ON c.id = st.class_id
                WHERE ps.parent_user_id = u.id AND ps.school_id = su.school_id
                ORDER BY c.level, c.name, st.name, st.nis
              )
            ), '') AS childNisList,
            COALESCE((
              SELECT GROUP_CONCAT(item, '||') FROM (
                SELECT st.gender AS item
                FROM parent_students ps
                JOIN students st ON st.id = ps.student_id
                JOIN classes c ON c.id = st.class_id
                WHERE ps.parent_user_id = u.id AND ps.school_id = su.school_id
                ORDER BY c.level, c.name, st.name, st.nis
              )
            ), '') AS childGenderList,
            COALESCE((
              SELECT GROUP_CONCAT(item, '||') FROM (
                SELECT ps.relationship AS item
                FROM parent_students ps
                JOIN students st ON st.id = ps.student_id
                JOIN classes c ON c.id = st.class_id
                WHERE ps.parent_user_id = u.id AND ps.school_id = su.school_id
                ORDER BY c.level, c.name, st.name, st.nis
              )
            ), '') AS relationshipList,
            COALESCE((
              SELECT GROUP_CONCAT(item, '||') FROM (
                SELECT c.id AS item
                FROM parent_students ps
                JOIN students st ON st.id = ps.student_id
                JOIN classes c ON c.id = st.class_id
                WHERE ps.parent_user_id = u.id AND ps.school_id = su.school_id
                ORDER BY c.level, c.name, st.name, st.nis
              )
            ), '') AS classIds,
            COALESCE((
              SELECT GROUP_CONCAT(item, '||') FROM (
                SELECT c.name AS item
                FROM parent_students ps
                JOIN students st ON st.id = ps.student_id
                JOIN classes c ON c.id = st.class_id
                WHERE ps.parent_user_id = u.id AND ps.school_id = su.school_id
                ORDER BY c.level, c.name, st.name, st.nis
              )
            ), '') AS classNames
     FROM school_users su
     JOIN users u ON u.id = su.user_id
     WHERE su.school_id = ? AND su.role = 'wali_murid'
     ORDER BY u.name`,
    schoolId,
  ).map((row) => ({
    id: row.id,
    name: row.name,
    phone: row.phone,
    isActive: Boolean(row.userActive) && Boolean(row.schoolActive),
    mustChangePassword: Boolean(row.mustChangePassword),
    childNames: splitGroupedList(row.childNames),
    childNisList: splitGroupedList(row.childNisList),
    childGenderList: splitGroupedList(row.childGenderList),
    relationshipList: splitGroupedList(row.relationshipList),
    classIds: splitGroupedList(row.classIds),
    classNames: splitGroupedList(row.classNames),
    lastLoginAt: row.lastLoginAt ?? null,
  }));
}

export function createParent(auth, payload) {
  if (!["admin_sekolah", "guru", "super_admin"].includes(auth.role)) {
    throw new ApiError(403, "Anda tidak memiliki izin untuk menambahkan wali murid.");
  }

  const schoolId = requireSchoolContext(auth);
  const password = payload.password || generateDefaultPassword();
  const account = findOrCreateUser({
    name: payload.name,
    phone: payload.phone,
    password,
  });

  const existingMembership = get(
    "SELECT id FROM school_users WHERE school_id = ? AND user_id = ? AND role = 'wali_murid'",
    schoolId,
    account.user.id,
  );
  const linkedToSchool = !existingMembership;

  if (linkedToSchool) {
    createSchoolAccess({
      schoolId,
      userId: account.user.id,
      role: "wali_murid",
      mustChangePassword: true,
    });
  }

  writeAuditLog({
    schoolId,
    userId: auth.userId,
    action: "create_parent",
    entityType: "user",
    entityId: account.user.id,
    newValue: {
      name: payload.name,
      phone: payload.phone,
      created: account.created,
      linkedToSchool,
    },
  });

  return {
    parentId: account.user.id,
    password: account.created ? password : null,
    created: account.created,
    linkedToSchool,
  };
}

export function updateParent(auth, userId, payload) {
  if (!["admin_sekolah", "guru", "super_admin"].includes(auth.role)) {
    throw new ApiError(403, "Anda tidak memiliki izin untuk mengubah wali murid.");
  }

  const schoolId = requireSchoolContext(auth);
  const membership = getMembershipOrThrow(schoolId, userId, "wali_murid");
  const previousUser = get("SELECT * FROM users WHERE id = ?", userId);
  const updatedUser = updateUserProfile(userId, {
    name: payload.name,
    phone: payload.phone,
    isActive: payload.isActive,
  });

  if (typeof payload.isActive === "boolean") {
    run(
      "UPDATE school_users SET is_active = ?, updated_at = ? WHERE id = ?",
      payload.isActive ? 1 : 0,
      nowIso(),
      membership.id,
    );
  }

  writeAuditLog({
    schoolId,
    userId: auth.userId,
    action: "update_parent",
    entityType: "user",
    entityId: userId,
    oldValue: sanitizeUser(previousUser),
    newValue: sanitizeUser(updatedUser),
  });

  return { id: userId };
}

export function resetPassword(auth, targetUserId, payload) {
  if (!["admin_sekolah", "super_admin"].includes(auth.role)) {
    throw new ApiError(403, "Hanya admin sekolah yang dapat mereset password.");
  }

  const schoolId = requireSchoolContext(auth);
  const membership = get(
    `SELECT id, role FROM school_users
     WHERE school_id = ? AND user_id = ? AND role IN ('guru', 'wali_murid')`,
    schoolId,
    targetUserId,
  );

  if (!membership) {
    throw new ApiError(404, "Target reset password tidak ditemukan pada sekolah ini.");
  }

  const password = payload.password || generateDefaultPassword();
  if (password.length < 6) {
    throw new ApiError(400, "Password minimal 6 karakter.");
  }

  const updatedAt = nowIso();
  run(
    "UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?",
    hashPassword(password),
    updatedAt,
    targetUserId,
  );
  run(
    "UPDATE school_users SET must_change_password = 1, updated_at = ? WHERE id = ?",
    updatedAt,
    membership.id,
  );

  writeAuditLog({
    schoolId,
    userId: auth.userId,
    action: "reset_password",
    entityType: "user",
    entityId: targetUserId,
    newValue: { mustChangePassword: true, role: membership.role },
  });

  return { password };
}




