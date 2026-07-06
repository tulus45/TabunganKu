import { run, transaction } from "../database.js";
import { env } from "../config/env.js";
import { hashPassword } from "../utils/password.js";
import { nowIso } from "../utils/time.js";

if (env.nodeEnv === "production") {
  console.error("Seed diblokir karena NODE_ENV=production.");
  console.error("Script ini khusus demo lokal dan akan mereset seluruh data database aktif.");
  process.exit(1);
}

const now = nowIso();
const schoolId = "sch_harapan_bangsa";
const academicYear = "2026/2027";
const defaultTeacherPassword = "guru123";
const defaultParentPassword = "wali123";

const daysAgoIso = (days) => new Date(Date.now() - days * 86400000).toISOString();
const studentNumber = (index) => String(index + 1).padStart(2, "0");
const classCode = (name) => name.toLowerCase();

const baseUsers = [
  {
    id: "usr_super_admin",
    name: "Super Admin TabunganKu",
    phone: "085111344717",
    password: "password##45",
  },
  {
    id: "usr_admin_school",
    name: "Admin SD Harapan Bangsa",
    phone: "081111111111",
    password: "admin123",
  },
];

const baseSchoolAccessSeeds = [
  {
    id: "su_super_admin",
    schoolId: null,
    userId: "usr_super_admin",
    role: "super_admin",
    mustChangePassword: 0,
  },
  {
    id: "su_admin_school",
    schoolId,
    userId: "usr_admin_school",
    role: "admin_sekolah",
    mustChangePassword: 0,
  },
];

const classSeeds = [
  {
    name: "1A",
    level: "1",
    teacher: { userId: "usr_teacher_1", accessId: "su_teacher_1", name: "Bu Siti", phone: "082222222221" },
    students: [
      { name: "Aditya Pratama", gender: "L" },
      { name: "Bunga Cahyani", gender: "P" },
      { name: "Cahya Nugraha", gender: "L" },
      { name: "Dinda Maharani", gender: "P" },
      { name: "Farhan Maulana", gender: "L" },
      { name: "Gita Lestari", gender: "P" },
      { name: "Hafiz Ramadhan", gender: "L" },
      { name: "Intan Permata", gender: "P" },
      { name: "Jovan Saputra", gender: "L" },
      { name: "Kirana Putri", gender: "P" },
    ],
  },
  {
    name: "2A",
    level: "2",
    teacher: { userId: "usr_teacher_2", accessId: "su_teacher_2", name: "Pak Rudi", phone: "082222222222" },
    students: [
      { name: "Alif Fadillah", gender: "L" },
      { name: "Bella Oktavia", gender: "P" },
      { name: "Candra Wijaya", gender: "L" },
      { name: "Dewi Anjani", gender: "P" },
      { name: "Eko Prasetyo", gender: "L" },
      { name: "Fani Amelia", gender: "P" },
      { name: "Gilang Mahendra", gender: "L" },
      { name: "Hani Safitri", gender: "P" },
      { name: "Imam Hidayat", gender: "L" },
      { name: "Jelita Salsabila", gender: "P" },
    ],
  },
  {
    name: "3A",
    level: "3",
    teacher: { userId: "usr_teacher_3", accessId: "su_teacher_3", name: "Bu Lina", phone: "082222222223" },
    students: [
      { name: "Arka Prananda", gender: "L" },
      { name: "Balqis Nabila", gender: "P" },
      { name: "Damar Wicaksono", gender: "L" },
      { name: "Elsa Maharani", gender: "P" },
      { name: "Fauzan Akbar", gender: "L" },
      { name: "Gina Apriliya", gender: "P" },
      { name: "Hilmi Kurniawan", gender: "L" },
      { name: "Indah Puspita", gender: "P" },
      { name: "Kenzie Firmansyah", gender: "L" },
      { name: "Larasati Ayu", gender: "P" },
    ],
  },
  {
    name: "4A",
    level: "4",
    teacher: { userId: "usr_teacher_4", accessId: "su_teacher_4", name: "Pak Dedi", phone: "082222222224" },
    students: [
      { name: "Bagas Pamungkas", gender: "L" },
      { name: "Caca Andini", gender: "P" },
      { name: "Daffa Alvaro", gender: "L" },
      { name: "Evania Lestari", gender: "P" },
      { name: "Fikri Adriansyah", gender: "L" },
      { name: "Gladys Zahra", gender: "P" },
      { name: "Haidar Rizki", gender: "L" },
      { name: "Intania Rahma", gender: "P" },
      { name: "Keanu Pradipta", gender: "L" },
      { name: "Livia Marceline", gender: "P" },
    ],
  },
  {
    name: "5A",
    level: "5",
    teacher: { userId: "usr_teacher_5", accessId: "su_teacher_5", name: "Bu Rina", phone: "082222222225" },
    students: [
      { name: "Arya Dwiputra", gender: "L" },
      { name: "Bela Kartika", gender: "P" },
      { name: "Chico Ramadhan", gender: "L" },
      { name: "Desi Oktarina", gender: "P" },
      { name: "Erlangga Putra", gender: "L" },
      { name: "Felicia Azzahra", gender: "P" },
      { name: "Galih Saptono", gender: "L" },
      { name: "Hasna Nurfadila", gender: "P" },
      { name: "Iqbal Ramdani", gender: "L" },
      { name: "Jesica Aurelia", gender: "P" },
    ],
  },
  {
    name: "6A",
    level: "6",
    teacher: { userId: "usr_teacher_6", accessId: "su_teacher_6", name: "Pak Arman", phone: "082222222226" },
    students: [
      { name: "Abimanyu Cahyo", gender: "L" },
      { name: "Bening Maharani", gender: "P" },
      { name: "Cikal Perdana", gender: "L" },
      { name: "Dhea Larasati", gender: "P" },
      { name: "Elvan Saputra", gender: "L" },
      { name: "Fitri Handayani", gender: "P" },
      { name: "Ghani Prakoso", gender: "L" },
      { name: "Helga Nirmala", gender: "P" },
      { name: "Irsyad Hakim", gender: "L" },
      { name: "Keyla Anindita", gender: "P" },
    ],
  },
];

