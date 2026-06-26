"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  X, 
  Briefcase, 
  Users, 
  Sparkles, 
  LayoutDashboard, 
  Kanban, 
  GraduationCap, 
  BarChart3, 
  Settings, 
  Plus, 
  FileText,
  Eye
} from "lucide-react";
import { useLaunchpadStore } from "@/store/useLaunchpadStore";
import { useCommandPalette } from "@/store/useCommandPaletteStore";
import Fuse from "fuse.js";

interface CommandItem {
  type: "application" | "contact" | "action" | "navigation";
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  icon?: any;
  logoColor?: string;
  action: () => void;
}

export default function CommandPalette() {
  const { isOpen, query, close, setQuery } = useCommandPalette();
  const { applications, contacts } = useLaunchpadStore();
  
  const [mounted, setMounted] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Mount logic
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  // Keyboard shortcut listener for opening
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const { open, isOpen: currentlyOpen, close: closePalette } = useCommandPalette.getState();
        if (currentlyOpen) {
          closePalette();
        } else {
          open();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Save/Restore focus & auto focus input
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement;
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      setSelectedIndex(0);
    } else {
      previousFocusRef.current?.focus();
    }
  }, [isOpen]);

  // Navigate actions
  const navigateTo = (path: string) => {
    close();
    window.location.href = path;
  };

  // Compile list of Navigation items
  const navigationItems: CommandItem[] = [
    { type: "navigation", id: "nav-dash", title: "Dashboard", subtitle: "Navigate to today overview", icon: LayoutDashboard, action: () => navigateTo("/dashboard") },
    { type: "navigation", id: "nav-pipe", title: "Pipeline (Kanban)", subtitle: "Navigate to job boards", icon: Kanban, action: () => navigateTo("/pipeline") },
    { type: "navigation", id: "nav-cont", title: "Contacts CRM", subtitle: "Navigate to network directory", icon: Users, action: () => navigateTo("/contacts") },
    { type: "navigation", id: "nav-prep", title: "Interview Prep", subtitle: "Navigate to question bank", icon: GraduationCap, action: () => navigateTo("/prep") },
    { type: "navigation", id: "nav-anal", title: "Analytics", subtitle: "Navigate to performance reports", icon: BarChart3, action: () => navigateTo("/analytics") },
    { type: "navigation", id: "nav-sett", title: "Settings", subtitle: "Modify account preferences", icon: Settings, action: () => alert("Settings modal is not active yet.") }
  ];

  // Compile list of Quick Actions
  const quickActions: CommandItem[] = [
    { type: "action", id: "act-add", title: "Add new application", subtitle: "Create job card", badge: "⌘N", icon: Plus, action: () => navigateTo("/pipeline?add=true") },
    { type: "action", id: "act-kanban", title: "Switch to Kanban view", subtitle: "Toggle column board", icon: Kanban, action: () => navigateTo("/pipeline?view=kanban") },
    { type: "action", id: "act-list", title: "Switch to List view", subtitle: "Toggle dense table", icon: ListIcon, action: () => navigateTo("/pipeline?view=list") },
    { type: "action", id: "act-analytics", title: "Open analytics", subtitle: "View metrics and ratios", icon: BarChart3, action: () => navigateTo("/analytics") },
    { type: "action", id: "act-export", title: "Export data", subtitle: "Compile PDF Summary Dossier", icon: FileText, action: () => navigateTo("/analytics") }
  ];

  // Fuzzy match setup
  const appSearchItems = applications.map(app => ({
    type: "application" as const,
    id: app.id,
    title: app.companyName,
    subtitle: app.roleTitle,
    badge: app.stage,
    logoColor: app.logoColor || "bg-indigo-600 text-white",
    action: () => navigateTo(`/pipeline?appId=${app.id}`)
  }));

  const contactSearchItems = contacts.map(c => ({
    type: "contact" as const,
    id: c.id,
    title: c.name,
    subtitle: c.role ? `${c.role} @ ${c.companyName}` : c.companyName,
    badge: "Contact",
    action: () => navigateTo(`/contacts?contactId=${c.id}`)
  }));

  // Build Results List
  let results: { section: string; items: CommandItem[] }[] = [];
  let flatItemsList: CommandItem[] = [];

  if (!query.trim()) {
    // Show 5 recent applications + quick actions
    const recentApps = appSearchItems.slice(0, 5);
    results = [
      { section: "📁 Recent Applications", items: recentApps },
      { section: "⚡ Quick Actions", items: quickActions }
    ];
    flatItemsList = [...recentApps, ...quickActions];
  } else {
    // Fuzzy search using Fuse.js
    const searchPool = [...appSearchItems, ...contactSearchItems, ...navigationItems, ...quickActions];
    const fuse = new Fuse(searchPool, {
      keys: ["title", "subtitle"],
      threshold: 0.4
    });

    const searchResults = fuse.search(query).map(r => r.item);

    const appsMatched = searchResults.filter(r => r.type === "application") as CommandItem[];
    const contactsMatched = searchResults.filter(r => r.type === "contact") as CommandItem[];
    const navMatched = searchResults.filter(r => r.type === "navigation") as CommandItem[];
    const actMatched = searchResults.filter(r => r.type === "action") as CommandItem[];

    if (appsMatched.length > 0) results.push({ section: "📁 Applications", items: appsMatched });
    if (contactsMatched.length > 0) results.push({ section: "👤 Contacts", items: contactsMatched });
    if (actMatched.length > 0) results.push({ section: "⚡ Quick Actions", items: actMatched });
    if (navMatched.length > 0) results.push({ section: "🧭 Navigate", items: navMatched });

    flatItemsList = [...appsMatched, ...contactsMatched, ...actMatched, ...navMatched];
  }

  // Keyboard navigation inside open palette
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % Math.max(flatItemsList.length, 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + flatItemsList.length) % Math.max(flatItemsList.length, 1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (flatItemsList[selectedIndex]) {
          flatItemsList[selectedIndex].action();
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, flatItemsList, selectedIndex]);

  // Scroll active item into view
  useEffect(() => {
    const activeEl = listRef.current?.querySelector("[data-active='true']");
    if (activeEl) {
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
          
          {/* Dark Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="absolute inset-0 bg-zinc-950/60 backdrop-blur-xs"
          />

          {/* Centered Panel */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden z-10 flex flex-col max-h-[70vh]"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-100 shrink-0">
              <Search className="h-4.5 w-4.5 text-zinc-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search or type a command..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                className="w-full text-sm text-zinc-900 placeholder-zinc-400 bg-transparent outline-none border-0 p-0 focus:ring-0"
              />
              
              {query && (
                <button 
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  className="p-1 rounded-full hover:bg-zinc-100 text-zinc-400 hover:text-zinc-600 transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-0.5 rounded border border-zinc-200 bg-zinc-50 px-1.5 font-mono text-[9px] font-medium text-zinc-400">
                ESC
              </kbd>
            </div>

            {/* Results list */}
            <div ref={listRef} className="flex-1 overflow-y-auto p-2 space-y-3">
              {flatItemsList.length > 0 ? (
                results.map((sect, sectIdx) => {
                  // Calculate absolute starting index for items in this section
                  let prevCount = 0;
                  for (let i = 0; i < sectIdx; i++) {
                    prevCount += results[i].items.length;
                  }

                  return (
                    <div key={sect.section} className="space-y-1">
                      <div className="px-3 py-1 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                        {sect.section}
                      </div>
                      
                      {sect.items.map((item, itemIdx) => {
                        const absoluteIndex = prevCount + itemIdx;
                        const isHighlighted = absoluteIndex === selectedIndex;
                        const Icon = item.icon || Briefcase;

                        return (
                          <div
                            key={item.id}
                            data-active={isHighlighted}
                            onClick={() => item.action()}
                            onMouseEnter={() => setSelectedIndex(absoluteIndex)}
                            className={`flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer text-xs transition-colors border-l-2 ${
                              isHighlighted 
                                ? "bg-indigo-50/70 border-indigo-600 text-indigo-950" 
                                : "border-transparent hover:bg-zinc-50 text-zinc-700"
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {item.type === "application" ? (
                                <span className={`h-6 w-6 rounded bg-zinc-100 flex items-center justify-center font-bold text-[9px] uppercase ${item.logoColor}`}>
                                  {item.title[0]}
                                </span>
                              ) : item.type === "contact" ? (
                                <span className="h-6 w-6 rounded-full bg-zinc-100 flex items-center justify-center font-bold text-[9px] text-zinc-500 uppercase">
                                  {item.title[0]}
                                </span>
                              ) : (
                                <Icon className={`h-4.5 w-4.5 shrink-0 ${isHighlighted ? "text-indigo-600" : "text-zinc-400"}`} />
                              )}
                              
                              <div className="min-w-0">
                                <p className="font-bold truncate">{item.title}</p>
                                {item.subtitle && <p className="text-[10px] text-zinc-400 font-medium truncate">{item.subtitle}</p>}
                              </div>
                            </div>

                            {item.badge && (
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0 ${
                                item.badge === "Wishlist" || item.badge === "Saved"
                                  ? "bg-purple-50 text-purple-700 border border-purple-100"
                                  : item.badge === "Applied"
                                  ? "bg-indigo-50 text-indigo-700 border border-indigo-100"
                                  : item.badge === "Phone Screen"
                                  ? "bg-blue-50 text-blue-700 border border-blue-100"
                                  : item.badge === "Interviewing" || item.badge === "Interview"
                                  ? "bg-amber-50 text-amber-700 border border-amber-100"
                                  : item.badge === "Offer"
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                  : item.badge === "Archived" || item.badge === "Rejected"
                                  ? "bg-zinc-100 text-zinc-600 border border-zinc-200"
                                  : "bg-zinc-100 text-zinc-700"
                              }`}>
                                {item.badge}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })
              ) : (
                <div className="py-12 text-center text-zinc-400 text-xs">
                  No matching results found for "{query}"
                </div>
              )}
            </div>

            {/* Sticky Footer */}
            <div className="px-4 py-2 bg-zinc-50 border-t border-zinc-150 flex items-center justify-between text-[10px] text-zinc-400 font-medium shrink-0">
              <div className="flex gap-4">
                <span><kbd className="border border-zinc-200 bg-white px-1 py-0.5 rounded">↑↓</kbd> Navigate</span>
                <span><kbd className="border border-zinc-200 bg-white px-1 py-0.5 rounded">Enter</kbd> Select</span>
                <span><kbd className="border border-zinc-200 bg-white px-1 py-0.5 rounded">ESC</kbd> Close</span>
              </div>
              <span className="font-semibold text-zinc-400">Launchpad Search</span>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

// Simple internal list icon helper
function ListIcon(props: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <line x1="8" y1="6" x2="21" y2="6"></line>
      <line x1="8" y1="12" x2="21" y2="12"></line>
      <line x1="8" y1="18" x2="21" y2="18"></line>
      <line x1="3" y1="6" x2="3.01" y2="6"></line>
      <line x1="3" y1="12" x2="3.01" y2="12"></line>
      <line x1="3" y1="18" x2="3.01" y2="18"></line>
    </svg>
  );
}
