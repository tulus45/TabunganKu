import { get } from "../database.js";
import { verifyToken } from "../utils/jwt.js";
import { ApiError } from "../utils/api-error.js";

export function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization ?? "";
    const [, token] = header.split(" ");

    if (!token) {
      throw new ApiError(401, "Token akses tidak ditemukan.");
    }

    const payload = verifyToken(token);
    if (payload.tokenType !== "session") {
      throw new ApiError(401, "Token akses tidak valid.");
    }

    const membership = get(
      `SELECT su.id, su.school_id AS schoolId, su.user_id AS userId, su.role,
              su.must_change_password AS mustChangePassword, su.is_active AS membershipActive,
              u.name, u.phone, u.is_active AS userActive,
              COALESCE(s.name, 'TabunganKu') AS schoolName
       FROM school_users su
       JOIN users u ON u.id = su.user_id
       LEFT JOIN schools s ON s.id = su.school_id
       WHERE su.id = ?`,
      payload.schoolUserId,
    );

    if (!membership || !membership.membershipActive || !membership.userActive) {
      throw new ApiError(401, "Sesi sudah tidak aktif.");
    }

    req.auth = {
      token,
      schoolUserId: membership.id,
      schoolId: membership.schoolId,
      schoolName: membership.schoolName,
      userId: membership.userId,
      role: membership.role,
      mustChangePassword: Boolean(membership.mustChangePassword),
      userName: membership.name,
      phone: membership.phone,
    };

    next();
  } catch (error) {
    next(error instanceof ApiError ? error : new ApiError(401, "Sesi tidak valid."));
  }
}

