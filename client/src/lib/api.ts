import { getSession } from "./session";
import type { AksesAkun, Role } from "./mock-data";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "/api";

type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
};

type SessionUser = {
  id: string;
  name: string;
  phone: string;
  isActive: boolean;
};

export type School = {
  id: string;
  name: string;
  address: string;
  phone: string;
  province: string;
  regency: string;
  district?: string;
  logoUrl?: string;
  status: string;
  classCount?: number;
  studentCount?: number;
  teacherCount?: number;
  userCount?: number;
  totalBalance?: number;
  lastTransactionAt?: string | null;
  adminUserId?: string | null;
  adminName?: string;
  adminPhone?: string;
  adminMustChangePassword?: boolean;
  hasPendingAdminChange?: boolean;
  pendingAdminName?: string;
  pendingAdminPhone?: string;
  pendingAdminNote?: string;
  pendingAdminRequestedAt?: string | null;
  pendingAdminRequestedByUserId?: string | null;
  pendingAdminRequestedByName?: string;
  pendingAdminRequestedByPhone?: string;
};

export type SchoolClass = {
  id: string;
  schoolId: string;
  name: string;
  level: string;
  academicYear: string;
  isActive: boolean;
  studentCount?: number;
  totalBalance?: number;
  teacherNames?: string[];
};

export type Teacher = {
  id: string;
  name: string;
  phone: string;
  isActive: boolean;
  mustChangePassword: boolean;
  classNames: string[];
};

export type ParentUser = {
  id: string;
  name: string;
  phone: string;
  isActive: boolean;
  mustChangePassword: boolean;
  childNames: string[];
  childNisList: string[];
  childGenderList: string[];
  relationshipList: string[];
  classIds: string[];
  classNames: string[];
  lastLoginAt?: string | null;
};

export type Student = {
  id: string;
  schoolId: string;
  classId: string;
  className: string;
  name: string;
  nis: string;
  gender: string;
  photoUrl?: string;
  isActive: boolean;
  balance: number;
  parentNames: string[];
  parentPhones: string[];
};

export type ParentStudent = {
  id: string;
  parentUserId: string;
  parentName: string;
  parentPhone: string;
  studentId: string;
  studentName: string;
  relationship: string;
};

export type Transaction = {
  id: string;
  schoolId: string;
  studentId: string;
  studentName: string;
  nis: string;
  classId: string;
  className: string;
  type: "deposit" | "withdraw" | "correction";
  amount: number;
  note?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
};

export type PlatformLeaderboardSchool = {
  id: string;
  name: string;
  classCount: number;
  studentCount: number;
  transactionCount: number;
  totalBalance: number;
};

export type ReportSummary = {
  schoolCount?: number;
  teacherCount?: number;
  parentCount?: number;
  studentCount?: number;
  transactionCount?: number;
  totalBalance?: number;
  monthlyTransactionCount?: number;
  monthlyNetSavings?: number;
  classCount?: number;
  totalDeposit?: number;
  totalWithdraw?: number;
};

export type TeacherClassAssignment = {
  id: string;
  teacherUserId: string;
  teacherName: string;
  classId: string;
  className: string;
};

export type SchoolReport = {
  scope: "platform" | "school";
  summary: ReportSummary;
  schools?: PlatformLeaderboardSchool[];
  topSavingsSchools?: PlatformLeaderboardSchool[];
  topTransactionSchools?: PlatformLeaderboardSchool[];
  school?: School;
  classes?: Array<{ id: string; name: string; level: string; academicYear: string; studentCount: number; totalBalance: number; teacherNames?: string[] }>;
  students?: Array<{ id: string; studentName: string; nis: string; gender: string; classId: string; className: string; parentNames: string[]; parentPhones: string[]; totalDeposit: number; totalWithdraw: number; totalCorrection: number; balance: number }>;
};

export type ClassReport = {
  class: SchoolClass;
  summary: { studentCount: number; totalBalance: number; totalDeposit: number; totalWithdraw: number };
  students: Array<{ id: string; studentName: string; nis: string; gender: string; classId: string; className: string; totalDeposit: number; totalWithdraw: number; totalCorrection: number; balance: number }>;
};

export type AdSetting = {
  id: string | null;
  schoolId: string | null;
  placement: string;
  label: string;
  isEnabled: boolean;
  adType: string;
};

