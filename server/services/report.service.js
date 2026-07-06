import XLSX from "xlsx";
import { all, get } from "../database.js";
import { ApiError } from "../utils/api-error.js";
import { ensureClassAccessible, requireSchoolContext } from "../utils/access.js";

function formatGenderLabel(gender) {
  if (gender === "L") {
    return "Laki-laki";
  }

  if (gender === "P") {
    return "Perempuan";
  }

  return gender || "-";
}

function splitGroupedList(value) {
  return value ? String(value).split("||").filter(Boolean) : [];
}

function buildInClause(values) {
  return values.map(() => "?").join(", ");
}

function getScopedTeacherClassIds(auth, schoolId) {
  if (auth.role !== "guru") {
    return null;
  }

  return all(
    `SELECT class_id AS classId
     FROM teacher_classes
     WHERE school_id = ? AND teacher_user_id = ?
     ORDER BY class_id`,
    schoolId,
    auth.userId,
  ).map((row) => row.classId);
}

function resolveSchoolClassFilter(auth, schoolId, classId) {
  if (!classId) {
    return null;
  }

  const classRow = ensureClassAccessible(auth, classId);
  if (classRow.schoolId !== schoolId) {
    throw new ApiError(404, "Kelas untuk filter export tidak ditemukan pada sekolah ini.");
  }

  return classRow;
}

function buildStudentRows(schoolId, { classId = null, classIds = null } = {}) {
  if (Array.isArray(classIds) && classIds.length === 0) {
    return [];
  }

  const params = [schoolId];
  let classFilter = "";

  if (classId) {
    classFilter = " AND st.class_id = ?";
    params.push(classId);
  } else if (Array.isArray(classIds)) {
    classFilter = ` AND st.class_id IN (${buildInClause(classIds)})`;
    params.push(...classIds);
  }

  return all(
    `SELECT st.id, st.name AS studentName, st.nis, st.gender, c.id AS classId, c.name AS className,
            COALESCE((
              SELECT GROUP_CONCAT(item, '||') FROM (
                SELECT u.name AS item
                FROM parent_students ps
                JOIN users u ON u.id = ps.parent_user_id
                WHERE ps.student_id = st.id
                ORDER BY u.name, u.phone
              )
            ), '') AS parentNames,
            COALESCE((
              SELECT GROUP_CONCAT(item, '||') FROM (
                SELECT u.phone AS item
                FROM parent_students ps
                JOIN users u ON u.id = ps.parent_user_id
                WHERE ps.student_id = st.id
                ORDER BY u.name, u.phone
              )
            ), '') AS parentPhones,
            COALESCE((SELECT SUM(amount) FROM transactions t WHERE t.student_id = st.id AND t.type = 'deposit'), 0) AS totalDeposit,
            COALESCE((SELECT SUM(amount) FROM transactions t WHERE t.student_id = st.id AND t.type = 'withdraw'), 0) AS totalWithdraw,
            COALESCE((SELECT SUM(amount) FROM transactions t WHERE t.student_id = st.id AND t.type = 'correction'), 0) AS totalCorrection,
            COALESCE((SELECT SUM(CASE t.type WHEN 'deposit' THEN t.amount WHEN 'withdraw' THEN -t.amount WHEN 'correction' THEN t.amount END)
                     FROM transactions t WHERE t.student_id = st.id), 0) AS balance
     FROM students st
     JOIN classes c ON c.id = st.class_id
     WHERE st.school_id = ?${classFilter}
     ORDER BY CAST(c.level AS INTEGER), c.name, st.name, st.nis`,
    ...params,
  ).map((row) => ({
    id: row.id,
    studentName: row.studentName,
    nis: row.nis,
    gender: row.gender,
    classId: row.classId,
    className: row.className,
    parentNames: splitGroupedList(row.parentNames),
    parentPhones: splitGroupedList(row.parentPhones),
    totalDeposit: Number(row.totalDeposit ?? 0),
    totalWithdraw: Number(row.totalWithdraw ?? 0),
    totalCorrection: Number(row.totalCorrection ?? 0),
    balance: Number(row.balance ?? 0),
  }));
}

