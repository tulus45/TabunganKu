import type { AksesAkun, Role } from "./mock-data";

const KEY = "tabunganku_session";

export type Session = {
  hp: string;
  akses: AksesAkun;
  mustChangePassword?: boolean;
  // untuk wali murid dgn banyak anak
  selectedAnakId?: string;
};

export const getSession = (): Session | null => {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(KEY);
  return raw ? (JSON.parse(raw) as Session) : null;
};

export const setSession = (s: Session | null) => {
  if (typeof window === "undefined") return;
  if (s) window.localStorage.setItem(KEY, JSON.stringify(s));
  else window.localStorage.removeItem(KEY);
};

export const roleHomePath = (role: Role) => "/app/dashboard";