const adSeeds = [
  ["ads_global_super_admin", null, "dashboard_super_admin", 1],
  ["ads_school_admin", schoolId, "dashboard_admin", 1],
  ["ads_school_teacher", schoolId, "dashboard_guru", 1],
  ["ads_school_parent", schoolId, "dashboard_wali_murid", 1],
  ["ads_school_transaction", schoolId, "transaction_form", 0],
];

function insertUser(user) {
  run(
    `INSERT INTO users (id, name, phone, password_hash, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, 1, ?, ?)`,
    user.id,
    user.name,
    user.phone,
    hashPassword(user.password),
    now,
    now,
  );
}

function insertSchoolAccess(access) {
  run(
    `INSERT INTO school_users (id, school_id, user_id, role, must_change_password, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
    access.id,
    access.schoolId,
    access.userId,
    access.role,
    access.mustChangePassword,
    now,
    now,
  );
}

function insertTeacherForClass(classSeed) {
  insertUser({
    id: classSeed.teacher.userId,
    name: classSeed.teacher.name,
    phone: classSeed.teacher.phone,
    password: defaultTeacherPassword,
  });

  insertSchoolAccess({
    id: classSeed.teacher.accessId,
    schoolId,
    userId: classSeed.teacher.userId,
    role: "guru",
    mustChangePassword: 1,
  });
}

function generateParentPhone(classIndex, studentIndex) {
  return `0851${String(classIndex + 1).padStart(2, "0")}${studentNumber(studentIndex)}${String(classIndex * 10 + studentIndex + 1).padStart(4, "0")}`;
}

function parentRelationship(studentIndex) {
  if (studentIndex % 3 === 0) {
    return "ayah";
  }

  if (studentIndex % 3 === 1) {
    return "ibu";
  }

  return "wali";
}

function parentDisplayName(relationship, studentName) {
  if (relationship === "ayah") {
    return `Ayah ${studentName}`;
  }

  if (relationship === "ibu") {
    return `Ibu ${studentName}`;
  }

  return `Wali ${studentName}`;
}

function buildParentSeed(classSeed, classIndex, studentIndex, studentName) {
  const code = classCode(classSeed.name);
  const ordinal = studentNumber(studentIndex);

  if (classIndex === 0 && studentIndex === 0) {
    return {
      userId: "usr_parent_1",
      accessId: "su_parent_1",
      relationId: "ps_stu_1a_01_parent_1",
      name: "Pak Budi",
      phone: "083333333333",
      relationship: "ayah",
    };
  }

  const relationship = parentRelationship(studentIndex);
  return {
    userId: `usr_parent_${code}_${ordinal}`,
    accessId: `su_parent_${code}_${ordinal}`,
    relationId: `ps_${code}_${ordinal}_parent`,
    name: parentDisplayName(relationship, studentName),
    phone: generateParentPhone(classIndex, studentIndex),
    relationship,
  };
}

function insertParentForStudent(classSeed, classIndex, studentIndex, studentId, studentName) {
  const parent = buildParentSeed(classSeed, classIndex, studentIndex, studentName);

  insertUser({
    id: parent.userId,
    name: parent.name,
    phone: parent.phone,
    password: defaultParentPassword,
  });

  insertSchoolAccess({
    id: parent.accessId,
    schoolId,
    userId: parent.userId,
    role: "wali_murid",
    mustChangePassword: 1,
  });

  run(
    `INSERT INTO parent_students (id, school_id, parent_user_id, student_id, relationship, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    parent.relationId,
    schoolId,
    parent.userId,
    studentId,
    parent.relationship,
    now,
    now,
  );
}

function insertStudentTransactions(studentId, teacherUserId, classIndex, studentIndex) {
  const baseDeposit = 15000 + classIndex * 3000 + studentIndex * 1000;
  const savingsDeposit = 5000 + (studentIndex % 4) * 1000;
  const withdrawalAmount = studentIndex % 3 === 0 ? 2000 + classIndex * 500 : 0;
  const transactionBaseId = `${studentId}_${studentNumber(studentIndex)}`;

  run(
    `INSERT INTO transactions (id, school_id, student_id, type, amount, note, created_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    `trx_${transactionBaseId}_deposit_1`,
    schoolId,
    studentId,
    "deposit",
    baseDeposit,
    "Setoran awal tabungan",
    teacherUserId,
    daysAgoIso(12 - classIndex),
    daysAgoIso(12 - classIndex),
  );

  run(
    `INSERT INTO transactions (id, school_id, student_id, type, amount, note, created_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    `trx_${transactionBaseId}_deposit_2`,
    schoolId,
    studentId,
    "deposit",
    savingsDeposit,
    "Setoran rutin mingguan",
    teacherUserId,
    daysAgoIso(6 - (studentIndex % 3)),
    daysAgoIso(6 - (studentIndex % 3)),
  );

  if (withdrawalAmount > 0) {
    run(
      `INSERT INTO transactions (id, school_id, student_id, type, amount, note, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      `trx_${transactionBaseId}_withdraw_1`,
      schoolId,
      studentId,
      "withdraw",
      withdrawalAmount,
      "Penarikan kebutuhan sekolah",
      teacherUserId,
      daysAgoIso(2 + (studentIndex % 2)),
      daysAgoIso(2 + (studentIndex % 2)),
    );
  }
}

transaction(() => {
  run("DELETE FROM parent_students");
  run("DELETE FROM teacher_classes");
  run("DELETE FROM transactions");
  run("DELETE FROM audit_logs");
  run("DELETE FROM ads_settings");
  run("DELETE FROM students");
  run("DELETE FROM classes");
  run("DELETE FROM school_users");
  run("DELETE FROM schools");
  run("DELETE FROM users");

  baseUsers.forEach(insertUser);

  run(
    `INSERT INTO schools (id, name, address, phone, province, regency, logo_url, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    schoolId,
    "SD Harapan Bangsa",
    "Jl. Melati No. 12, Bandung",
    "0221234567",
    "Jawa Barat",
    "Kota Bandung",
    "",
    "active",
    now,
    now,
  );

  baseSchoolAccessSeeds.forEach(insertSchoolAccess);

  classSeeds.forEach((classSeed) => {
    insertTeacherForClass(classSeed);
  });

  classSeeds.forEach((classSeed, classIndex) => {
    const nextClassCode = classCode(classSeed.name);
    const classId = `cls_${nextClassCode}`;

    run(
      `INSERT INTO classes (id, school_id, name, level, academic_year, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
      classId,
      schoolId,
      classSeed.name,
      classSeed.level,
      academicYear,
      now,
      now,
    );

    run(
      `INSERT INTO teacher_classes (id, school_id, teacher_user_id, class_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      `tc_${nextClassCode}_${classSeed.teacher.userId}`,
      schoolId,
      classSeed.teacher.userId,
      classId,
      now,
      now,
    );

    classSeed.students.forEach((student, studentIndex) => {
      const ordinal = studentNumber(studentIndex);
      const studentId = `stu_${nextClassCode}_${ordinal}`;
      const nis = `2026${classSeed.level.padStart(2, "0")}${ordinal}`;

      run(
        `INSERT INTO students (id, school_id, class_id, name, nis, gender, is_active, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        studentId,
        schoolId,
        classId,
        student.name,
        nis,
        student.gender,
        now,
        now,
      );

      insertParentForStudent(classSeed, classIndex, studentIndex, studentId, student.name);
      insertStudentTransactions(studentId, classSeed.teacher.userId, classIndex, studentIndex);
    });
  });

  adSeeds.forEach(([id, adSchoolId, placement, isEnabled]) => {
    run(
      `INSERT INTO ads_settings (id, school_id, placement, is_enabled, ad_type, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'placeholder', ?, ?)`,
      id,
      adSchoolId,
      placement,
      isEnabled,
      now,
      now,
    );
  });
});

console.log("Seed selesai. 6 kelas, 6 guru berbeda, 60 siswa, dan 60 akun wali murid sudah dibuat.");
console.log("Super Admin: 085111344717 / password##45");
console.log("Admin Sekolah: 081111111111 / admin123");
console.log("Guru 1A: 082222222221 / guru123 (Bu Siti)");
console.log("Guru 2A: 082222222222 / guru123 (Pak Rudi)");
console.log("Guru 3A: 082222222223 / guru123 (Bu Lina)");
console.log("Guru 4A: 082222222224 / guru123 (Pak Dedi)");
console.log("Guru 5A: 082222222225 / guru123 (Bu Rina)");
console.log("Guru 6A: 082222222226 / guru123 (Pak Arman)");
console.log("Wali Murid contoh: 083333333333 / wali123 (terhubung ke siswa 1A pertama)");
console.log("Semua akun wali murid seed memakai password awal: wali123");
