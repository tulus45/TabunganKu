import * as teacherClassService from "../services/teacher-class.service.js";
import { sendSuccess } from "../utils/response.js";

export function listTeacherClasses(req, res) {
  return sendSuccess(res, teacherClassService.listTeacherClasses(req.auth), "Daftar penugasan guru berhasil diambil");
}

export function createTeacherClass(req, res) {
  return sendSuccess(res, teacherClassService.createTeacherClass(req.auth, req.body), "Penugasan guru berhasil disimpan", 201);
}

export function updateTeacherClass(req, res) {
  return sendSuccess(res, teacherClassService.updateTeacherClass(req.auth, req.params.id, req.body), "Penugasan guru berhasil diperbarui");
}

export function deleteTeacherClass(req, res) {
  return sendSuccess(res, teacherClassService.deleteTeacherClass(req.auth, req.params.id), "Penugasan guru berhasil dihapus");
}
