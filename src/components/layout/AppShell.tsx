"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  Compass,
  FileWarning,
  Home,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  MessageSquareText,
  PlusCircle,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Badge, Button } from "@/components/ui/primitives";
import type { UserProfile } from "@/types/domain";

interface AppShellProps {
  children: React.ReactNode;
  user: UserProfile | null;
  isDemoMode: boolean;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/recommendations", label: "Combined Picks", icon: Layers },
  { href: "/flatmates", label: "Flatmates", icon: Users },
  { href: "/properties", label: "Properties", icon: Building2 },
  { href: "/ai-assistant", label: "NestCircle AI", icon: MessageSquareText },
  { href: "/clash-report", label: "Clash Report", icon: FileWarning },
  { href: "/trust", label: "Trust & Safety", icon: ShieldCheck },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/owner", label: "Owner Portal", icon: Home },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children, user, isDemoMode }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#eae6de]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#226192] focus:px-3 focus:py-2 focus:text-xs focus:text-white"
      >
        Skip to main content
      </a>

      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#dcd6ca] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden rounded-xl p-2 text-[#16222f] hover:bg-[#f4f1ea] cursor-pointer"
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#226192] text-white">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <span className="text-base font-bold tracking-tight text-[#16222f]">
                  NestCircle
                </span>
                <span className="hidden sm:block text-[11px] text-[#4e5a66] leading-none">
                  People + Place + Trust
                </span>
              </div>
            </Link>
            {isDemoMode && (
              <Badge variant="coral" className="hidden sm:inline-flex ml-2">
                Demo Mode
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {user ? (
              <>
                {(user.role === "property_owner" ||
                  user.role === "property_broker" ||
                  user.secondary_roles.includes("property_owner")) && (
                  <Link href="/owner/add-property" className="hidden sm:inline-flex">
                    <Button size="sm" variant="coral">
                      <PlusCircle className="h-4 w-4" aria-hidden="true" />
                      Add Property
                    </Button>
                  </Link>
                )}
                <Link
                  href="/settings"
                  className="hidden md:flex items-center gap-2 rounded-xl border border-[#dcd6ca] bg-[#f4f1ea] px-3 py-1.5 text-xs hover:bg-[#eae6de] transition-colors"
                >
                  <span className="font-semibold text-[#16222f]">{user.full_name}</span>
                  <span className="text-[#4e5a66] capitalize">
                    ({user.role.replace(/_/g, " ")})
                  </span>
                </Link>
                <Button size="sm" variant="ghost" onClick={handleLogout} title="Logout">
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button size="sm" variant="ghost">
                    Log in
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6">
        {mobileOpen && (
          <div
            className="fixed inset-0 top-16 z-10 bg-[#16222f]/30 lg:hidden"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
        )}
        {/* Deep Editorial Blue Sidebar Rail */}
        {user && (
          <aside
            aria-label="Workspace navigation"
            className={cn(
              "w-60 shrink-0",
              mobileOpen
                ? "fixed inset-y-16 left-0 z-20 block bg-[#226192] p-4 shadow-xl lg:static lg:rounded-2xl lg:shadow-none"
                : "hidden lg:block"
            )}
          >
            <div className="rounded-2xl bg-[#226192] p-3 text-white shadow-sm sticky top-22">
              <nav className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-white text-[#226192] font-semibold shadow-xs"
                          : "text-white/85 hover:bg-white/12 hover:text-white"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </aside>
        )}

        {/* Main Content */}
        <main id="main-content" className="min-w-0 flex-1">
          {children}
        </main>
      </div>

      <footer className="mt-auto border-t border-[#dcd6ca] bg-white py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-[#4e5a66] sm:px-6">
          <span>NestCircle: Find Your People. Find Your Place. Live with Trust.</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-[#226192]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#226192]">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
