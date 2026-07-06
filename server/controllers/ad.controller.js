import * as adService from "../services/ad.service.js";
import { sendSuccess } from "../utils/response.js";

export function getAdSettings(req, res) {
  return sendSuccess(res, adService.getAdSettings(req.auth), "Pengaturan iklan berhasil diambil");
}

export function saveAdSettings(req, res) {
  return sendSuccess(res, adService.saveAdSettings(req.auth, req.body.items ?? []), "Pengaturan iklan berhasil disimpan");
}

