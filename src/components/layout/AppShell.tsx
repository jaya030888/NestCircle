"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bot,
  Building2,
  Compass,
  FileWarning,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PlusCircle,
  Settings,
  ShieldCheck,
  Sparkles,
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
  { href: "/recommendations", label: "Combined Picks", icon: Sparkles },
  { href: "/flatmates", label: "Flatmates", icon: Users },
  { href: "/properties", label: "Properties", icon: Building2 },
  { href: "/ai-assistant", label: "NestCircle AI", icon: Bot },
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

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f4]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#245c4b] focus:px-3 focus:py-2 focus:text-xs focus:text-white"
      >
        Skip to main content
      </a>
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#e3ddd1] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden rounded-lg p-2 text-[#16222f] hover:bg-[#f2ede3]"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#245c4b] text-white">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <span className="text-base font-semibold tracking-tight text-[#16222f]">
                  NestCircle
                </span>
                <span className="hidden sm:block text-[11px] text-[#5a6672] leading-none">
                  People + Place + Trust
                </span>
              </div>
            </Link>
            {isDemoMode && (
              <Badge variant="warning" className="hidden sm:inline-flex ml-2">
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
                    <Button size="sm" variant="outline">
                      <PlusCircle className="h-4 w-4" />
                      Add Property
                    </Button>
                  </Link>
                )}
                <Link
                  href="/settings"
                  className="hidden md:flex items-center gap-2 rounded-lg border border-[#e3ddd1] bg-[#faf8f4] px-3 py-1.5 text-xs"
                >
                  <span className="font-medium text-[#16222f]">{user.full_name}</span>
                  <span className="text-[#5a6672] capitalize">
                    ({user.role.replace(/_/g, " ")})
                  </span>
                </Link>
                <Button size="sm" variant="ghost" onClick={handleLogout} title="Logout">
                  <LogOut className="h-4 w-4" />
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
        {/* Sidebar Navigation (when logged in) */}
        {user && (
          <aside
            className={cn(
              "w-60 shrink-0",
              mobileOpen
                ? "fixed inset-y-16 left-0 z-20 block border-r border-[#e3ddd1] bg-white p-4 shadow-lg lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"
                : "hidden lg:block"
            )}
          >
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
                        ? "bg-[#245c4b] text-white"
                        : "text-[#3f4b57] hover:bg-[#efe9dc] hover:text-[#16222f]"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
        )}

        {/* Main Content */}
        <main id="main-content" className="min-w-0 flex-1">{children}</main>
      </div>

      <footer className="mt-auto border-t border-[#e3ddd1] bg-white py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-[#5a6672] sm:px-6">
          <span>NestCircle: Find Your People. Find Your Place. Live with Trust.</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-[#16222f]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#16222f]">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
