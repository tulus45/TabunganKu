import { all, get, run, transaction } from "../database.js";
import { ApiError } from "../utils/api-error.js";
import { createId } from "../utils/id.js";
import { hashPassword, normalizePhone } from "../utils/password.js";
import { nowIso } from "../utils/time.js";
import { writeAuditLog } from "../utils/audit.js";
import { assertSchoolAccess } from "../utils/access.js";
import { createSchoolAccess, ensureUniquePhone, findOrCreateUser, purgeUserIfReusable, updateUserProfile } from "./account.service.js";

function mapSchool(row) {
  return {
    id: row.id,
    name: row.name,
    address: row.address ?? "",
    phone: row.phone ?? "",
    province: row.province ?? "",
    regency: row.regency ?? "",
    district: row.district ?? "",
    logoUrl: row.logoUrl,
    status: row.status,
    classCount: Number(row.classCount ?? 0),
    studentCount: Number(row.studentCount ?? 0),
    teacherCount: Number(row.teacherCount ?? 0),
    userCount: Number(row.userCount ?? 0),
    totalBalance: Number(row.totalBalance ?? 0),
    lastTransactionAt: row.lastTransactionAt ?? null,
  };
}

function mapPendingAdminChangeRow(row) {
  if (!row) {
    return null;
  }

  const pendingAdminName = String(row.pendingAdminName ?? row.pending_admin_name ?? "").trim();
  const pendingAdminPhone = String(row.pendingAdminPhone ?? row.pending_admin_phone ?? "").trim();
  const pendingAdminNote = String(row.pendingAdminNote ?? row.pending_admin_note ?? "").trim();
  const pendingAdminRequestedAt = row.pendingAdminRequestedAt ?? row.pending_admin_requested_at ?? null;
  const pendingAdminRequestedByUserId = row.pendingAdminRequestedByUserId ?? row.pending_admin_requested_by_user_id ?? null;
  const pendingAdminRequestedByName = String(row.pendingAdminRequestedByName ?? "").trim();
  const pendingAdminRequestedByPhone = String(row.pendingAdminRequestedByPhone ?? "").trim();

  if (!pendingAdminName && !pendingAdminPhone) {
    return null;
  }

  return {
    pendingAdminName,
    pendingAdminPhone,
    pendingAdminNote,
    pendingAdminRequestedAt,
    pendingAdminRequestedByUserId,
    pendingAdminRequestedByName,
    pendingAdminRequestedByPhone,
  };
}

function getSchoolAdmin(schoolId) {
  const admin = get(
    `SELECT su.id AS schoolUserId,
            u.id AS adminUserId,
            u.name AS adminName,
            u.phone AS adminPhone,
            su.must_change_password AS adminMustChangePassword,
            su.is_active AS adminAccessActive,
            u.is_active AS adminUserActive
     FROM school_users su
     JOIN users u ON u.id = su.user_id
     WHERE su.school_id = ? AND su.role = 'admin_sekolah'
     ORDER BY su.is_active DESC, u.is_active DESC, su.created_at ASC
     LIMIT 1`,
    schoolId,
  );

  if (!admin) {
    return null;
  }

  return {
    schoolUserId: admin.schoolUserId,
    adminUserId: admin.adminUserId,
    adminName: admin.adminName ?? "",
    adminPhone: admin.adminPhone ?? "",
    adminMustChangePassword: Boolean(admin.adminMustChangePassword ?? 0),
    isActive: Boolean(admin.adminAccessActive ?? 0) && Boolean(admin.adminUserActive ?? 0),
  };
}

function getSchoolPendingAdminChange(schoolId) {
  const pending = get(
    `SELECT s.pending_admin_name AS pendingAdminName,
            s.pending_admin_phone AS pendingAdminPhone,
            s.pending_admin_note AS pendingAdminNote,
            s.pending_admin_requested_by_user_id AS pendingAdminRequestedByUserId,
            s.pending_admin_requested_at AS pendingAdminRequestedAt,
            u.name AS pendingAdminRequestedByName,
            u.phone AS pendingAdminRequestedByPhone
     FROM schools s
     LEFT JOIN users u ON u.id = s.pending_admin_requested_by_user_id
     WHERE s.id = ?`,
    schoolId,
  );

  return mapPendingAdminChangeRow(pending);
}

