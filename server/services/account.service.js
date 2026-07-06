import { get, all, run } from "../database.js";
import { ApiError } from "../utils/api-error.js";
import { createId } from "../utils/id.js";
import { hashPassword, normalizePhone } from "../utils/password.js";
import { nowIso } from "../utils/time.js";

export function sanitizeUser(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    isActive: Boolean(row.isActive ?? row.is_active ?? 0),
  };
}

export function mapAccessRow(row) {
  return {
    id: row.id,
    schoolId: row.schoolId ?? row.school_id ?? null,
    schoolName: row.schoolName ?? row.school_name ?? "TabunganKu",
    role: row.role,
    mustChangePassword: Boolean(row.mustChangePassword ?? row.must_change_password ?? 0),
    isActive: Boolean(row.isActive ?? row.is_active ?? 0),
  };
}

export function listUserAccesses(userId) {
  return all(
    `SELECT su.id, su.school_id AS schoolId, COALESCE(s.name, 'TabunganKu') AS schoolName,
            su.role, su.must_change_password AS mustChangePassword, su.is_active AS isActive
     FROM school_users su
     LEFT JOIN schools s ON s.id = su.school_id
     WHERE su.user_id = ? AND su.is_active = 1
     ORDER BY CASE su.role
       WHEN 'super_admin' THEN 1
       WHEN 'admin_sekolah' THEN 2
       WHEN 'guru' THEN 3
       WHEN 'wali_murid' THEN 4
       ELSE 9 END,
       schoolName`,
    userId,
  ).map(mapAccessRow);
}

function getUserUsage(userId) {
  return get(
    `SELECT
        EXISTS(SELECT 1 FROM school_users WHERE user_id = ?) AS hasAccess,
        EXISTS(SELECT 1 FROM teacher_classes WHERE teacher_user_id = ?) AS hasTeacherClasses,
        EXISTS(SELECT 1 FROM parent_students WHERE parent_user_id = ?) AS hasParentStudents,
        EXISTS(SELECT 1 FROM transactions WHERE created_by = ?) AS hasTransactions`,
    userId,
    userId,
    userId,
    userId,
  );
}

export function canReuseUserRecord(userId) {
  const usage = getUserUsage(userId);
  if (!usage) {
    return true;
  }

  return !Boolean(
    Number(usage.hasAccess ?? 0) ||
    Number(usage.hasTeacherClasses ?? 0) ||
    Number(usage.hasParentStudents ?? 0) ||
    Number(usage.hasTransactions ?? 0),
  );
}

export function purgeUserIfReusable(userId) {
  const existing = get("SELECT id FROM users WHERE id = ?", userId);
  if (!existing) {
    return false;
  }

  if (!canReuseUserRecord(userId)) {
    return false;
  }

  run("DELETE FROM users WHERE id = ?", userId);
  return true;
}

export function purgeReusableUserByPhone(phone, excludeUserId = null) {
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone) {
    return false;
  }

  const existing = get("SELECT id FROM users WHERE phone = ?", normalizedPhone);
  if (!existing || existing.id === excludeUserId) {
    return false;
  }

  return purgeUserIfReusable(existing.id);
}

export function ensureUniquePhone(phone, excludeUserId = null) {
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone) {
    throw new ApiError(400, "Nomor HP wajib diisi.");
  }

  purgeReusableUserByPhone(normalizedPhone, excludeUserId);

  const existing = get("SELECT id FROM users WHERE phone = ?", normalizedPhone);
  if (existing && existing.id !== excludeUserId) {
    throw new ApiError(409, "Nomor HP sudah digunakan akun lain.");
  }

  return normalizedPhone;
}

export function findOrCreateUser({ name, phone, password, allowExisting = true }) {
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone) {
    throw new ApiError(400, "Nomor HP wajib diisi.");
  }

  purgeReusableUserByPhone(normalizedPhone);

  const existing = get("SELECT * FROM users WHERE phone = ?", normalizedPhone);
  if (existing) {
    if (!allowExisting) {
      throw new ApiError(409, "Nomor HP sudah terdaftar.");
    }

    return {
      created: false,
      user: existing,
    };
  }

  if (!password || password.length < 6) {
    throw new ApiError(400, "Password minimal 6 karakter.");
  }

  const trimmedName = String(name ?? "").trim();
  if (!trimmedName) {
    throw new ApiError(400, "Nama wajib diisi.");
  }

  const now = nowIso();
  const user = {
    id: createId("usr"),
    name: trimmedName,
    phone: normalizedPhone,
    passwordHash: hashPassword(password),
    isActive: 1,
    createdAt: now,
    updatedAt: now,
  };

  run(
    `INSERT INTO users (id, name, phone, password_hash, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    user.id,
    user.name,
    user.phone,
    user.passwordHash,
    user.isActive,
    user.createdAt,
    user.updatedAt,
  );

  return {
    created: true,
    user: get("SELECT * FROM users WHERE id = ?", user.id),
  };
}

export function createSchoolAccess({ schoolId = null, userId, role, mustChangePassword = false, isActive = true }) {
  const now = nowIso();
  const existing = get(
    `SELECT id FROM school_users
     WHERE COALESCE(school_id, '__global__') = COALESCE(?, '__global__')
       AND user_id = ? AND role = ?`,
    schoolId,
    userId,
    role,
  );

  if (existing) {
    throw new ApiError(409, "Akses pengguna untuk sekolah ini sudah ada.");
  }

  const accessId = createId("su");
  run(
    `INSERT INTO school_users (id, school_id, user_id, role, must_change_password, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    accessId,
    schoolId,
    userId,
    role,
    mustChangePassword ? 1 : 0,
    isActive ? 1 : 0,
    now,
    now,
  );

  return accessId;
}

export function updateUserProfile(userId, { name, phone, isActive }) {
  const user = get("SELECT * FROM users WHERE id = ?", userId);
  if (!user) {
    throw new ApiError(404, "Pengguna tidak ditemukan.");
  }

  const nextPhone = phone ? ensureUniquePhone(phone, userId) : user.phone;
  const nextName = name ? String(name).trim() : user.name;
  const nextIsActive = typeof isActive === "boolean" ? (isActive ? 1 : 0) : user.is_active;
  const updatedAt = nowIso();

  run(
    "UPDATE users SET name = ?, phone = ?, is_active = ?, updated_at = ? WHERE id = ?",
    nextName,
    nextPhone,
    nextIsActive,
    updatedAt,
    userId,
  );

  return get("SELECT * FROM users WHERE id = ?", userId);
}
