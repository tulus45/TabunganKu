import { all, get, run, transaction } from "../database.js";
import { env, resolveServerPath } from "../config/env.js";
import { createId } from "../utils/id.js";
import { hashPassword, normalizePhone } from "../utils/password.js";
import { nowIso } from "../utils/time.js";

const DEFAULT_SUPER_ADMIN_SCHOOL_ID = "sch_super_admin_default";
const DEFAULT_SUPER_ADMIN_SCHOOL_NAME = "Sekolah Default Super Admin";
const REQUIRED_TABLES = ["users", "schools", "school_users"];

function readRequiredText(name) {
  const value = String(process.env[name] ?? "").trim();
  if (!value) {
    throw new Error(`Environment variable ${name} wajib diisi.`);
  }
  return value;
}

function readRequiredPassword(name) {
  const value = process.env[name];
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`Environment variable ${name} wajib diisi.`);
  }
  if (value.length < 6) {
    throw new Error(`${name} minimal 6 karakter.`);
  }
  return value;
}

function ensureRequiredTables() {
  const existingTables = new Set(
    all(
      `SELECT name
       FROM sqlite_master
       WHERE type = 'table'`,
    ).map((row) => row.name),
  );

  const missingTables = REQUIRED_TABLES.filter((tableName) => !existingTables.has(tableName));
  if (missingTables.length > 0) {
    throw new Error(
      `Tabel ${missingTables.join(", ")} belum tersedia. Jalankan migrasi terlebih dahulu dengan npm run migrate.`,
    );
  }
}

function schoolUsersRequireSchoolId() {
  const columns = all("PRAGMA table_info(school_users)");
  const schoolIdColumn = columns.find((column) => column.name === "school_id");

  if (!schoolIdColumn) {
    throw new Error("Kolom school_id pada tabel school_users tidak ditemukan.");
  }

  return Boolean(Number(schoolIdColumn.notnull ?? 0));
}

function ensureDefaultSuperAdminSchool(now) {
  const existingSchool = get("SELECT id FROM schools WHERE id = ?", DEFAULT_SUPER_ADMIN_SCHOOL_ID);
  if (existingSchool) {
    return { schoolId: existingSchool.id, action: "existing" };
  }

  run(
    `INSERT INTO schools (id, name, address, phone, logo_url, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    DEFAULT_SUPER_ADMIN_SCHOOL_ID,
    DEFAULT_SUPER_ADMIN_SCHOOL_NAME,
    "",
    "",
    "",
    "active",
    now,
    now,
  );

  return { schoolId: DEFAULT_SUPER_ADMIN_SCHOOL_ID, action: "created" };
}

function ensureSuperAdminUser({ name, phone, password, now }) {
  const existingUser = get("SELECT * FROM users WHERE phone = ?", phone);
  if (existingUser) {
    let reactivated = false;

    if (!Number(existingUser.is_active ?? 0)) {
      run("UPDATE users SET is_active = 1, updated_at = ? WHERE id = ?", now, existingUser.id);
      reactivated = true;
    }

    return {
      action: reactivated ? "updated" : "existing",
      passwordApplied: false,
      user: get("SELECT * FROM users WHERE id = ?", existingUser.id),
    };
  }

  const userId = createId("usr");
  run(
    `INSERT INTO users (id, name, phone, password_hash, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, 1, ?, ?)`,
    userId,
    name,
    phone,
    hashPassword(password),
    now,
    now,
  );

  return {
    action: "created",
    passwordApplied: true,
    user: get("SELECT * FROM users WHERE id = ?", userId),
  };
}

function ensureSuperAdminAccess({ userId, schoolId, now }) {
  const existingAccess = get(
    `SELECT id,
            school_id AS schoolId,
            must_change_password AS mustChangePassword,
            is_active AS isActive
     FROM school_users
     WHERE user_id = ? AND role = 'super_admin'
     ORDER BY CASE WHEN school_id IS NULL THEN 0 ELSE 1 END, created_at ASC
     LIMIT 1`,
    userId,
  );

  if (existingAccess) {
    const nextSchoolId = existingAccess.schoolId ?? schoolId ?? null;
    const needsUpdate =
      Number(existingAccess.mustChangePassword ?? 0) !== 0 ||
      Number(existingAccess.isActive ?? 0) !== 1 ||
      nextSchoolId !== existingAccess.schoolId;

    if (needsUpdate) {
      run(
        `UPDATE school_users
         SET school_id = ?, must_change_password = 0, is_active = 1, updated_at = ?
         WHERE id = ?`,
        nextSchoolId,
        now,
        existingAccess.id,
      );
    }

    return {
      action: needsUpdate ? "updated" : "existing",
      accessId: existingAccess.id,
      schoolId: nextSchoolId,
    };
  }

  const accessId = createId("su");
  run(
    `INSERT INTO school_users (id, school_id, user_id, role, must_change_password, is_active, created_at, updated_at)
     VALUES (?, ?, ?, 'super_admin', 0, 1, ?, ?)`,
    accessId,
    schoolId,
    userId,
    now,
    now,
  );

  return {
    action: "created",
    accessId,
    schoolId,
  };
}

function actionLabel(action) {
  switch (action) {
    case "created":
      return "dibuat";
    case "updated":
      return "diaktifkan/diperbarui";
    case "existing":
      return "sudah ada";
    case "not_needed":
      return "tidak diperlukan";
    default:
      return action;
  }
}

try {
  const superAdminName = readRequiredText("SUPER_ADMIN_NAME");
  const superAdminPhone = normalizePhone(readRequiredText("SUPER_ADMIN_PHONE"));
  const superAdminPassword = readRequiredPassword("SUPER_ADMIN_PASSWORD");

  if (!superAdminPhone) {
    throw new Error("SUPER_ADMIN_PHONE harus berisi nomor HP yang valid.");
  }

  ensureRequiredTables();

  const now = nowIso();
  const requiresSchoolId = schoolUsersRequireSchoolId();
  const result = transaction(() => {
    const school = requiresSchoolId
      ? ensureDefaultSuperAdminSchool(now)
      : { schoolId: null, action: "not_needed" };
    const userResult = ensureSuperAdminUser({
      name: superAdminName,
      phone: superAdminPhone,
      password: superAdminPassword,
      now,
    });
    const accessResult = ensureSuperAdminAccess({
      userId: userResult.user.id,
      schoolId: school.schoolId,
      now,
    });

    return {
      school,
      userResult,
      accessResult,
    };
  });

  console.log("Create super admin selesai.");
  console.log(`Database: ${resolveServerPath(env.databaseUrl)}`);
  console.log(`User: ${actionLabel(result.userResult.action)} (${result.userResult.user.id})`);
  console.log(`Nomor HP: ${result.userResult.user.phone}`);
  console.log(`Akses super_admin: ${actionLabel(result.accessResult.action)} (${result.accessResult.accessId})`);
  console.log(`School default: ${actionLabel(result.school.action)}`);

  if (!result.userResult.passwordApplied) {
    console.log("Password dari environment tidak diterapkan karena user dengan nomor HP tersebut sudah ada.");
  }
} catch (error) {
  console.error("Gagal membuat super admin pertama.");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
