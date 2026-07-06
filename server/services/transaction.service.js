import { all, get, run } from "../database.js";
import { ApiError } from "../utils/api-error.js";
import { ensureStudentAccessible } from "../utils/access.js";
import { createId } from "../utils/id.js";
import { nowIso } from "../utils/time.js";
import { writeAuditLog } from "../utils/audit.js";

function transactionBalance(studentId) {
  const row = get(
    `SELECT COALESCE(SUM(CASE type
      WHEN 'deposit' THEN amount
      WHEN 'withdraw' THEN -amount
      WHEN 'correction' THEN amount
      END), 0) AS balance
     FROM transactions WHERE student_id = ?`,
    studentId,
  );
  return Number(row?.balance ?? 0);
}

function mapTransaction(row) {
  return {
    id: row.id,
    schoolId: row.schoolId,
    studentId: row.studentId,
    studentName: row.studentName,
    nis: row.nis,
    classId: row.classId,
    className: row.className,
    type: row.type,
    amount: Number(row.amount),
    note: row.note,
    createdBy: row.createdBy,
    createdByName: row.createdByName,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function listTransactions(auth, filters = {}) {
  const params = [auth.schoolId];
  let sql = `
    SELECT t.id, t.school_id AS schoolId, t.student_id AS studentId, st.name AS studentName, st.nis AS nis,
           st.class_id AS classId, c.name AS className,
           t.type, t.amount, t.note,
           t.created_by AS createdBy, u.name AS createdByName,
           t.created_at AS createdAt, t.updated_at AS updatedAt
    FROM transactions t
    JOIN students st ON st.id = t.student_id
    JOIN classes c ON c.id = st.class_id
    JOIN users u ON u.id = t.created_by
    WHERE t.school_id = ?
  `;

  if (auth.role === "guru") {
    sql += ` AND EXISTS (
      SELECT 1 FROM teacher_classes tc
      WHERE tc.class_id = st.class_id AND tc.teacher_user_id = ? AND tc.school_id = t.school_id
    )`;
    params.push(auth.userId);
  }

  if (auth.role === "wali_murid") {
    sql += ` AND EXISTS (
      SELECT 1 FROM parent_students ps
      WHERE ps.student_id = st.id AND ps.parent_user_id = ? AND ps.school_id = t.school_id
    )`;
    params.push(auth.userId);
  }

  if (filters.classId) {
    sql += " AND st.class_id = ?";
    params.push(filters.classId);
  }

  if (filters.studentId) {
    sql += " AND t.student_id = ?";
    params.push(filters.studentId);
  }

  sql += " ORDER BY t.created_at DESC";
  if (filters.limit) {
    sql += ` LIMIT ${Number(filters.limit)}`;
  }

  return all(sql, ...params).map(mapTransaction);
}

export function createTransaction(auth, payload, type) {
  if (!["admin_sekolah", "guru", "super_admin"].includes(auth.role)) {
    throw new ApiError(403, "Anda tidak memiliki izin untuk membuat transaksi.");
  }

  if (type === "correction" && !["admin_sekolah", "super_admin"].includes(auth.role)) {
    throw new ApiError(403, "Hanya admin sekolah yang dapat membuat transaksi koreksi.");
  }

  const student = ensureStudentAccessible(auth, payload.studentId);
  const numericAmount = Number(payload.amount);
  if (!Number.isFinite(numericAmount) || numericAmount === 0) {
    throw new ApiError(400, "Nominal transaksi harus diisi.");
  }

  if (["deposit", "withdraw"].includes(type) && numericAmount < 0) {
    throw new ApiError(400, "Nominal transaksi harus bernilai positif.");
  }

  const currentBalance = transactionBalance(student.id);
  if (type === "withdraw" && numericAmount > currentBalance) {
    throw new ApiError(400, "Saldo tidak mencukupi untuk penarikan.");
  }

  const transactionId = createId("trx");
  const createdAt = payload.createdAt || nowIso();
  run(
    `INSERT INTO transactions (id, school_id, student_id, type, amount, note, created_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    transactionId,
    student.schoolId,
    student.id,
    type,
    Math.trunc(numericAmount),
    String(payload.note ?? "").trim(),
    auth.userId,
    createdAt,
    createdAt,
  );

  writeAuditLog({
    schoolId: student.schoolId,
    userId: auth.userId,
    action: `create_${type}`,
    entityType: "transaction",
    entityId: transactionId,
    newValue: { studentId: student.id, type, amount: Math.trunc(numericAmount) },
  });

  return {
    transaction: mapTransaction(get(
      `SELECT t.id, t.school_id AS schoolId, t.student_id AS studentId, st.name AS studentName, st.nis AS nis,
              st.class_id AS classId, c.name AS className,
              t.type, t.amount, t.note,
              t.created_by AS createdBy, u.name AS createdByName,
              t.created_at AS createdAt, t.updated_at AS updatedAt
       FROM transactions t
       JOIN students st ON st.id = t.student_id
       JOIN classes c ON c.id = st.class_id
       JOIN users u ON u.id = t.created_by
       WHERE t.id = ?`,
      transactionId,
    )),
    balance: transactionBalance(student.id),
  };
}

export function getStudentBalance(auth, studentId) {
  const student = ensureStudentAccessible(auth, studentId);
  return {
    studentId: student.id,
    balance: transactionBalance(student.id),
  };
}

export function getStudentTransactions(auth, studentId) {
  ensureStudentAccessible(auth, studentId);
  return listTransactions(auth, { studentId });
}

