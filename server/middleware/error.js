export function errorHandler(error, _req, res, _next) {
  const statusCode = error.statusCode ?? 500;

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    success: false,
    message: error.message ?? "Terjadi kesalahan pada server.",
    details: error.details ?? null,
  });
}

