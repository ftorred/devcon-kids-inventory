"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard, Package, ArrowLeftRight, Building2, Settings, LogOut, Menu, X,
} from "lucide-react";
import { useState } from "react";
import type { User } from "@supabase/supabase-js";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/kits", label: "Kits", icon: Package },
  { href: "/loans", label: "Loans", icon: ArrowLeftRight },
  { href: "/chapters", label: "Chapters", icon: Building2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ user }: { user: User }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  const navContent = (
    <>
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#36AD7C] text-white font-bold text-sm" style={{ fontFamily: 'Montserrat, system-ui, sans-serif' }}>
          DK
        </div>
        <div>
          <div className="text-sm font-bold text-white leading-tight" style={{ fontFamily: 'Montserrat, system-ui, sans-serif' }}>DEVCON Kids</div>
          <div className="text-[11px] text-white/40 leading-tight">Inventory Hub</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 pt-4 space-y-0.5">
        <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-white/30" style={{ fontFamily: 'Montserrat, system-ui, sans-serif' }}>
          Menu
        </div>
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all ${
                active
                  ? "bg-[rgba(54,173,124,0.15)] text-[#36AD7C]"
                  : "text-white/60 hover:bg-white/[0.06] hover:text-white/90"
              }`}
            >
              <item.icon className={`h-[18px] w-[18px] ${active ? "text-[#36AD7C]" : ""}`} />
              {item.label}
              {active && (
                <div className="ml-auto h-1.5 w-1.5 rounded-full bg-[#36AD7C]" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-white/[0.06] transition-colors">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#36AD7C]/20 text-xs font-semibold text-[#36AD7C]">
            {user.email?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="truncate text-xs font-medium text-white/80">{user.email?.split("@")[0]}</div>
            <div className="truncate text-[10px] text-white/30">{user.email?.split("@")[1]}</div>
          </div>
          <button onClick={handleLogout} className="text-white/30 hover:text-white/70 transition-colors">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 rounded-lg bg-[#1E3530] p-2.5 shadow-lg md:hidden"
      >
        <Menu className="h-5 w-5 text-white" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative flex h-full w-72 flex-col bg-[#1E3530] shadow-2xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-5 text-white/40 hover:text-white/70"
            >
              <X className="h-5 w-5" />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden w-[260px] shrink-0 flex-col bg-[#1E3530] md:flex">
        {navContent}
      </aside>
    </>
  );
}
