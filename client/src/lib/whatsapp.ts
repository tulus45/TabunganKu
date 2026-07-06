export const SUPER_ADMIN_WHATSAPP = "085111344717";

export function normalizeWhatsAppPhone(phone: string) {
  const digits = String(phone ?? "").replace(/\D/g, "");
  if (!digits) {
    return "";
  }

  if (digits.startsWith("62")) {
    return digits;
  }

  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }

  if (digits.startsWith("8")) {
    return `62${digits}`;
  }

  return digits;
}

export function openWhatsAppChat(phone: string, lines: string[]) {
  const normalizedPhone = normalizeWhatsAppPhone(phone);
  if (!normalizedPhone) {
    return { opened: false, reason: "Nomor WhatsApp tujuan belum valid." };
  }

  if (typeof window === "undefined") {
    return { opened: false, reason: "WhatsApp hanya bisa dibuka dari browser." };
  }

  const popup = window.open(
    `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(lines.join("\n"))}`,
    "_blank",
    "noopener,noreferrer",
  );

  return popup
    ? { opened: true }
    : { opened: false, reason: "WhatsApp tidak berhasil dibuka. Periksa izin popup browser." };
}