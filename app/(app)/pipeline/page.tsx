"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  DndContext, 
  DragEndEvent, 
  useSensor, 
  useSensors, 
  PointerSensor, 
  KeyboardSensor,
  useDroppable,
  DragOverlay
} from "@dnd-kit/core";
import { 
  sortableKeyboardCoordinates, 
  useSortable,
  SortableContext,
  rectSortingStrategy
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Rocket, 
  LayoutDashboard, 
  Kanban, 
  Users, 
  GraduationCap, 
  BarChart3, 
  Settings, 
  HelpCircle, 
  SlidersHorizontal, 
  ArrowUpDown, 
  Plus, 
  Check, 
  Clock, 
  X, 
  Search, 
  Filter, 
  MoreVertical, 
  Calendar,
  ExternalLink,
  MessageSquare,
  Sparkles,
  ChevronDown,
  ChevronUp,
  FileText,
  AlertCircle
} from "lucide-react";
import { useLaunchpadStore, Application } from "@/store/useLaunchpadStore";
import AddApplicationModal from "@/components/AddApplicationModal";
import { useCommandPalette } from "@/store/useCommandPaletteStore";

// Columns configuration
const COLUMNS: { id: Application["stage"]; label: string; color: string; dotColor: string }[] = [
  { id: "Wishlist", label: "Saved", color: "border-t-purple-500 bg-purple-500/5 text-purple-700", dotColor: "bg-purple-500" },
  { id: "Applied", label: "Applied", color: "border-t-indigo-500 bg-indigo-500/5 text-indigo-700", dotColor: "bg-indigo-500" },
  { id: "Phone Screen", label: "Phone Screen", color: "border-t-blue-500 bg-blue-500/5 text-blue-700", dotColor: "bg-blue-500" },
  { id: "Interviewing", label: "Interview", color: "border-t-amber-500 bg-amber-500/5 text-amber-700", dotColor: "bg-amber-500" },
  { id: "Offer", label: "Offer", color: "border-t-emerald-500 bg-emerald-500/5 text-emerald-700", dotColor: "bg-emerald-500" },
  { id: "Archived", label: "Rejected", color: "border-t-zinc-400 bg-zinc-400/5 text-zinc-600", dotColor: "bg-zinc-400" }
];

