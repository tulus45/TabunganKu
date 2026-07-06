import * as classService from "../services/class.service.js";
import { sendSuccess } from "../utils/response.js";

export function listClasses(req, res) {
  return sendSuccess(res, classService.listClasses(req.auth), "Daftar kelas berhasil diambil");
}

export function createClass(req, res) {
  return sendSuccess(res, classService.createClass(req.auth, req.body), "Kelas berhasil ditambahkan", 201);
}

export function updateClass(req, res) {
  return sendSuccess(res, classService.updateClass(req.auth, req.params.id, req.body), "Kelas berhasil diperbarui");
}

export function deleteClass(req, res) {
  return sendSuccess(res, classService.deleteClass(req.auth, req.params.id), "Kelas berhasil dihapus");
}