async function request<T>(path: string, init: RequestInit = {}, auth = true): Promise<T> {
  const headers = new Headers(init.headers ?? {});
  if (!headers.has("Content-Type") && init.body && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (auth) {
    const session = getSession();
    if (session?.token) {
      headers.set("Authorization", `Bearer ${session.token}`);
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  });

  const text = await response.text();
  const envelope = text ? (JSON.parse(text) as ApiEnvelope<T>) : null;
  if (!response.ok || !envelope?.success) {
    throw new Error(envelope?.message || "Permintaan ke server gagal.");
  }

  return envelope.data;
}

async function download(path: string, fileName: string) {
  const session = getSession();
  const response = await fetch(`${API_BASE}${path}`, {
    headers: session?.token ? { Authorization: `Bearer ${session.token}` } : {},
  });

  if (!response.ok) {
    const text = await response.text();
    try {
      const parsed = JSON.parse(text);
      throw new Error(parsed.message || "Gagal mengunduh file.");
    } catch {
      throw new Error("Gagal mengunduh file.");
    }
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(url);
}

export const api = {
  login: (phone: string, password: string) =>
    request<{ loginToken: string; user: SessionUser; accessOptions: AksesAkun[] }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ phone, password }),
    }, false),
  selectContext: (loginToken: string, schoolUserId: string) =>
    request<{ token: string; user: SessionUser; access: AksesAkun; mustChangePassword: boolean }>("/auth/select-context", {
      method: "POST",
      body: JSON.stringify({ loginToken, schoolUserId }),
    }, false),
  me: () => request<{ user: SessionUser; access: AksesAkun; accessOptions: AksesAkun[]; mustChangePassword: boolean }>("/auth/me"),
  changePassword: (currentPassword: string | null, newPassword: string) =>
    request<{ mustChangePassword: boolean }>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  generateDefaultPassword: () => request<{ password: string }>("/password/generate-default", { method: "POST" }),
  resetPassword: (userId: string, password: string) =>
    request<{ password: string }>(`/users/${userId}/reset-password`, {
      method: "POST",
      body: JSON.stringify({ password }),
    }),
  getSchools: () => request<School[]>("/schools"),
  createSchool: (payload: Record<string, unknown>) => request<School>("/schools", { method: "POST", body: JSON.stringify(payload) }),
  getSchool: (id: string) => request<School>(`/schools/${id}`),
  submitSchoolAdminChangeRequest: (id: string, payload: Record<string, unknown>) =>
    request<School>(`/schools/${id}/admin-change-request`, { method: "POST", body: JSON.stringify(payload) }),
  updateSchool: (id: string, payload: Record<string, unknown>) => request<School>(`/schools/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteSchool: (id: string) => request<{ deleted: boolean }>(`/schools/${id}`, { method: "DELETE" }),
  getClasses: () => request<SchoolClass[]>("/classes"),
  createClass: (payload: Record<string, unknown>) => request<SchoolClass>("/classes", { method: "POST", body: JSON.stringify(payload) }),
  updateClass: (id: string, payload: Record<string, unknown>) => request<SchoolClass>(`/classes/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteClass: (id: string) => request<{ deleted: boolean }>(`/classes/${id}`, { method: "DELETE" }),
  getTeachers: () => request<Teacher[]>("/users/teachers"),
  createTeacher: (payload: Record<string, unknown>) => request<{ teacherId: string; password: string }>("/users/teachers", { method: "POST", body: JSON.stringify(payload) }),
  updateTeacher: (id: string, payload: Record<string, unknown>) => request<{ id: string }>(`/users/teachers/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteTeacher: (id: string) => request<{ deleted: boolean }>(`/users/teachers/${id}`, { method: "DELETE" }),
  getParents: () => request<ParentUser[]>("/users/parents"),
  createParent: (payload: Record<string, unknown>) => request<{ parentId: string; password: string | null; created: boolean; linkedToSchool: boolean }>("/users/parents", { method: "POST", body: JSON.stringify(payload) }),
  updateParent: (id: string, payload: Record<string, unknown>) => request<{ id: string }>(`/users/parents/${id}`, { method: "PUT" , body: JSON.stringify(payload) }),
  getTeacherClasses: () => request<TeacherClassAssignment[]>("/teacher-classes"),
  createTeacherClass: (payload: Record<string, unknown>) => request<TeacherClassAssignment>("/teacher-classes", { method: "POST", body: JSON.stringify(payload) }),
  updateTeacherClass: (id: string, payload: Record<string, unknown>) => request<TeacherClassAssignment>(`/teacher-classes/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteTeacherClass: (id: string) => request<{ deleted: boolean }>(`/teacher-classes/${id}`, { method: "DELETE" }),
  getStudents: () => request<Student[]>("/students"),
  createStudent: (payload: Record<string, unknown>) => request<{ student: Student; generatedParentPassword: string | null }>("/students", { method: "POST", body: JSON.stringify(payload) }),
  getStudent: (id: string) => request<Student>(`/students/${id}`),
  updateStudent: (id: string, payload: Record<string, unknown>) => request<Student>(`/students/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  getParentStudents: () => request<ParentStudent[]>("/parent-students"),
  createParentStudent: (payload: Record<string, unknown>) => request<ParentStudent>("/parent-students", { method: "POST", body: JSON.stringify(payload) }),
  getTransactions: (params?: Record<string, string>) => request<Transaction[]>(`/transactions${params ? `?${new URLSearchParams(params).toString()}` : ""}`),
  createDeposit: (payload: Record<string, unknown>) => request<{ transaction: Transaction; balance: number }>("/transactions/deposit", { method: "POST", body: JSON.stringify(payload) }),
  createWithdraw: (payload: Record<string, unknown>) => request<{ transaction: Transaction; balance: number }>("/transactions/withdraw", { method: "POST", body: JSON.stringify(payload) }),
  createCorrection: (payload: Record<string, unknown>) => request<{ transaction: Transaction; balance: number }>("/transactions/correction", { method: "POST", body: JSON.stringify(payload) }),
  getStudentBalance: (id: string) => request<{ studentId: string; balance: number }>(`/students/${id}/balance`),
  getStudentTransactions: (id: string) => request<Transaction[]>(`/students/${id}/transactions`),
  getSchoolReport: () => request<SchoolReport>("/reports/school"),
  getClassReport: (classId: string) => request<ClassReport>(`/reports/class/${classId}`),
  exportClass: (classId: string) => download(`/reports/export/class/${classId}`, `rekap-kelas-${classId}.xlsx`),
  exportSchool: (classId?: string) => download(`/reports/export/school${classId ? `?${new URLSearchParams({ classId }).toString()}` : ""}`, classId ? `rekap-sekolah-${classId}.xlsx` : "rekap-sekolah.xlsx"),
  getAdSettings: () => request<AdSetting[]>("/ads-settings"),
  saveAdSettings: (items: AdSetting[]) => request<AdSetting[]>("/ads-settings", { method: "PUT", body: JSON.stringify({ items }) }),
};

export const roleHomePath = (_role: Role) => "/app/dashboard";




