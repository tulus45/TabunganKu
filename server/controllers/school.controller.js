import * as schoolService from "../services/school.service.js";
import { sendSuccess } from "../utils/response.js";

export function listSchools(req, res) {
  return sendSuccess(res, schoolService.listSchools(req.auth), "Daftar sekolah berhasil diambil");
}

export function createSchool(req, res) {
  return sendSuccess(res, schoolService.createSchool(req.auth, req.body), "Sekolah berhasil ditambahkan", 201);
}

export function getSchool(req, res) {
  return sendSuccess(res, schoolService.getSchoolById(req.auth, req.params.id), "Detail sekolah berhasil diambil");
}

export function submitAdminChangeRequest(req, res) {
  return sendSuccess(
    res,
    schoolService.submitSchoolAdminChangeRequest(req.auth, req.params.id, req.body),
    "Permintaan perubahan admin berhasil disimpan",
  );
}

export function updateSchool(req, res) {
  return sendSuccess(res, schoolService.updateSchool(req.auth, req.params.id, req.body), "Sekolah berhasil diperbarui");
}

export function deleteSchool(req, res) {
  return sendSuccess(res, schoolService.deleteSchool(req.auth, req.params.id), "Sekolah berhasil dihapus");
}
