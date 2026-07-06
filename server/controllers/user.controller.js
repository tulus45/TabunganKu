import * as userService from "../services/user.service.js";
import { generateDefaultPassword } from "../utils/password.js";
import { sendSuccess } from "../utils/response.js";

export function listTeachers(req, res) {
  return sendSuccess(res, userService.listTeachers(req.auth), "Daftar guru berhasil diambil");
}

export function createTeacher(req, res) {
  return sendSuccess(res, userService.createTeacher(req.auth, req.body), "Guru berhasil ditambahkan", 201);
}

export function updateTeacher(req, res) {
  return sendSuccess(res, userService.updateTeacher(req.auth, req.params.id, req.body), "Guru berhasil diperbarui");
}

export function deleteTeacher(req, res) {
  return sendSuccess(res, userService.deleteTeacher(req.auth, req.params.id), "Guru berhasil dihapus");
}

export function listParents(req, res) {
  return sendSuccess(res, userService.listParents(req.auth), "Daftar wali murid berhasil diambil");
}

export function createParent(req, res) {
  return sendSuccess(res, userService.createParent(req.auth, req.body), "Wali murid berhasil ditambahkan", 201);
}

export function updateParent(req, res) {
  return sendSuccess(res, userService.updateParent(req.auth, req.params.id, req.body), "Wali murid berhasil diperbarui");
}

export function generatePassword(_req, res) {
  return sendSuccess(res, { password: generateDefaultPassword() }, "Saran password berhasil dibuat");
}

export function resetPassword(req, res) {
  return sendSuccess(res, userService.resetPassword(req.auth, req.params.id, req.body), "Password berhasil direset");
}

