
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquare,
  Images,
  Clock3,
  Settings,
  Sparkles,
  Image,
  Video,
  AudioLines,
  FileText,
  X,
} from "lucide-react";

type SidebarProps = {
  mobileOpen?: boolean;
  onClose?: () => void;
};

const navigation = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "AI Workspace",
    href: "/chat",
    icon: MessageSquare,
  },
  {
    label: "Media Gallery",
    href: "/gallery",
    icon: Images,
  },
  {
    label: "History",
    href: "/history",
    icon: Clock3,
  },
];

const tools = [
  { label: "Image analysis", icon: Image },
  { label: "Video analysis", icon: Video },
  { label: "Audio intelligence", icon: AudioLines },
  { label: "Document reader", icon: FileText },
];

export default function Sidebar({
  mobileOpen = false,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {mobileOpen && (
        <button
          className="sidebar-overlay"
          onClick={onClose}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`sidebar ${mobileOpen ? "sidebar-mobile-open" : ""}`}
      >
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Sparkles size={21} />
          </div>

          <div className="brand-details">
            <h2>Multimodal AI</h2>
            <span>INTELLIGENCE WORKSPACE</span>
          </div>

          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-section">
          <span className="sidebar-section-label">
            WORKSPACE
          </span>

          <nav className="sidebar-navigation">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`sidebar-link ${
                    active ? "sidebar-link-active" : ""
                  }`}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  <span>{item.label}</span>

                  {active && (
                    <span className="sidebar-active-indicator" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-section sidebar-tools">
          <span className="sidebar-section-label">
            EXPLORE TOOLS
          </span>

          {tools.map((tool) => {
            const Icon = tool.icon;

            return (
              <Link
                href="/chat"
                key={tool.label}
                className="sidebar-link"
                onClick={onClose}
              >
                <Icon size={17} strokeWidth={1.8} />
                <span>{tool.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="sidebar-bottom">
          <Link
            href="/settings"
            className="sidebar-link"
            onClick={onClose}
          >
            <Settings size={18} strokeWidth={1.8} />
            <span>Settings</span>
          </Link>

          <div className="sidebar-profile">
            <div className="profile-avatar">C</div>

            <div className="profile-details">
              <strong>My Workspace</strong>
              <span>Personal account</span>
            </div>

            <span className="profile-menu">•••</span>
          </div>
        </div>
      </aside>
    </>
  );
}