function buildClassRows(schoolId, classIds = null) {
  if (Array.isArray(classIds) && classIds.length === 0) {
    return [];
  }

  const params = [schoolId];
  let classFilter = "";

  if (Array.isArray(classIds)) {
    classFilter = ` AND c.id IN (${buildInClause(classIds)})`;
    params.push(...classIds);
  }

  return all(
    `SELECT c.id, c.name, c.level, c.academic_year AS academicYear,
            (SELECT GROUP_CONCAT(u.name, ', ')
             FROM teacher_classes tc
             JOIN users u ON u.id = tc.teacher_user_id
             WHERE tc.class_id = c.id) AS teacherNames,
            (SELECT COUNT(*) FROM students st WHERE st.class_id = c.id AND st.is_active = 1) AS studentCount,
            (SELECT COALESCE(SUM(CASE t.type WHEN 'deposit' THEN t.amount WHEN 'withdraw' THEN -t.amount WHEN 'correction' THEN t.amount END), 0)
             FROM transactions t JOIN students st ON st.id = t.student_id WHERE st.class_id = c.id) AS totalBalance
     FROM classes c
     WHERE c.school_id = ?${classFilter}
     ORDER BY CAST(c.level AS INTEGER), c.name`,
    ...params,
  ).map((row) => ({
    id: row.id,
    name: row.name,
    level: row.level,
    academicYear: row.academicYear,
    teacherNames: row.teacherNames ? String(row.teacherNames).split(", ").filter(Boolean) : [],
    studentCount: Number(row.studentCount ?? 0),
    totalBalance: Number(row.totalBalance ?? 0),
  }));
}

function countMonthlyTransactions(schoolId, currentMonthKey, classIds = null) {
  if (Array.isArray(classIds) && classIds.length === 0) {
    return 0;
  }

  const params = [schoolId];
  let classFilter = "";

  if (Array.isArray(classIds)) {
    classFilter = ` AND st.class_id IN (${buildInClause(classIds)})`;
    params.push(...classIds);
  }

  params.push(currentMonthKey);

  return Number(
    get(
      `SELECT COUNT(*) AS count
       FROM transactions t
       JOIN students st ON st.id = t.student_id
       WHERE t.school_id = ?${classFilter}
         AND strftime('%Y-%m', datetime(t.created_at, 'localtime')) = ?`,
      ...params,
    )?.count ?? 0,
  );
}

function createWorkbookBuffer(sheetName, columns, rows) {
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet([
    columns.map((column) => column.header),
    ...rows.map((row) => columns.map((column) => row[column.key])),
  ]);

  const ref = worksheet["!ref"];
  if (ref) {
    worksheet["!autofilter"] = { ref };
  }

  worksheet["!cols"] = columns.map((column) => ({ wch: column.width ?? 18 }));

  rows.forEach((_row, rowIndex) => {
    columns.forEach((column, columnIndex) => {
      if (column.type !== "number") {
        return;
      }

      const cellRef = XLSX.utils.encode_cell({ r: rowIndex + 1, c: columnIndex });
      const cell = worksheet[cellRef];
      if (!cell) {
        return;
      }

      cell.t = "n";
      cell.z = "#,##0";
    });
  });

  XLSX.utils.book_append_sheet(workbook, worksheet, String(sheetName || "Sheet1").slice(0, 31));
  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
}

function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function buildPlatformSchoolRows() {
  return all(
    `SELECT s.id, s.name,
            (SELECT COUNT(*) FROM classes c WHERE c.school_id = s.id AND c.is_active = 1) AS classCount,
            (SELECT COUNT(*) FROM students st WHERE st.school_id = s.id AND st.is_active = 1) AS studentCount,
            (SELECT COUNT(*) FROM transactions t WHERE t.school_id = s.id) AS transactionCount,
            (SELECT COALESCE(SUM(CASE t.type WHEN 'deposit' THEN t.amount WHEN 'withdraw' THEN -t.amount WHEN 'correction' THEN t.amount END), 0)
             FROM transactions t WHERE t.school_id = s.id) AS totalBalance
     FROM schools s
     ORDER BY s.name`,
  ).map((row) => ({
    id: row.id,
    name: row.name,
    classCount: Number(row.classCount ?? 0),
    studentCount: Number(row.studentCount ?? 0),
    transactionCount: Number(row.transactionCount ?? 0),
    totalBalance: Number(row.totalBalance ?? 0),
  }));
}

