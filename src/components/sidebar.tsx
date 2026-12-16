"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard, Package, ArrowLeftRight, Building2, Settings, LogOut, Menu, X, Plus,
} from "lucide-react";
import { useState } from "react";

interface SidebarUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/kits", label: "Kits", icon: Package },
  { href: "/loans", label: "Loans", icon: ArrowLeftRight },
  { href: "/chapters", label: "Chapters", icon: Building2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

function initials(user: SidebarUser) {
  const source = user.name ?? user.email ?? "?";
  const parts = source.split(/[\s@.]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (user.name ? parts[1]?.[0] ?? "" : "")).toUpperCase();
}

function Mark({ size = 40 }: { size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-xl bg-violet font-display font-extrabold text-ink-deep"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      DK
    </span>
  );
}

export function Sidebar({ user }: { user: SidebarUser }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const close = () => setMobileOpen(false);

  const navContent = (
    <nav aria-label="Main" className="flex h-full flex-col gap-5 px-3.5 py-5 text-white">
      <Link href="/" onClick={close} className="flex items-center gap-3 px-1.5 py-1">
        <Mark />
        <span className="flex flex-col leading-tight">
          <span className="font-display text-[15px] font-bold">DEVCON Kids</span>
          <span className="text-[13px] text-white/70">Inventory hub</span>
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-1">
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={close}
              className={`flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[15px] font-semibold transition-colors ${
                active
                  ? "bg-[rgba(169,139,250,0.18)] text-violet-soft"
                  : "text-white/80 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              <item.icon className="h-5 w-5" strokeWidth={1.8} aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </div>

      <Link href="/loans/new" onClick={close} className="btn btn-primary w-full">
        <Plus className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden /> New loan
      </Link>

      <div className="flex items-center gap-2.5 border-t border-white/[0.12] px-1.5 pt-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[rgba(169,139,250,0.22)] text-sm font-bold text-violet-soft">
          {initials(user)}
        </span>
        <span className="flex min-w-0 flex-1 flex-col leading-tight">
          <span className="truncate text-sm font-semibold">{user.name ?? user.email?.split("@")[0]}</span>
          {user.email && <span className="truncate text-[13px] text-white/70">{user.email}</span>}
        </span>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          aria-label="Log out"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] text-white/70 hover:bg-white/[0.06] hover:text-white"
        >
          <LogOut className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden />
        </button>
      </div>
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/10 bg-ink px-3 text-white md:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <Mark size={32} />
          <span className="font-display text-[15px] font-bold">DEVCON Kids</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="flex h-11 w-11 items-center justify-center rounded-[10px] hover:bg-white/[0.06]"
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-ink-deep/70" onClick={() => setMobileOpen(false)} />
          <aside className="relative h-full w-[280px] max-w-[85vw] bg-ink shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="absolute right-2 top-4 z-10 flex h-11 w-11 items-center justify-center text-white/70 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 bg-ink md:block">
        {navContent}
      </aside>
    </>
  );
}
