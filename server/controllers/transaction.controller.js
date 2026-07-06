import * as transactionService from "../services/transaction.service.js";
import { sendSuccess } from "../utils/response.js";

export function listTransactions(req, res) {
  return sendSuccess(res, transactionService.listTransactions(req.auth, req.query), "Daftar transaksi berhasil diambil");
}

export function createDeposit(req, res) {
  return sendSuccess(res, transactionService.createTransaction(req.auth, req.body, "deposit"), "Setoran berhasil disimpan", 201);
}

export function createWithdraw(req, res) {
  return sendSuccess(res, transactionService.createTransaction(req.auth, req.body, "withdraw"), "Penarikan berhasil disimpan", 201);
}

export function createCorrection(req, res) {
  return sendSuccess(res, transactionService.createTransaction(req.auth, req.body, "correction"), "Koreksi berhasil disimpan", 201);
}

export function getStudentBalance(req, res) {
  return sendSuccess(res, transactionService.getStudentBalance(req.auth, req.params.id), "Saldo siswa berhasil diambil");
}

export function getStudentTransactions(req, res) {
  return sendSuccess(res, transactionService.getStudentTransactions(req.auth, req.params.id), "Riwayat transaksi siswa berhasil diambil");
}

