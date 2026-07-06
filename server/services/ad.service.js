import { all, get, run, transaction } from "../database.js";
import { ApiError } from "../utils/api-error.js";
import { createId } from "../utils/id.js";
import { requireSchoolContext } from "../utils/access.js";
import { nowIso } from "../utils/time.js";
import { writeAuditLog } from "../utils/audit.js";

const defaultPlacements = [
  { placement: "dashboard_super_admin", label: "Tampilkan iklan di dashboard super admin", defaultEnabled: true },
  { placement: "dashboard_admin", label: "Tampilkan iklan di dashboard admin", defaultEnabled: true },
  { placement: "dashboard_guru", label: "Tampilkan iklan di dashboard guru", defaultEnabled: true },
  { placement: "dashboard_wali_murid", label: "Tampilkan iklan di dashboard wali murid", defaultEnabled: true },
  { placement: "transaction_form", label: "Tampilkan iklan di form transaksi", defaultEnabled: false },
];

export function getAdSettings(auth) {
  const scopeSchoolId = auth.role === "super_admin" ? null : requireSchoolContext(auth);
  const stored = all(
    `SELECT id, school_id AS schoolId, placement, is_enabled AS isEnabled, ad_type AS adType
     FROM ads_settings
     WHERE COALESCE(school_id, '__global__') = COALESCE(?, '__global__')`,
    scopeSchoolId,
  );

  return defaultPlacements.map((item) => {
    const saved = stored.find((row) => row.placement === item.placement);
    return {
      id: saved?.id ?? null,
      schoolId: scopeSchoolId,
      placement: item.placement,
      label: item.label,
      isEnabled: saved ? Boolean(saved.isEnabled) : item.defaultEnabled,
      adType: saved?.adType ?? "placeholder",
    };
  });
}

export function saveAdSettings(auth, items) {
  if (!["super_admin", "admin_sekolah"].includes(auth.role)) {
    throw new ApiError(403, "Anda tidak memiliki izin untuk mengatur iklan.");
  }

  const scopeSchoolId = auth.role === "super_admin" ? null : requireSchoolContext(auth);
  const updatedAt = nowIso();

  transaction(() => {
    for (const item of items) {
      const existing = get(
        `SELECT id FROM ads_settings
         WHERE COALESCE(school_id, '__global__') = COALESCE(?, '__global__') AND placement = ?`,
        scopeSchoolId,
        item.placement,
      );

      if (existing) {
        run(
          `UPDATE ads_settings
           SET is_enabled = ?, ad_type = ?, updated_at = ?
           WHERE id = ?`,
          item.isEnabled ? 1 : 0,
          item.adType || "placeholder",
          updatedAt,
          existing.id,
        );
      } else {
        run(
          `INSERT INTO ads_settings (id, school_id, placement, is_enabled, ad_type, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          createId("ads"),
          scopeSchoolId,
          item.placement,
          item.isEnabled ? 1 : 0,
          item.adType || "placeholder",
          updatedAt,
          updatedAt,
        );
      }
    }

    writeAuditLog({
      schoolId: scopeSchoolId,
      userId: auth.userId,
      action: "save_ads_settings",
      entityType: "ads_settings",
      entityId: scopeSchoolId ?? "global",
      newValue: items,
    });
  });

  return getAdSettings(auth);
}

