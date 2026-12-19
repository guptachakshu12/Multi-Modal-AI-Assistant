
"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import {
  Search,
  Bell,
  Menu,
  Sparkles,
  ChevronRight,
} from "lucide-react";

import Sidebar from "./sidebar";

type AppShellProps = {
  children: React.ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const pageTitles: Record<string, string> = {
    "/dashboard": "Overview",
    "/chat": "AI Workspace",
    "/gallery": "Media Gallery",
    "/history": "History",
    "/settings": "Settings",
  };

  const pageTitle = pageTitles[pathname] || "Workspace";

  return (
    <div className="app-shell">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>

            <div className="breadcrumb">
              <span>Workspace</span>
              <ChevronRight size={14} />
              <strong>{pageTitle}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              className="topbar-icon-button"
              aria-label="Search"
              title="Search"
            >
              <Search size={18} />
            </button>

            <button
              className="topbar-icon-button notification-button"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={18} />
              <span className="notification-dot" />
            </button>

            <div className="topbar-divider" />

            <div className="topbar-user">
              <div className="topbar-avatar">C</div>

              <div className="topbar-user-info">
                <strong>My Workspace</strong>
                <span>Personal account</span>
              </div>
            </div>

            <div className="topbar-brand-icon">
              <Sparkles size={17} />
            </div>
          </div>
        </header>

        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}
