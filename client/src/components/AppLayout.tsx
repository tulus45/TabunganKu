import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  School,
  Users,
  GraduationCap,
  Settings,
  LogOut,
  Building2,
  MapPinned,
  Megaphone,
  BookOpen,
  UserCog,
  Wallet,
  ArrowDownCircle,
  ArrowUpCircle,
  FileDown,
  History,
  Menu,
  User,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { SESSION_UPDATED_EVENT, clearSession, getSession, setSession, type Session } from "@/lib/session";
import { roleLabels, type Role } from "@/lib/mock-data";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

type MenuItem = { label: string; to: string; icon: LucideIcon; mobile?: boolean };

const menusByRole: Record<Role, MenuItem[]> = {
  super_admin: [
    { label: "Dashboard", to: "/app/dashboard", icon: LayoutDashboard, mobile: true },
    { label: "Daftar Sekolah", to: "/app/sekolah", icon: Building2, mobile: true },
    { label: "Kabupaten", to: "/app/kabupaten", icon: MapPinned, mobile: true },
    { label: "Iklan", to: "/app/iklan", icon: Megaphone, mobile: true },
  ],
  admin_sekolah: [
    { label: "Dashboard", to: "/app/dashboard", icon: LayoutDashboard, mobile: true },
    { label: "Profil Sekolah", to: "/app/profil-sekolah", icon: School },
    { label: "Kelas", to: "/app/kelas", icon: BookOpen, mobile: true },
    { label: "Guru", to: "/app/guru", icon: UserCog },
    { label: "Siswa", to: "/app/siswa", icon: GraduationCap, mobile: true },
    { label: "Wali Murid", to: "/app/wali-murid", icon: Users },
    { label: "Export", to: "/app/export", icon: FileDown, mobile: true },
    { label: "Pengaturan", to: "/app/pengaturan", icon: Settings },
  ],
  guru: [
    { label: "Dashboard", to: "/app/dashboard", icon: LayoutDashboard, mobile: true },
    { label: "Siswa", to: "/app/siswa-guru", icon: GraduationCap, mobile: true },
    { label: "Setoran", to: "/app/input-setoran", icon: ArrowDownCircle, mobile: true },
    { label: "Penarikan", to: "/app/input-penarikan", icon: ArrowUpCircle },
    { label: "Export", to: "/app/export", icon: FileDown, mobile: true },
  ],
  wali_murid: [
    { label: "Dashboard", to: "/app/dashboard", icon: LayoutDashboard, mobile: true },
    { label: "Profile", to: "/app/profile", icon: User, mobile: true },
    { label: "Riwayat", to: "/app/riwayat-saya", icon: History, mobile: true },
  ],
};

function Brand() {
  return (
    <div className="flex items-center gap-2 px-2 py-1">
      <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
        <Wallet className="h-5 w-5" />
      </div>
      <div className="leading-tight">
        <p className="text-sm font-bold">TabunganKu</p>
        <p className="text-[10px] text-muted-foreground">Rekap tabungan siswa</p>
      </div>
    </div>
  );
}

