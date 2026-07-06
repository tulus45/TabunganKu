import type { AksesAkun } from "./mock-data";

const SESSION_KEY = "tabunganku_session";
const PENDING_LOGIN_KEY = "tabunganku_pending_login";
export const SESSION_UPDATED_EVENT = "tabunganku:session-updated";

export type SessionUser = {
  id: string;
  name: string;
  phone: string;
  isActive: boolean;
};

export type Session = {
  token: string;
  user: SessionUser;
  access: AksesAkun;
  mustChangePassword?: boolean;
};

export type PendingLogin = {
  loginToken: string;
  user: SessionUser;
  accessOptions: AksesAkun[];
};

export const getSession = (): Session | null => {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as Session) : null;
};

export const setSession = (session: Session | null) => {
  if (typeof window === "undefined") return;
  if (session) {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } else {
    window.localStorage.removeItem(SESSION_KEY);
  }

  window.dispatchEvent(new CustomEvent(SESSION_UPDATED_EVENT, { detail: session }));
};

export const clearSession = () => setSession(null);

export const getPendingLogin = (): PendingLogin | null => {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(PENDING_LOGIN_KEY);
  return raw ? (JSON.parse(raw) as PendingLogin) : null;
};

export const setPendingLogin = (pending: PendingLogin | null) => {
  if (typeof window === "undefined") return;
  if (pending) {
    window.sessionStorage.setItem(PENDING_LOGIN_KEY, JSON.stringify(pending));
  } else {
    window.sessionStorage.removeItem(PENDING_LOGIN_KEY);
  }
};

export const clearPendingLogin = () => setPendingLogin(null);

