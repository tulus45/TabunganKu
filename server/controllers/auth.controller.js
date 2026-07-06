import * as authService from "../services/auth.service.js";
import { sendSuccess } from "../utils/response.js";

export function login(req, res) {
  return sendSuccess(res, authService.login(req.body), "Login berhasil");
}

export function selectContext(req, res) {
  return sendSuccess(res, authService.selectContext(req.body), "Context sekolah dipilih");
}

export function me(req, res) {
  return sendSuccess(res, authService.me(req.auth), "Profil pengguna berhasil diambil");
}

export function changePassword(req, res) {
  return sendSuccess(res, authService.changePassword(req.auth, req.body), "Password berhasil diubah");
}

