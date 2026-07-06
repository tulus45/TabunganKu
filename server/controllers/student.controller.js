import * as studentService from "../services/student.service.js";
import { sendSuccess } from "../utils/response.js";

export function listStudents(req, res) {
  return sendSuccess(res, studentService.listStudents(req.auth), "Daftar siswa berhasil diambil");
}

export function createStudent(req, res) {
  return sendSuccess(res, studentService.createStudent(req.auth, req.body), "Siswa berhasil ditambahkan", 201);
}

export function getStudent(req, res) {
  return sendSuccess(res, studentService.getStudentById(req.auth, req.params.id), "Detail siswa berhasil diambil");
}

export function updateStudent(req, res) {
  return sendSuccess(res, studentService.updateStudent(req.auth, req.params.id, req.body), "Siswa berhasil diperbarui");
}

export function listParentStudents(req, res) {
  return sendSuccess(res, studentService.listParentStudents(req.auth), "Relasi wali murid berhasil diambil");
}

export function createParentStudent(req, res) {
  return sendSuccess(res, studentService.createParentStudent(req.auth, req.body), "Relasi wali murid berhasil disimpan", 201);
}

