import { ApiError } from "../utils/api-error.js";

export function requireRoles(...roles) {
  return (req, _res, next) => {
    if (!req.auth || !roles.includes(req.auth.role)) {
      next(new ApiError(403, "Anda tidak memiliki izin untuk aksi ini."));
      return;
    }
    next();
  };
}

