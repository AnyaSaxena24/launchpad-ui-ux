"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Rocket, 
  LayoutDashboard, 
  Kanban, 
  Users, 
  GraduationCap, 
  BarChart3, 
  Settings, 
  HelpCircle, 
  ChevronLeft, 
  ChevronRight,
  Search
} from "lucide-react";
import { useLaunchpadStore } from "@/store/useLaunchpadStore";
import { useCommandPalette } from "@/store/useCommandPaletteStore";
import { useHelpStore } from "@/store/useHelpStore";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { applications, contacts, sidebarCollapsed, toggleSidebar } = useLaunchpadStore();
  const { open: openCommandPalette } = useCommandPalette();
  const { open: openHelp } = useHelpStore();

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { id: "pipeline", label: "Pipeline", icon: Kanban, path: "/pipeline", badge: applications.length },
    { id: "contacts", label: "Contacts", icon: Users, path: "/contacts", badge: contacts.length },
    { id: "prep", label: "Interview Prep", icon: GraduationCap, path: "/prep" },
    { id: "analytics", label: "Analytics", icon: BarChart3, path: "/analytics" }
  ];

  return (
    <motion.aside 
      layout
      animate={{ width: sidebarCollapsed ? 64 : 240 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className="hidden md:flex flex-col bg-white border-r border-zinc-200 h-screen select-none shrink-0 overflow-hidden relative"
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center gap-3 px-4 border-b border-zinc-100 shrink-0">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shrink-0">
          <Rocket className="h-5 w-5 fill-current" />
        </div>
        {!sidebarCollapsed && (
          <motion.span 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-base font-bold text-zinc-950 tracking-tight whitespace-nowrap"
          >
            Launchpad
          </motion.span>
        )}
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {/* Search Trigger */}
        <button
          onClick={() => openCommandPalette()}
          className="w-full flex items-center gap-3 p-2 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/50 mb-2 border border-zinc-100/40 shadow-xs cursor-pointer shrink-0"
        >
          <Search className="h-5 w-5 text-zinc-500 shrink-0" />
          {!sidebarCollapsed && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="whitespace-nowrap">
              Search
            </motion.span>
          )}
          {!sidebarCollapsed && (
            <kbd className="hidden lg:inline-flex h-5 select-none items-center gap-0.5 rounded border border-zinc-200 bg-zinc-50 px-1.5 font-mono text-[10px] font-medium text-zinc-400 opacity-100 ml-auto shrink-0">
              ⌘K
            </kbd>
          )}
        </button>

        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = pathname === item.path || pathname?.startsWith(item.path + "/");
          return (
            <button
              key={item.id}
              onClick={() => router.push(item.path)}
              className={`w-full flex items-center justify-between p-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                isActive 
                  ? "text-indigo-600 bg-indigo-50/50 font-semibold" 
                  : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/50"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`h-5 w-5 shrink-0 ${isActive ? "text-indigo-600" : "text-zinc-500"}`} />
                {!sidebarCollapsed && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="whitespace-nowrap">
                    {item.label}
                  </motion.span>
                )}
              </div>
              {!sidebarCollapsed && item.badge !== undefined && item.badge > 0 && (
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-500">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Controls */}
      <div className="p-3 border-t border-zinc-100 space-y-1 shrink-0">
        <button 
          onClick={() => router.push("/settings")}
          className="w-full flex items-center gap-3 p-2 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/50 cursor-pointer"
        >
          <Settings className="h-5 w-5 text-zinc-400 shrink-0" />
          {!sidebarCollapsed && <span className="whitespace-nowrap">Settings</span>}
        </button>
        <button 
          onClick={openHelp}
          className="w-full flex items-center gap-3 p-2 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/50 cursor-pointer"
        >
          <HelpCircle className="h-5 w-5 text-zinc-400 shrink-0" />
          {!sidebarCollapsed && <span className="whitespace-nowrap">Help & Shortcuts</span>}
        </button>

        {/* Toggle Collapse Button */}
        <button 
          onClick={toggleSidebar}
          className="w-full flex items-center gap-3 p-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-zinc-700 hover:bg-zinc-50 cursor-pointer border-t border-zinc-100/50 mt-2"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-5 w-5 mx-auto" />
          ) : (
            <>
              <ChevronLeft className="h-5 w-5 shrink-0" />
              <span className="whitespace-nowrap">Collapse sidebar</span>
            </>
          )}
        </button>
      </div>
    </motion.aside>
  );
}