function clearPendingAdminChange(schoolId) {
  run(
    `UPDATE schools
     SET pending_admin_name = NULL,
         pending_admin_phone = NULL,
         pending_admin_note = NULL,
         pending_admin_requested_by_user_id = NULL,
         pending_admin_requested_at = NULL,
         updated_at = ?
     WHERE id = ?`,
    nowIso(),
    schoolId,
  );
}

function savePendingAdminChange(schoolId, { pendingAdminName, pendingAdminPhone, pendingAdminNote, requestedByUserId }) {
  const requestedAt = nowIso();
  run(
    `UPDATE schools
     SET pending_admin_name = ?,
         pending_admin_phone = ?,
         pending_admin_note = ?,
         pending_admin_requested_by_user_id = ?,
         pending_admin_requested_at = ?,
         updated_at = ?
     WHERE id = ?`,
    pendingAdminName,
    pendingAdminPhone,
    pendingAdminNote,
    requestedByUserId,
    requestedAt,
    requestedAt,
    schoolId,
  );
}

function enrichSchoolDetail(row) {
  const school = mapSchool(row);
  const admin = getSchoolAdmin(school.id);
  const pendingAdminChange = getSchoolPendingAdminChange(school.id);

  return {
    ...school,
    adminUserId: admin?.adminUserId ?? null,
    adminName: admin?.adminName ?? "",
    adminPhone: admin?.adminPhone ?? "",
    adminMustChangePassword: admin?.adminMustChangePassword ?? false,
    hasPendingAdminChange: Boolean(pendingAdminChange),
    pendingAdminName: pendingAdminChange?.pendingAdminName ?? "",
    pendingAdminPhone: pendingAdminChange?.pendingAdminPhone ?? "",
    pendingAdminNote: pendingAdminChange?.pendingAdminNote ?? "",
    pendingAdminRequestedAt: pendingAdminChange?.pendingAdminRequestedAt ?? null,
    pendingAdminRequestedByUserId: pendingAdminChange?.pendingAdminRequestedByUserId ?? null,
    pendingAdminRequestedByName: pendingAdminChange?.pendingAdminRequestedByName ?? "",
    pendingAdminRequestedByPhone: pendingAdminChange?.pendingAdminRequestedByPhone ?? "",
  };
}

function getSchoolRowById(schoolId) {
  return get(
    `SELECT s.id, s.name, s.address, s.phone, s.province, s.regency, s.district, s.logo_url AS logoUrl, s.status,
            (SELECT COUNT(*) FROM classes c WHERE c.school_id = s.id AND c.is_active = 1) AS classCount,
            (SELECT COUNT(*) FROM students st WHERE st.school_id = s.id AND st.is_active = 1) AS studentCount,
            (SELECT COUNT(*) FROM school_users su WHERE su.school_id = s.id AND su.role = 'guru' AND su.is_active = 1) AS teacherCount,
            (SELECT COUNT(*) FROM school_users su WHERE su.school_id = s.id AND su.is_active = 1) AS userCount,
            (SELECT COALESCE(SUM(CASE t.type WHEN 'deposit' THEN t.amount WHEN 'withdraw' THEN -t.amount WHEN 'correction' THEN t.amount END), 0)
             FROM transactions t WHERE t.school_id = s.id) AS totalBalance,
            (SELECT MAX(t.created_at) FROM transactions t WHERE t.school_id = s.id) AS lastTransactionAt
     FROM schools s
     WHERE s.id = ?`,
    schoolId,
  );
}