function NavList({ items, onNavigate }: { items: MenuItem[]; onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return (
    <nav className="space-y-1">
      {items.map((item) => {
        const active = pathname === item.to || pathname.startsWith(item.to + "/");
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${
              active ? "bg-primary-soft font-semibold text-primary" : "text-foreground/80 hover:bg-muted"
            }`}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarContent({ session, onLogout, onNavigate }: { session: Session; onLogout: () => void; onNavigate?: () => void }) {
  const items = menusByRole[session.access.role] ?? [];
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center border-b border-border px-3">
        <Brand />
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Menu
        </p>
        <NavList items={items} onNavigate={onNavigate} />
      </div>
      <div className="border-t border-border p-3">
        <div className="rounded-xl bg-muted/50 p-3">
          <p className="truncate text-xs font-semibold">{session.user.name}</p>
          <p className="truncate text-[11px] text-muted-foreground">{session.access.schoolName}</p>
          <p className="text-[11px] text-muted-foreground">{roleLabels[session.access.role]}</p>
          <Button variant="outline" size="sm" className="mt-2 w-full" onClick={onLogout}>
            <LogOut className="mr-2 h-3.5 w-3.5" /> Keluar
          </Button>
        </div>
      </div>
    </div>
  );
}

export function AppLayout() {
  const navigate = useNavigate();
  const [session, setCurrentSession] = useState<Session | null>(null);
  const [open, setOpen] = useState(false);
  const [schoolLogoUrl, setSchoolLogoUrl] = useState("");

  useEffect(() => {
    const existing = getSession();
    if (!existing) {
      navigate({ to: "/login" });
      return;
    }

    let cancelled = false;
    api.me()
      .then((payload) => {
        const nextSession: Session = {
          token: existing.token,
          user: payload.user,
          access: payload.access,
          mustChangePassword: payload.mustChangePassword,
        };

        if (cancelled) return;
        setSession(nextSession);
        setCurrentSession(nextSession);

        if (nextSession.mustChangePassword) {
          navigate({ to: "/ubah-password" });
        }
      })
      .catch(() => {
        clearSession();
        if (!cancelled) {
          navigate({ to: "/login" });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const syncSession = () => {
      setCurrentSession(getSession());
    };

    window.addEventListener(SESSION_UPDATED_EVENT, syncSession);
    return () => {
      window.removeEventListener(SESSION_UPDATED_EVENT, syncSession);
    };
  }, []);

  useEffect(() => {
    if (!session?.access.schoolId) {
      setSchoolLogoUrl("");
      return;
    }

    if (session.access.schoolLogoUrl) {
      setSchoolLogoUrl(session.access.schoolLogoUrl);
      return;
    }

    let cancelled = false;
    api.getSchool(session.access.schoolId)
      .then((school) => {
        if (cancelled) {
          return;
        }

        const resolvedLogoUrl = school.logoUrl ?? "";
        setSchoolLogoUrl(resolvedLogoUrl);

        const storedSession = getSession();
        if (!storedSession || storedSession.access.schoolId !== session.access.schoolId) {
          return;
        }

        if ((storedSession.access.schoolLogoUrl ?? "") === resolvedLogoUrl && storedSession.access.schoolName === school.name) {
          return;
        }

        setSession({
          ...storedSession,
          access: {
            ...storedSession.access,
            schoolName: school.name || storedSession.access.schoolName,
            schoolLogoUrl: resolvedLogoUrl,
          },
        });
      })
      .catch(() => {
        if (!cancelled) {
          setSchoolLogoUrl("");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [session?.access.schoolId, session?.access.schoolLogoUrl]);

  if (!session) {
    return <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">Memuat...</div>;
  }

  const handleLogout = () => {
    clearSession();
    navigate({ to: "/login" });
  };

  const items = menusByRole[session.access.role] ?? [];
  const mobileItems = items.filter((item) => item.mobile).slice(0, 5);

  return (
    <div className="flex min-h-screen w-full bg-background">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-sidebar lg:block">
        <SidebarContent session={session} onLogout={handleLogout} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-card/80 px-3 backdrop-blur lg:px-6">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SidebarContent session={session} onLogout={handleLogout} onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>

          <div className="lg:hidden">
            <Brand />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <p className="truncate text-xs font-semibold">{session.user.name}</p>
              <p className="text-[11px] text-muted-foreground">{session.access.schoolName}</p>
              <p className="text-[11px] text-muted-foreground">{roleLabels[session.access.role]}</p>
            </div>
            {schoolLogoUrl ? (
              <div className="grid h-9 w-9 place-items-center overflow-hidden rounded-full border border-border bg-background">
                <img
                  src={schoolLogoUrl}
                  alt={`Logo ${session.access.schoolName}`}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="grid h-9 w-9 place-items-center rounded-full bg-primary-soft text-primary">
                <Users className="h-4 w-4" />
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 pb-24 pt-4 lg:px-8 lg:pb-10 lg:pt-6">
          <Outlet />
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-card lg:hidden">
          {mobileItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] text-muted-foreground"
              activeProps={{ className: "flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] text-primary font-semibold" }}
            >
              <item.icon className="h-5 w-5" />
              <span className="truncate">{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

