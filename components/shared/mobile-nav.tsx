"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, 
  Kanban, 
  Users, 
  GraduationCap, 
  MoreHorizontal 
} from "lucide-react";
import { useLaunchpadStore } from "@/store/useLaunchpadStore";

export default function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { applications } = useLaunchpadStore();

  const tabs = [
    { id: "dashboard", label: "Today", icon: LayoutDashboard, path: "/dashboard" },
    { id: "pipeline", label: "Pipeline", icon: Kanban, path: "/pipeline", badge: applications.length },
    { id: "contacts", label: "Contacts", icon: Users, path: "/contacts" },
    { id: "prep", label: "Prep", icon: GraduationCap, path: "/prep" },
    { id: "settings", label: "More", icon: MoreHorizontal, path: "/settings" }
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-zinc-200 flex items-center justify-around z-40">
      {tabs.map(tab => {
        const Icon = tab.icon;
        const isActive = pathname === tab.path || pathname?.startsWith(tab.path + "/");
        return (
          <button
            key={tab.id}
            onClick={() => router.push(tab.path)}
            className={`flex flex-col items-center gap-1 py-1 relative cursor-pointer ${
              isActive ? "text-indigo-600 font-semibold" : "text-zinc-400 hover:text-zinc-700"
            }`}
          >
            <div className="relative">
              <Icon className="h-5 w-5" />
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className="absolute -top-1.5 -right-1.5 h-4 min-w-4 rounded-full bg-rose-500 text-white text-[8px] font-bold flex items-center justify-center px-1">
                  {tab.badge}
                </span>
              )}
            </div>
            <span className="text-[10px]">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