function syncSchoolAdmin(auth, schoolId, payload) {
  const currentAdmin = getSchoolAdmin(schoolId);
  const includesAdminFields = ["adminName", "adminPhone", "adminPassword", "resetAdminPassword"]
    .some((key) => Object.prototype.hasOwnProperty.call(payload, key));

  if (!includesAdminFields) {
    return currentAdmin;
  }

  const nextAdminName = String(payload.adminName ?? currentAdmin?.adminName ?? "").trim();
  const nextAdminPhone = String(payload.adminPhone ?? currentAdmin?.adminPhone ?? "").trim();
  const nextAdminPassword = String(payload.adminPassword ?? "").trim();
  const shouldResetAdminPassword = Boolean(payload.resetAdminPassword);
  const wantsAdminMutation = Boolean(
    currentAdmin || nextAdminName || nextAdminPhone || nextAdminPassword || shouldResetAdminPassword,
  );

  if (!wantsAdminMutation) {
    return currentAdmin;
  }

  if (auth.role !== "super_admin") {
    throw new ApiError(403, "Hanya super admin yang dapat mengubah akun admin sekolah.");
  }

  if (currentAdmin) {
    if (!nextAdminName) {
      throw new ApiError(400, "Nama admin sekolah wajib diisi.");
    }
    if (!nextAdminPhone) {
      throw new ApiError(400, "Nomor HP admin sekolah wajib diisi.");
    }

    updateUserProfile(currentAdmin.adminUserId, {
      name: nextAdminName,
      phone: nextAdminPhone,
    });

    if (shouldResetAdminPassword) {
      if (!nextAdminPassword || nextAdminPassword.length < 6) {
        throw new ApiError(400, "Password admin minimal 6 karakter.");
      }

      const updatedAt = nowIso();
      run(
        "UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?",
        hashPassword(nextAdminPassword),
        updatedAt,
        currentAdmin.adminUserId,
      );
      run(
        "UPDATE school_users SET must_change_password = 1, updated_at = ? WHERE id = ?",
        updatedAt,
        currentAdmin.schoolUserId,
      );
    }

    return getSchoolAdmin(schoolId);
  }

  if (!nextAdminName && !nextAdminPhone && !nextAdminPassword && !shouldResetAdminPassword) {
    return null;
  }

  if (!nextAdminName) {
    throw new ApiError(400, "Nama admin sekolah wajib diisi.");
  }
  if (!nextAdminPhone) {
    throw new ApiError(400, "Nomor HP admin sekolah wajib diisi.");
  }
  if (!nextAdminPassword || nextAdminPassword.length < 6) {
    throw new ApiError(400, "Password admin minimal 6 karakter.");
  }

  const accountResult = findOrCreateUser({
    name: nextAdminName,
    phone: nextAdminPhone,
    password: nextAdminPassword,
  });

  createSchoolAccess({
    schoolId,
    userId: accountResult.user.id,
    role: "admin_sekolah",
    mustChangePassword: false,
  });

  return getSchoolAdmin(schoolId);
}

export function listSchools(auth) {
  const sql = `
    SELECT s.id, s.name, s.address, s.phone, s.province, s.regency, s.district, s.logo_url AS logoUrl, s.status,
      (SELECT COUNT(*) FROM classes c WHERE c.school_id = s.id AND c.is_active = 1) AS classCount,
      (SELECT COUNT(*) FROM students st WHERE st.school_id = s.id AND st.is_active = 1) AS studentCount,
      (SELECT COUNT(*) FROM school_users su WHERE su.school_id = s.id AND su.role = 'guru' AND su.is_active = 1) AS teacherCount,
      (SELECT COUNT(*) FROM school_users su WHERE su.school_id = s.id AND su.is_active = 1) AS userCount,
      (SELECT COALESCE(SUM(CASE t.type WHEN 'deposit' THEN t.amount WHEN 'withdraw' THEN -t.amount WHEN 'correction' THEN t.amount END), 0)
       FROM transactions t WHERE t.school_id = s.id) AS totalBalance,
      (SELECT MAX(t.created_at) FROM transactions t WHERE t.school_id = s.id) AS lastTransactionAt
    FROM schools s
    ${auth.role === "super_admin" ? "" : "WHERE s.id = ?"}
    ORDER BY s.name
  `;

  return (auth.role === "super_admin" ? all(sql) : all(sql, auth.schoolId)).map(mapSchool);
}

export function getSchoolById(auth, schoolId) {
  assertSchoolAccess(auth, schoolId);
  const school = getSchoolRowById(schoolId);
  if (!school) {
    throw new ApiError(404, "Sekolah tidak ditemukan.");
  }
  return enrichSchoolDetail(school);
}