export function getClassReport(auth, classId) {
  const classRow = ensureClassAccessible(auth, classId);
  const rows = buildStudentRows(classRow.schoolId, { classId });
  return {
    class: classRow,
    summary: {
      studentCount: rows.length,
      totalBalance: rows.reduce((sum, row) => sum + row.balance, 0),
      totalDeposit: rows.reduce((sum, row) => sum + row.totalDeposit, 0),
      totalWithdraw: rows.reduce((sum, row) => sum + row.totalWithdraw, 0),
    },
    students: rows,
  };
}

export function getSchoolReport(auth) {
  if (auth.role === "super_admin") {
    const currentMonthKey = getCurrentMonthKey();
    const summary = {
      schoolCount: Number(get("SELECT COUNT(*) AS count FROM schools WHERE status = 'active'")?.count ?? 0),
      teacherCount: Number(get("SELECT COUNT(*) AS count FROM school_users WHERE role = 'guru' AND is_active = 1")?.count ?? 0),
      parentCount: Number(get("SELECT COUNT(*) AS count FROM school_users WHERE role = 'wali_murid' AND is_active = 1")?.count ?? 0),
      studentCount: Number(get("SELECT COUNT(*) AS count FROM students WHERE is_active = 1")?.count ?? 0),
      transactionCount: Number(get("SELECT COUNT(*) AS count FROM transactions")?.count ?? 0),
      totalBalance: Number(
        get(`SELECT COALESCE(SUM(CASE type WHEN 'deposit' THEN amount WHEN 'withdraw' THEN -amount WHEN 'correction' THEN amount END), 0) AS total FROM transactions`)
          ?.total ?? 0,
      ),
      monthlyTransactionCount: Number(
        get(
          `SELECT COUNT(*) AS count
           FROM transactions
           WHERE strftime('%Y-%m', datetime(created_at, 'localtime')) = ?`,
          currentMonthKey,
        )?.count ?? 0,
      ),
      monthlyNetSavings: Number(
        get(
          `SELECT COALESCE(SUM(CASE type WHEN 'deposit' THEN amount WHEN 'withdraw' THEN -amount WHEN 'correction' THEN amount END), 0) AS total
           FROM transactions
           WHERE strftime('%Y-%m', datetime(created_at, 'localtime')) = ?`,
          currentMonthKey,
        )?.total ?? 0,
      ),
    };

    const schools = buildPlatformSchoolRows();
    const topSavingsSchools = [...schools]
      .filter((school) => school.totalBalance > 0)
      .sort((left, right) => right.totalBalance - left.totalBalance || left.name.localeCompare(right.name, "id"))
      .slice(0, 3);
    const topTransactionSchools = [...schools]
      .filter((school) => school.transactionCount > 0)
      .sort(
        (left, right) =>
          right.transactionCount - left.transactionCount ||
          right.totalBalance - left.totalBalance ||
          left.name.localeCompare(right.name, "id"),
      )
      .slice(0, 3);

    return {
      scope: "platform",
      summary,
      schools,
      topSavingsSchools,
      topTransactionSchools,
    };
  }

  const schoolId = requireSchoolContext(auth);
  const currentMonthKey = getCurrentMonthKey();
  const school = get("SELECT id, name, address, phone, province, regency, district, logo_url AS logoUrl, status FROM schools WHERE id = ?", schoolId);
  if (!school) {
    throw new ApiError(404, "Sekolah tidak ditemukan.");
  }

  const scopedTeacherClassIds = getScopedTeacherClassIds(auth, schoolId);
  const rows = buildStudentRows(schoolId, { classIds: scopedTeacherClassIds });
  const classes = buildClassRows(schoolId, scopedTeacherClassIds);

  return {
    scope: "school",
    school,
    summary: {
      classCount: classes.length,
      studentCount: rows.length,
      totalBalance: rows.reduce((sum, row) => sum + row.balance, 0),
      totalDeposit: rows.reduce((sum, row) => sum + row.totalDeposit, 0),
      totalWithdraw: rows.reduce((sum, row) => sum + row.totalWithdraw, 0),
      monthlyTransactionCount: countMonthlyTransactions(schoolId, currentMonthKey, scopedTeacherClassIds),
    },
    classes,
    students: rows,
  };
}