export default function PipelinePage() {
  const { applications, moveApplication, addApplication, contacts } = useLaunchpadStore();
  const { open: openCommandPalette } = useCommandPalette();
  
  // Modal states
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalAppId, setEditModalAppId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Navigation & Views
  const [activeNav, setActiveNav] = useState("pipeline");
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  
  // Search & Filters State
  const [searchTerm, setSearchTerm] = useState("");
  const [celebrationMessage, setCelebrationMessage] = useState(false);
  const prevAppsRef = useRef<Application[]>([]);

  useEffect(() => {
    const prevApps = prevAppsRef.current;
    if (prevApps.length > 0) {
      applications.forEach(app => {
        const prevApp = prevApps.find(a => a.id === app.id);
        if (prevApp && prevApp.stage !== "Offer" && app.stage === "Offer") {
          import("canvas-confetti").then((m) => {
            const confetti = m.default;
            confetti({
              particleCount: 180,
              spread: 100,
              origin: { y: 0.5 }
            });
          });
          setCelebrationMessage(true);
          setTimeout(() => setCelebrationMessage(false), 2500);
        }
      });
    }
    prevAppsRef.current = applications;
  }, [applications]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [selectedStages, setSelectedStages] = useState<Application["stage"][]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [nudgeOnly, setNudgeOnly] = useState(false);

  // Sorting
  const [sortBy, setSortBy] = useState<"date" | "company" | "salary">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Selection & Details Drawer
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"overview" | "notes" | "contacts">("overview");
  const [bulkSelected, setBulkSelected] = useState<string[]>([]);


  // Toast System
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // DND Kit Sensors
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const view = params.get("view");
      if (view === "kanban" || view === "list") {
        setViewMode(view);
      }
      if (params.get("add") === "true") {
        setAddModalOpen(true);
      }
      const appId = params.get("appId");
      if (appId) {
        setSelectedAppId(appId);
        setDetailDrawerOpen(true);
      }

      // Clear layout triggers to keep URL clean
      if (view || params.get("add") || appId) {
        let cleanSearch = window.location.search;
        cleanSearch = cleanSearch.replace(/[?&]add=true/, "").replace(/[?&]view=[^&]+/, "").replace(/[?&]appId=[^&]+/, "");
        if (cleanSearch.startsWith("&")) {
          cleanSearch = "?" + cleanSearch.slice(1);
        }
        const newUrl = window.location.pathname + cleanSearch;
        window.history.replaceState({}, "", newUrl);
      }
    }
  }, [applications]);

  // Drag End Handler
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const appId = active.id as string;
    const newStage = over.id as Application["stage"];

    // Find current stage
    const currentApp = applications.find(a => a.id === appId);
    if (currentApp && currentApp.stage !== newStage) {
      moveApplication(appId, newStage);
      showToast(`Moved ${currentApp.companyName} to ${newStage} stage`);
    }
  };

  // Filtered and Sorted Applications
  const filteredApps = applications.filter(app => {
    const matchesSearch = 
      app.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.roleTitle.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStage = selectedStages.length === 0 || selectedStages.includes(app.stage);
    const matchesLoc = selectedLocations.length === 0 || selectedLocations.includes(app.location);
    const matchesNudge = !nudgeOnly || app.nudgeActive;

    return matchesSearch && matchesStage && matchesLoc && matchesNudge;
  });

  const sortedApps = [...filteredApps].sort((a, b) => {
    let valA = a.dateApplied;
    let valB = b.dateApplied;
    if (sortBy === "company") {
      valA = a.companyName;
      valB = b.companyName;
    } else if (sortBy === "salary") {
      valA = a.salary;
      valB = b.salary;
    }

    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const selectedAppDetails = applications.find(a => a.id === selectedAppId);

  const handleCardClick = (id: string) => {
    setSelectedAppId(id);
    setDetailDrawerOpen(true);
  };

  const handleStageSelectToggle = (stage: Application["stage"]) => {
    setSelectedStages(prev => 
      prev.includes(stage) ? prev.filter(s => s !== stage) : [...prev, stage]
    );
  };

  const handleLocationSelectToggle = (loc: string) => {
    setSelectedLocations(prev => 
      prev.includes(loc) ? prev.filter(l => l !== loc) : [...prev, loc]
    );
  };

  const handleBulkSelectToggle = (id: string) => {
    setBulkSelected(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAllToggle = () => {
    if (bulkSelected.length === filteredApps.length) {
      setBulkSelected([]);
    } else {
      setBulkSelected(filteredApps.map(a => a.id));
    }
  };

  const handleQuickAddStage = (stage: Application["stage"]) => {
    addApplication({
      companyName: "New Company",
      roleTitle: "Product Designer",
      stage,
      dateApplied: new Date().toISOString().split("T")[0],
      salary: "$150,000",
      location: "Remote",
      notes: "Quick draft application.",
      nudgeActive: false,
      logoColor: "bg-purple-600 text-white"
    });
    showToast(`Added blank application to ${stage}`);
  };

  return (
    <div className="w-full h-full flex flex-col bg-transparent">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 right-6 bg-zinc-950 text-white text-xs font-semibold px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 z-50 border border-zinc-800"
          >
            <Check className="h-4 w-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-1 relative overflow-hidden">
        
        {/* MAIN CONTAINER */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          
          {/* TOP BAR */}
          <header className="bg-white border-b border-zinc-200 px-6 py-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between z-10">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-zinc-900">Pipeline</h1>
                <span className="rounded-full bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  {applications.filter(a => a.stage !== "Archived").length} active apps
                </span>
              </div>
              <p className="text-xs text-zinc-500 mt-1">Manage and update your applications status</p>
            </div>

            <div className="flex items-center gap-3 self-end sm:self-center">
              
              {/* Search */}
              <div className="relative max-w-xs">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
                <input 
                  type="text" 
                  placeholder="Search pipeline..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-3 py-1.5 w-44 focus:w-56 bg-zinc-50 border border-zinc-200 rounded-lg text-xs transition-all focus:bg-white outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              {/* View Toggle */}
              <div className="flex border border-zinc-200 rounded-lg p-0.5 bg-zinc-50">
                <button 
                  onClick={() => setViewMode("kanban")}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 ${
                    viewMode === "kanban" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  <Kanban className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Kanban</span>
                </button>
                <button 
                  onClick={() => setViewMode("list")}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 ${
                    viewMode === "list" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Table</span>
                </button>
              </div>

              {/* Filter Action */}
              <button 
                onClick={() => setFilterDrawerOpen(true)}
                className="flex items-center gap-1.5 border border-zinc-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
              >
                <Filter className="h-3.5 w-3.5" />
                <span>Filters</span>
                {(selectedStages.length > 0 || selectedLocations.length > 0 || nudgeOnly) && (
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                )}
              </button>

              {/* Sort Action */}
              <div className="relative">
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="appearance-none border border-zinc-200 rounded-lg pl-3 pr-8 py-1.5 text-xs font-semibold text-zinc-600 bg-white hover:bg-zinc-50 outline-none"
                >
                  <option value="date">Sort: Date Applied</option>
                  <option value="company">Sort: Company</option>
                  <option value="salary">Sort: Salary</option>
                </select>
                <ChevronDown className="absolute right-2.5 top-2.5 h-3.5 w-3.5 text-zinc-400 pointer-events-none" />
              </div>

              {/* Add Application Button */}
              <button 
                onClick={() => { setEditModalAppId(null); setAddModalOpen(true); }}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-3 py-1.5 text-xs font-semibold shadow-sm transition-all"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Application</span>
              </button>

            </div>
          </header>

          {/* PIPELINE KANBAN VIEW */}
          {!mounted ? (
            <div className="flex-1 overflow-x-auto p-6 space-y-6">
              <div className="flex gap-5 pb-8 min-h-full items-stretch animate-pulse">
                {COLUMNS.map(col => (
                  <div key={col.id} className="w-72 shrink-0 bg-white border border-zinc-200/50 rounded-2xl p-4 space-y-4">
                    <div className="h-6 w-24 bg-zinc-200 rounded" />
                    <div className="h-28 bg-zinc-100 rounded-xl" />
                    <div className="h-28 bg-zinc-100 rounded-xl" />
                  </div>
                ))}
              </div>
            </div>
          ) : viewMode === "kanban" ? (
            <div className="flex-1 overflow-x-auto p-6">
              <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
                <div className="flex gap-5 pb-8 min-h-full items-stretch select-none">
                  {COLUMNS.map(col => {
                    const colApps = sortedApps.filter(app => app.stage === col.id);
                    return (
                      <KanbanColumn 
                        key={col.id}
                        stage={col.id}
                        label={col.label}
                        dotColor={col.dotColor}
                        borderColors={col.color}
                        apps={colApps}
                        onCardClick={handleCardClick}
                        onQuickAdd={() => handleQuickAddStage(col.id)}
                      />
                    );
                  })}
                </div>
              </DndContext>
            </div>
          ) : (
            
            /* PIPELINE LIST/TABLE VIEW */
            <div className="flex-1 overflow-auto p-6 bg-white">
              <div className="min-w-full inline-block align-middle">
                <table className="min-w-full divide-y divide-zinc-200">
                  <thead>
                    <tr className="text-left text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                      <th className="py-3 px-4">
                        <input 
                          type="checkbox" 
                          checked={bulkSelected.length === filteredApps.length && filteredApps.length > 0}
                          onChange={handleSelectAllToggle}
                          className="rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                        />
                      </th>
                      <th className="py-3 px-4">Company</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Stage</th>
                      <th className="py-3 px-4">Date Applied</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Salary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 text-xs">
                    {sortedApps.map(app => {
                      const isSelected = bulkSelected.includes(app.id);
                      return (
                        <tr 
                          key={app.id} 
                          className={`hover:bg-indigo-50/30 cursor-pointer transition-colors ${
                            isSelected ? "bg-indigo-50/20" : ""
                          }`}
                        >
                          <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                            <input 
                              type="checkbox" 
                              checked={isSelected}
                              onChange={() => handleBulkSelectToggle(app.id)}
                              className="rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                            />
                          </td>
                          <td 
                            onClick={() => handleCardClick(app.id)}
                            className="py-3 px-4 font-bold text-zinc-950 flex items-center gap-2"
                          >
                            <span className="h-6 w-6 rounded bg-zinc-100 flex items-center justify-center text-[10px] text-zinc-500">
                              {app.companyName[0]}
                            </span>
                            {app.companyName}
                          </td>
                          <td onClick={() => handleCardClick(app.id)} className="py-3 px-4 text-zinc-600 font-medium">{app.roleTitle}</td>
                          <td onClick={() => handleCardClick(app.id)} className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              app.stage === "Offer" 
                                ? "bg-emerald-50 text-emerald-700" 
                                : app.stage === "Interviewing" 
                                ? "bg-amber-50 text-amber-700" 
                                : app.stage === "Phone Screen" 
                                ? "bg-blue-50 text-blue-700" 
                                : app.stage === "Applied" 
                                ? "bg-indigo-50 text-indigo-700" 
                                : app.stage === "Wishlist" 
                                ? "bg-purple-50 text-purple-700" 
                                : "bg-zinc-100 text-zinc-600"
                            }`}>
                              {app.stage === "Wishlist" ? "Saved" : app.stage === "Interviewing" ? "Interview" : app.stage === "Archived" ? "Rejected" : app.stage}
                            </span>
                          </td>
                          <td onClick={() => handleCardClick(app.id)} className="py-3 px-4 text-zinc-500">{app.dateApplied}</td>
                          <td onClick={() => handleCardClick(app.id)} className="py-3 px-4 text-zinc-500">{app.location}</td>
                          <td onClick={() => handleCardClick(app.id)} className="py-3 px-4 text-zinc-700 font-bold">{app.salary}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* FLOATING ACTION BAR FOR BULK ACTIONS */}
          {bulkSelected.length > 0 && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-zinc-950 text-white rounded-xl shadow-2xl px-5 py-3 flex items-center gap-4 z-40 border border-zinc-800 text-xs">
              <span className="font-semibold text-indigo-400">{bulkSelected.length} apps selected</span>
              <div className="h-4 w-[1px] bg-zinc-800" />
              <button 
                onClick={() => {
                  bulkSelected.forEach(id => moveApplication(id, "Archived"));
                  setBulkSelected([]);
                  showToast("Archived selected applications");
                }}
                className="hover:text-rose-400 transition-colors"
              >
                Bulk Reject
              </button>
              <button 
                onClick={() => {
                  bulkSelected.forEach(id => moveApplication(id, "Offer"));
                  setBulkSelected([]);
                  showToast("Moved selected apps to Offer");
                }}
                className="hover:text-emerald-400 transition-colors"
              >
                Mark as Offer
              </button>
              <button 
                onClick={() => setBulkSelected([])}
                className="text-zinc-500 hover:text-white transition-colors"
              >
                Deselect
              </button>
            </div>
          )}

        </div>

        {/* FILTER DRAWER (opens from right) */}
        <AnimatePresence>
          {filterDrawerOpen && (
            <>
              {/* Backdrop */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setFilterDrawerOpen(false)}
                className="fixed inset-0 bg-black z-40"
              />
              
              {/* Drawer Container */}
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "tween", duration: 0.25 }}
                className="fixed top-0 right-0 h-full w-full max-w-sm bg-white border-l border-zinc-200 shadow-2xl z-50 p-6 flex flex-col"
              >
                <div className="flex justify-between items-center border-b border-zinc-100 pb-4 mb-6">
                  <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider">Filters</h3>
                  <button onClick={() => setFilterDrawerOpen(false)} className="p-1 rounded-full hover:bg-zinc-100 text-zinc-400">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-6 text-xs">
                  
                  {/* Stages Filter */}
                  <div>
                    <h4 className="font-bold text-zinc-400 uppercase tracking-wider mb-2">Stage Status</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {COLUMNS.map(col => {
                        const isSelected = selectedStages.includes(col.id);
                        return (
                          <button
                            key={col.id}
                            onClick={() => handleStageSelectToggle(col.id)}
                            className={`px-3 py-2 rounded-lg border text-left font-medium transition-all ${
                              isSelected 
                                ? "border-indigo-600 bg-indigo-50/20 text-indigo-700 font-bold" 
                                : "border-zinc-200 text-zinc-600 hover:border-zinc-300"
                            }`}
                          >
                            {col.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Location Filter */}
                  <div>
                    <h4 className="font-bold text-zinc-400 uppercase tracking-wider mb-2">Workplace Policy</h4>
                    <div className="space-y-2">
                      {["Remote", "Hybrid", "Onsite"].map(loc => {
                        const isSelected = selectedLocations.includes(loc);
                        return (
                          <label key={loc} className="flex items-center gap-3 font-semibold text-zinc-700 cursor-pointer">
                            <input 
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleLocationSelectToggle(loc)}
                              className="rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                            />
                            <span>{loc}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Nudge Filter */}
                  <div className="pt-4 border-t border-zinc-100">
                    <label className="flex items-center gap-3 font-bold text-zinc-800 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={nudgeOnly}
                        onChange={(e) => setNudgeOnly(e.target.checked)}
                        className="rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                      />
                      <span>Nudges Only (needs attention)</span>
                    </label>
                  </div>

                </div>

                <div className="border-t border-zinc-100 pt-4 flex gap-3">
                  <button 
                    onClick={() => {
                      setSelectedStages([]);
                      setSelectedLocations([]);
                      setNudgeOnly(false);
                      setFilterDrawerOpen(false);
                      showToast("Filters cleared");
                    }}
                    className="flex-1 py-2 text-center rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
                  >
                    Clear Filters
                  </button>
                  <button 
                    onClick={() => setFilterDrawerOpen(false)}
                    className="flex-1 py-2 text-center rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                  >
                    Apply Filters
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* APPLICATION DETAIL DRAWER */}
        <AnimatePresence>
          {detailDrawerOpen && selectedAppDetails && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setDetailDrawerOpen(false)}
                className="fixed inset-0 bg-black/40 z-40"
              />
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "tween", duration: 0.25 }}
                className="fixed top-0 right-0 h-full w-full max-w-md bg-white border-l border-zinc-200 shadow-2xl z-50 p-6 flex flex-col"
              >
                {/* Header */}
                <div className="flex justify-between items-start border-b border-zinc-100 pb-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-indigo-50 text-indigo-600 font-bold flex items-center justify-center rounded-xl border border-indigo-100">
                      {selectedAppDetails.companyName[0]}
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-zinc-950">{selectedAppDetails.companyName}</h3>
                      <p className="text-xs text-zinc-500">{selectedAppDetails.roleTitle}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => {
                        setEditModalAppId(selectedAppId);
                        setAddModalOpen(true);
                      }}
                      className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-500 hover:text-indigo-600 transition-colors"
                      title="Edit application details"
                    >
                      <Settings className="h-4.5 w-4.5" />
                    </button>
                    <button onClick={() => setDetailDrawerOpen(false)} className="p-1 rounded-full hover:bg-zinc-100 text-zinc-400">
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Sub-tabs selector */}
                <div className="flex border-b border-zinc-150 mb-6 text-xs font-semibold text-zinc-400 gap-6">
                  <button 
                    onClick={() => setDrawerTab("overview")}
                    className={`pb-2.5 transition-colors ${drawerTab === "overview" ? "border-b-2 border-indigo-600 text-zinc-950" : "hover:text-zinc-800"}`}
                  >
                    Overview
                  </button>
                  <button 
                    onClick={() => setDrawerTab("notes")}
                    className={`pb-2.5 transition-colors ${drawerTab === "notes" ? "border-b-2 border-indigo-600 text-zinc-950" : "hover:text-zinc-800"}`}
                  >
                    Notes
                  </button>
                  <button 
                    onClick={() => setDrawerTab("contacts")}
                    className={`pb-2.5 transition-colors ${drawerTab === "contacts" ? "border-b-2 border-indigo-600 text-zinc-950" : "hover:text-zinc-800"}`}
                  >
                    Contacts
                  </button>
                </div>

                {/* Tab content */}
                <div className="flex-1 overflow-y-auto text-xs space-y-4">
                  {drawerTab === "overview" && (
                    <div className="space-y-4">
                      <div>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Salary Range</span>
                        <p className="font-bold text-zinc-900 mt-0.5">{selectedAppDetails.salary}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Location</span>
                        <p className="font-semibold text-zinc-800 mt-0.5">{selectedAppDetails.location}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Date Applied</span>
                        <p className="font-semibold text-zinc-800 mt-0.5">{selectedAppDetails.dateApplied}</p>
                      </div>
                      {selectedAppDetails.nudgeActive && (
                        <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-3 flex items-start gap-2.5 mt-2">
                          <AlertCircle className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                          <div>
                            <h4 className="font-bold text-indigo-900">Follow-up due</h4>
                            <p className="text-[11px] text-indigo-700 mt-0.5">Keep recruiter communication warm. Log updates once complete.</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {drawerTab === "notes" && (
                    <div className="space-y-3">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Rich Text Editor Draft</span>
                      <textarea
                        value={selectedAppDetails.notes}
                        readOnly
                        rows={8}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-zinc-700 leading-relaxed"
                      />
                    </div>
                  )}

                  {drawerTab === "contacts" && (
                    <div className="space-y-3">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Linked Contacts</span>
                      {contacts.filter(c => c.companyName === selectedAppDetails.companyName).map(c => (
                        <div key={c.id} className="border border-zinc-150 rounded-lg p-3">
                          <h4 className="font-bold text-zinc-900">{c.name}</h4>
                          <p className="text-[10px] text-zinc-500">{c.role}</p>
                          <a href={`mailto:${c.email}`} className="text-[10px] text-indigo-600 font-semibold hover:underline block mt-2">{c.email}</a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border-t border-zinc-100 pt-4 flex gap-3">
                  <button 
                    onClick={() => {
                      moveApplication(selectedAppDetails.id, "Archived");
                      setDetailDrawerOpen(false);
                      showToast(`Archived ${selectedAppDetails.companyName}`);
                    }}
                    className="flex-1 py-2 text-center rounded-lg border border-zinc-200 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    Reject Card
                  </button>
                  <button 
                    onClick={() => {
                      moveApplication(selectedAppDetails.id, "Offer");
                      setDetailDrawerOpen(false);
                      showToast(`Moved ${selectedAppDetails.companyName} to Offer`);
                    }}
                    className="flex-1 py-2 text-center rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                  >
                    Mark as Offer
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Add/Edit Application Modal */}
        <AddApplicationModal 
          isOpen={addModalOpen}
          onClose={() => { setAddModalOpen(false); setEditModalAppId(null); }}
          editAppId={editModalAppId}
        />

        <AnimatePresence>
          {celebrationMessage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/80 text-white p-6 backdrop-blur-xs"
            >
              <motion.div
                initial={{ scale: 0.8, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.8, y: 20 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="text-center max-w-sm bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-2xl flex flex-col items-center"
              >
                <motion.div
                  animate={{ rotate: [0, 15, -15, 15, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 1 }}
                  className="text-7xl mb-4"
                >
                  🎉
                </motion.div>
                <h2 className="text-2xl font-extrabold tracking-tight text-white">Congratulations! 🎉</h2>
                <p className="text-xs text-zinc-400 mt-2">Your hard work paid off. Best of luck on this new chapter!</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}

// Kanban Column Component
interface KanbanColumnProps {
  stage: Application["stage"];
  label: string;
  dotColor: string;
  borderColors: string;
  apps: Application[];
  onCardClick: (id: string) => void;
  onQuickAdd: () => void;
}

function KanbanColumn({ stage, label, dotColor, borderColors, apps, onCardClick, onQuickAdd }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });

  return (
    <div 
      ref={setNodeRef}
      className={`w-72 flex-shrink-0 flex flex-col border-t-4 ${borderColors} rounded-xl p-3 border border-zinc-200 shadow-sm transition-all duration-200 ${
        isOver ? "bg-indigo-50/20 scale-[1.01]" : ""
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${dotColor}`} />
          <span className="text-xs font-bold text-zinc-800 uppercase tracking-wider">{label}</span>
          <span className="bg-zinc-200/50 text-zinc-600 rounded-full px-1.5 py-0.5 text-[10px] font-bold">
            {apps.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={onQuickAdd}
            className="p-1 rounded hover:bg-zinc-150 text-zinc-400 hover:text-zinc-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto">
        <SortableContext items={apps.map(a => a.id)} strategy={rectSortingStrategy}>
          {apps.length > 0 ? (
            apps.map(app => (
              <SortableCard 
                key={app.id}
                app={app}
                onCardClick={onCardClick}
              />
            ))
          ) : (
            <div className="h-32 border-2 border-dashed border-zinc-200/80 rounded-xl flex items-center justify-center text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-zinc-50/30">
              Drop here
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  );
}

// Sortable Card Component
interface SortableCardProps {
  app: Application;
  onCardClick: (id: string) => void;
}

function SortableCard({ app, onCardClick }: SortableCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: app.id
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1
  };

  return (
    <div 
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onCardClick(app.id)}
      className={`rounded-xl border border-zinc-200 bg-white p-3.5 shadow-sm transition-all hover:shadow-md hover:border-indigo-200 hover:-translate-y-0.5 cursor-grab active:cursor-grabbing select-none ${
        isDragging ? "shadow-xl border-indigo-400 rotate-1" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-2.5">
          <div className="h-8 w-8 rounded bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-indigo-600 text-xs shrink-0 mt-0.5">
            {app.companyName[0]}
          </div>
          <div>
            <h4 className="text-xs font-bold text-zinc-950 tracking-tight leading-tight">{app.companyName}</h4>
            <p className="text-[10px] text-zinc-500 mt-0.5">{app.roleTitle}</p>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-[9px] text-zinc-400 font-medium">
        <span className="rounded bg-zinc-100 px-1 py-0.5 text-zinc-500 font-semibold">{app.location}</span>
        <span className="text-zinc-600 font-bold">{app.salary}</span>
      </div>

      {app.nudgeActive && (
        <div className="mt-2.5 inline-flex items-center gap-1 text-[9px] font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
          <Clock className="h-2.5 w-2.5" /> Follow up due
        </div>
      )}
    </div>
  );
}
