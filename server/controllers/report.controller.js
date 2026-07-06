import * as reportService from "../services/report.service.js";
import { sendSuccess } from "../utils/response.js";

export function getClassReport(req, res) {
  return sendSuccess(res, reportService.getClassReport(req.auth, req.params.classId), "Rekap kelas berhasil diambil");
}

export function getSchoolReport(req, res) {
  return sendSuccess(res, reportService.getSchoolReport(req.auth), "Rekap sekolah berhasil diambil");
}

export function exportClassReport(req, res) {
  const buffer = reportService.exportClassReport(req.auth, req.params.classId);
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename=rekap-kelas-${req.params.classId}.xlsx`);
  res.send(buffer);
}

export function exportSchoolReport(req, res) {
  const classId = typeof req.query.classId === "string" ? req.query.classId : null;
  const buffer = reportService.exportSchoolReport(req.auth, classId);
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", classId ? `attachment; filename=rekap-sekolah-${classId}.xlsx` : "attachment; filename=rekap-sekolah.xlsx");
  res.send(buffer);
}