export function exportClassReport(auth, classId) {
  const report = getClassReport(auth, classId);
  const rows = report.students.map((row) => ({
    className: report.class.name,
    studentName: row.studentName,
    nis: row.nis,
    gender: formatGenderLabel(row.gender),
    parentNames: row.parentNames.join(", "),
    parentPhones: row.parentPhones.join(", "),
    totalDeposit: row.totalDeposit,
    totalWithdraw: row.totalWithdraw,
    totalCorrection: row.totalCorrection,
    balance: row.balance,
  }));

  return createWorkbookBuffer(`Kelas-${report.class.name}`, [
    { key: "className", header: "Kelas", width: 12 },
    { key: "studentName", header: "Nama Siswa", width: 24 },
    { key: "nis", header: "NIS", width: 14 },
    { key: "gender", header: "Jenis Kelamin", width: 16 },
    { key: "parentNames", header: "Nama Orang Tua", width: 26 },
    { key: "parentPhones", header: "Nomor HP Orang Tua", width: 20 },
    { key: "totalDeposit", header: "Total Setoran", width: 16, type: "number" },
    { key: "totalWithdraw", header: "Total Penarikan", width: 16, type: "number" },
    { key: "totalCorrection", header: "Total Koreksi", width: 16, type: "number" },
    { key: "balance", header: "Saldo", width: 16, type: "number" },
  ], rows);
}

export function exportSchoolReport(auth, classId = null) {
  if (auth.role === "super_admin") {
    throw new ApiError(400, "Export sekolah hanya tersedia untuk context sekolah aktif.");
  }

  const schoolId = requireSchoolContext(auth);
  const school = get("SELECT id, name FROM schools WHERE id = ?", schoolId);
  if (!school) {
    throw new ApiError(404, "Sekolah tidak ditemukan.");
  }

  const classFilter = resolveSchoolClassFilter(auth, schoolId, classId);
  const scopedTeacherClassIds = classFilter ? null : getScopedTeacherClassIds(auth, schoolId);
  const rows = buildStudentRows(schoolId, {
    classId: classFilter?.id ?? null,
    classIds: scopedTeacherClassIds,
  }).map((row) => ({
    className: row.className,
    studentName: row.studentName,
    nis: row.nis,
    gender: formatGenderLabel(row.gender),
    parentNames: row.parentNames.join(", "),
    parentPhones: row.parentPhones.join(", "),
    totalDeposit: row.totalDeposit,
    totalWithdraw: row.totalWithdraw,
    totalCorrection: row.totalCorrection,
    balance: row.balance,
  }));

  const sheetLabel = classFilter ? `Rekap-${classFilter.name}` : `Sekolah-${school.name}`;
  return createWorkbookBuffer(sheetLabel, [
    { key: "className", header: "Kelas", width: 12 },
    { key: "studentName", header: "Nama Siswa", width: 24 },
    { key: "nis", header: "NIS", width: 14 },
    { key: "gender", header: "Jenis Kelamin", width: 16 },
    { key: "parentNames", header: "Nama Orang Tua", width: 26 },
    { key: "parentPhones", header: "Nomor HP Orang Tua", width: 20 },
    { key: "totalDeposit", header: "Total Setoran", width: 16, type: "number" },
    { key: "totalWithdraw", header: "Total Penarikan", width: 16, type: "number" },
    { key: "totalCorrection", header: "Total Koreksi", width: 16, type: "number" },
    { key: "balance", header: "Saldo", width: 16, type: "number" },
  ], rows);
}