export function createSchool(auth, payload) {
  if (auth.role !== "super_admin") {
    throw new ApiError(403, "Hanya super admin yang dapat menambahkan sekolah.");
  }

  const name = String(payload.name ?? "").trim();
  const province = String(payload.province ?? "").trim();
  const regency = String(payload.regency ?? "").trim();
  const district = String(payload.district ?? "").trim();
  if (!name) {
    throw new ApiError(400, "Nama sekolah wajib diisi.");
  }
  if (!province) {
    throw new ApiError(400, "Provinsi wajib diisi.");
  }
  if (!regency) {
    throw new ApiError(400, "Kabupaten/Kota wajib diisi.");
  }

  const now = nowIso();
  const schoolId = createId("sch");

  transaction(() => {
    run(
      `INSERT INTO schools (id, name, address, phone, province, regency, district, logo_url, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      schoolId,
      name,
      String(payload.address ?? "").trim(),
      String(payload.phone ?? "").trim(),
      province,
      regency,
      district,
      String(payload.logoUrl ?? "").trim(),
      String(payload.status ?? "active").trim() || "active",
      now,
      now,
    );

    if (payload.adminName && payload.adminPhone && payload.adminPassword) {
      const accountResult = findOrCreateUser({
        name: payload.adminName,
        phone: payload.adminPhone,
        password: payload.adminPassword,
      });

      createSchoolAccess({
        schoolId,
        userId: accountResult.user.id,
        role: "admin_sekolah",
        mustChangePassword: false,
      });
    }

    writeAuditLog({
      schoolId,
      userId: auth.userId,
      action: "create_school",
      entityType: "school",
      entityId: schoolId,
      newValue: { name, province, regency, district },
    });
  });

  return getSchoolById(auth, schoolId);
}

export function submitSchoolAdminChangeRequest(auth, schoolId, payload) {
  if (auth.role !== "admin_sekolah") {
    throw new ApiError(403, "Hanya admin sekolah yang dapat mengirim permintaan perubahan admin.");
  }

  assertSchoolAccess(auth, schoolId);

  const school = getSchoolRowById(schoolId);
  if (!school) {
    throw new ApiError(404, "Sekolah tidak ditemukan.");
  }

  const currentAdmin = getSchoolAdmin(schoolId);
  if (!currentAdmin || currentAdmin.adminUserId !== auth.userId) {
    throw new ApiError(403, "Permintaan hanya dapat dikirim oleh admin sekolah yang sedang terdaftar.");
  }

  const nextAdminName = String(payload.newAdminName ?? "").trim();
  const nextAdminPhoneInput = String(payload.newAdminPhone ?? "").trim();
  const nextAdminNote = String(payload.note ?? "").trim();

  if (!nextAdminName) {
    throw new ApiError(400, "Nama admin baru wajib diisi.");
  }

  if (!nextAdminPhoneInput) {
    throw new ApiError(400, "Nomor HP admin baru wajib diisi.");
  }

  const nextAdminPhone = ensureUniquePhone(nextAdminPhoneInput, currentAdmin.adminUserId);
  const previousPendingAdminChange = getSchoolPendingAdminChange(schoolId);

  if (
    nextAdminName === String(currentAdmin.adminName ?? "").trim() &&
    normalizePhone(nextAdminPhone) === normalizePhone(currentAdmin.adminPhone)
  ) {
    throw new ApiError(400, "Data admin baru sama dengan admin sekolah yang sedang aktif.");
  }

  transaction(() => {
    savePendingAdminChange(schoolId, {
      pendingAdminName: nextAdminName,
      pendingAdminPhone: nextAdminPhone,
      pendingAdminNote: nextAdminNote,
      requestedByUserId: auth.userId,
    });

    writeAuditLog({
      schoolId,
      userId: auth.userId,
      action: "request_school_admin_change",
      entityType: "school",
      entityId: schoolId,
      oldValue: {
        currentAdminName: currentAdmin.adminName,
        currentAdminPhone: currentAdmin.adminPhone,
        pendingAdminChange: previousPendingAdminChange,
      },
      newValue: {
        requestedAdminName: nextAdminName,
        requestedAdminPhone: nextAdminPhone,
        requestedAdminNote: nextAdminNote,
      },
    });
  });

  return getSchoolById(auth, schoolId);
}

export function updateSchool(auth, schoolId, payload) {
  const existing = get("SELECT * FROM schools WHERE id = ?", schoolId);
  if (!existing) {
    throw new ApiError(404, "Sekolah tidak ditemukan.");
  }

  assertSchoolAccess(auth, schoolId);
  const previousAdmin = getSchoolAdmin(schoolId);
  const previousPendingAdminChange = mapPendingAdminChangeRow(existing);
  const updatedAt = nowIso();

  const nextData = {
    name: String(payload.name ?? existing.name).trim(),
    address: String(payload.address ?? existing.address ?? "").trim(),
    phone: String(payload.phone ?? existing.phone ?? "").trim(),
    province: String(payload.province ?? existing.province ?? "").trim(),
    regency: String(payload.regency ?? existing.regency ?? "").trim(),
    district: String(payload.district ?? existing.district ?? "").trim(),
    logoUrl: String(payload.logoUrl ?? existing.logo_url ?? "").trim(),
    status: String(payload.status ?? existing.status).trim() || "active",
  };

  if (!nextData.name) {
    throw new ApiError(400, "Nama sekolah wajib diisi.");
  }

  transaction(() => {
    run(
      `UPDATE schools
       SET name = ?, address = ?, phone = ?, province = ?, regency = ?, district = ?, logo_url = ?, status = ?, updated_at = ?
       WHERE id = ?`,
      nextData.name,
      nextData.address,
      nextData.phone,
      nextData.province,
      nextData.regency,
      nextData.district,
      nextData.logoUrl,
      nextData.status,
      updatedAt,
      schoolId,
    );

    const nextAdmin = syncSchoolAdmin(auth, schoolId, payload);
    const shouldApprovePendingAdminChange =
      auth.role === "super_admin" &&
      Boolean(payload.approvePendingAdminChange) &&
      Boolean(previousPendingAdminChange) &&
      String(payload.adminName ?? previousAdmin?.adminName ?? "").trim() === previousPendingAdminChange.pendingAdminName &&
      normalizePhone(String(payload.adminPhone ?? previousAdmin?.adminPhone ?? "").trim()) ===
        normalizePhone(previousPendingAdminChange.pendingAdminPhone);

    if (shouldApprovePendingAdminChange) {
      clearPendingAdminChange(schoolId);
    }

    const nextPendingAdminChange = shouldApprovePendingAdminChange ? null : getSchoolPendingAdminChange(schoolId);

    writeAuditLog({
      schoolId,
      userId: auth.userId,
      action: "update_school",
      entityType: "school",
      entityId: schoolId,
      oldValue: {
        name: existing.name,
        address: existing.address,
        phone: existing.phone,
        province: existing.province,
        regency: existing.regency,
        district: existing.district,
        logoUrl: existing.logo_url,
        status: existing.status,
        adminName: previousAdmin?.adminName ?? null,
        adminPhone: previousAdmin?.adminPhone ?? null,
        pendingAdminChange: previousPendingAdminChange,
      },
      newValue: {
        ...nextData,
        adminName: nextAdmin?.adminName ?? null,
        adminPhone: nextAdmin?.adminPhone ?? null,
        adminMustChangePassword: nextAdmin?.adminMustChangePassword ?? false,
        pendingAdminChange: nextPendingAdminChange,
      },
    });
  });

  return getSchoolById(auth, schoolId);
}

export function deleteSchool(auth, schoolId) {
  if (auth.role !== "super_admin") {
    throw new ApiError(403, "Hanya super admin yang dapat menghapus sekolah.");
  }

  const existing = get(
    `SELECT id, name, address, phone, province, regency, district, logo_url AS logoUrl, status,
            (SELECT COUNT(*) FROM classes c WHERE c.school_id = schools.id) AS classCount,
            (SELECT COUNT(*) FROM students st WHERE st.school_id = schools.id) AS studentCount,
            (SELECT COUNT(*) FROM transactions t WHERE t.school_id = schools.id) AS transactionCount
     FROM schools
     WHERE id = ?`,
    schoolId,
  );

  if (!existing) {
    throw new ApiError(404, "Sekolah tidak ditemukan.");
  }

  const relatedUsers = all(
    `SELECT DISTINCT user_id AS userId
     FROM school_users
     WHERE school_id = ?`,
    schoolId,
  );

  transaction(() => {
    writeAuditLog({
      schoolId: null,
      userId: auth.userId,
      action: "delete_school",
      entityType: "school",
      entityId: schoolId,
      oldValue: {
        id: existing.id,
        name: existing.name,
        address: existing.address,
        phone: existing.phone,
        province: existing.province,
        regency: existing.regency,
        district: existing.district,
        logoUrl: existing.logoUrl,
        status: existing.status,
        classCount: Number(existing.classCount ?? 0),
        studentCount: Number(existing.studentCount ?? 0),
        transactionCount: Number(existing.transactionCount ?? 0),
      },
    });

    run("DELETE FROM schools WHERE id = ?", schoolId);

    for (const relatedUser of relatedUsers) {
      purgeUserIfReusable(relatedUser.userId);
    }
  });

  return { deleted: true };
}

