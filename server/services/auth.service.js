import { get, run } from "../database.js";
import { ApiError } from "../utils/api-error.js";
import { comparePassword, hashPassword, normalizePhone } from "../utils/password.js";
import { signLoginToken, signSessionToken, verifyToken } from "../utils/jwt.js";
import { listUserAccesses, mapAccessRow, sanitizeUser } from "./account.service.js";
import { writeAuditLog } from "../utils/audit.js";
import { nowIso } from "../utils/time.js";

export function login({ phone, password }) {
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone || !password) {
    throw new ApiError(400, "Nomor HP dan password wajib diisi.");
  }

  const user = get("SELECT * FROM users WHERE phone = ? AND is_active = 1", normalizedPhone);
  if (!user || !comparePassword(password, user.password_hash)) {
    throw new ApiError(401, "Nomor HP atau password tidak valid.");
  }

  const accessOptions = listUserAccesses(user.id);
  if (accessOptions.length === 0) {
    throw new ApiError(403, "Akun ini belum memiliki akses ke sekolah mana pun.");
  }

  return {
    loginToken: signLoginToken({ userId: user.id }),
    user: sanitizeUser(user),
    accessOptions,
  };
}

export function selectContext({ loginToken, schoolUserId }) {
  if (!loginToken || !schoolUserId) {
    throw new ApiError(400, "Context login tidak lengkap.");
  }

  let payload;
  try {
    payload = verifyToken(loginToken);
  } catch {
    throw new ApiError(401, "Login token tidak valid atau sudah kedaluwarsa.");
  }

  if (payload.tokenType !== "login") {
    throw new ApiError(401, "Login token tidak valid.");
  }

  const access = get(
    `SELECT su.id, su.school_id AS schoolId, su.user_id AS userId, su.role,
            su.must_change_password AS mustChangePassword, su.is_active AS isActive,
            COALESCE(s.name, 'TabunganKu') AS schoolName,
            u.name, u.phone, u.is_active AS userActive
     FROM school_users su
     JOIN users u ON u.id = su.user_id
     LEFT JOIN schools s ON s.id = su.school_id
     WHERE su.id = ? AND su.user_id = ?`,
    schoolUserId,
    payload.userId,
  );

  if (!access || !access.isActive || !access.userActive) {
    throw new ApiError(403, "Akses sekolah tidak ditemukan atau sudah nonaktif.");
  }

  const now = nowIso();
  run("UPDATE school_users SET last_login_at = ?, updated_at = ? WHERE id = ?", now, now, access.id);

  const token = signSessionToken({
    schoolUserId: access.id,
    userId: access.userId,
    schoolId: access.schoolId,
    role: access.role,
  });

  return {
    token,
    user: {
      id: access.userId,
      name: access.name,
      phone: access.phone,
      isActive: Boolean(access.userActive),
    },
    access: mapAccessRow(access),
    mustChangePassword: Boolean(access.mustChangePassword),
  };
}

export function me(auth) {
  const user = get("SELECT id, name, phone, is_active AS isActive FROM users WHERE id = ?", auth.userId);
  if (!user) {
    throw new ApiError(404, "Pengguna tidak ditemukan.");
  }

  return {
    user: sanitizeUser(user),
    access: {
      id: auth.schoolUserId,
      schoolId: auth.schoolId,
      schoolName: auth.schoolName,
      role: auth.role,
      mustChangePassword: Boolean(auth.mustChangePassword),
      isActive: true,
    },
    accessOptions: listUserAccesses(auth.userId),
    mustChangePassword: Boolean(auth.mustChangePassword),
  };
}

export function changePassword(auth, { currentPassword, newPassword }) {
  if (!newPassword || newPassword.length < 6) {
    throw new ApiError(400, "Password baru minimal 6 karakter.");
  }

  const user = get("SELECT * FROM users WHERE id = ?", auth.userId);
  if (!user) {
    throw new ApiError(404, "Pengguna tidak ditemukan.");
  }

  if (!auth.mustChangePassword) {
    if (!currentPassword || !comparePassword(currentPassword, user.password_hash)) {
      throw new ApiError(400, "Password saat ini tidak sesuai.");
    }
  }

  const updatedAt = nowIso();
  run("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?", hashPassword(newPassword), updatedAt, auth.userId);
  run(
    "UPDATE school_users SET must_change_password = 0, updated_at = ? WHERE id = ?",
    updatedAt,
    auth.schoolUserId,
  );

  writeAuditLog({
    schoolId: auth.schoolId,
    userId: auth.userId,
    action: "change_password",
    entityType: "user",
    entityId: auth.userId,
    newValue: { changedAt: updatedAt },
  });

  return { mustChangePassword: false };
}
