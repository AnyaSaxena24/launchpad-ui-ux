"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { 
  Rocket, 
  LayoutDashboard, 
  Kanban, 
  Users, 
  GraduationCap, 
  BarChart3, 
  Settings, 
  HelpCircle, 
  Download, 
  Bell, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight, 
  Check, 
  Calendar, 
  Plus, 
  Briefcase, 
  Trash2,
  Menu,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  FolderMinus,
  MessageSquare,
  Sparkles,
  X,
  Search
} from "lucide-react";
import { useLaunchpadStore, Application } from "@/store/useLaunchpadStore";
import { useCommandPalette } from "@/store/useCommandPaletteStore";

// Number Counter Animation Helper
function AnimatedCounter({ value, duration = 0.5 }: { value: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (start === end) {
      setCount(end);
      return;
    }

    const totalMiliseconds = duration * 1000;
    const incrementTime = Math.abs(Math.floor(totalMiliseconds / end));
    
    const timer = setInterval(() => {
      start += 1;
      setCount(start);
      if (start >= end) {
        clearInterval(timer);
      }
    }, Math.max(incrementTime, 10));

    return () => clearInterval(timer);
  }, [value, duration]);

  return <span>{count}</span>;
}

export default function DashboardPage() {
  const { 
    user, 
    applications, 
    contacts, 
    activities, 
    notifications,
    dismissNudge,
    snoozeNudge,
    addApplication,
    clearAllData
  } = useLaunchpadStore();

  const { open: openCommandPalette } = useCommandPalette();

  const [isLoading, setIsLoading] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [activeNav, setActiveNav] = useState("dashboard");
  const [notifCenterOpen, setNotifCenterOpen] = useState(false);
  const [checkedNudges, setCheckedNudges] = useState<string[]>([]);
  const [activityModalOpen, setActivityModalOpen] = useState(false);
  
  // Greeting state
  const [greeting, setGreeting] = useState("Good morning");

  useEffect(() => {
    // Simulate initial load skeleton delay
    const timer = setTimeout(() => setIsLoading(false), 800);
    
    // Time-aware greeting
    const hour = new Date().getHours();
    if (hour >= 12 && hour < 17) {
      setGreeting("Good afternoon");
    } else if (hour >= 17 || hour < 4) {
      setGreeting("Good evening");
    }
    
    return () => clearTimeout(timer);
  }, []);

  // Filter application states
  const activeApps = applications.filter(app => app.stage !== "Archived");
  const upcomingInterviews = applications.filter(app => app.interviewDate);
  const nudges = applications.filter(app => app.nudgeActive);

  // Compute Stats
  const totalAppsCount = applications.length;
  const activeThisWeek = activeApps.length;
  // Let's say response rate is % of apps that progressed past 'Applied' or 'Wishlist'
  const respondedApps = applications.filter(app => app.stage !== "Applied" && app.stage !== "Wishlist");
  const responseRate = totalAppsCount > 0 ? Math.round((respondedApps.length / totalAppsCount) * 100) : 0;
  const interviewsCount = upcomingInterviews.length;

  const handleMarkFollowedUp = (id: string) => {
    setCheckedNudges(prev => [...prev, id]);
    setTimeout(() => {
      dismissNudge(id);
      setCheckedNudges(prev => prev.filter(item => item !== id));
    }, 600);
  };

  const handleQuickAdd = () => {
    addApplication({
      companyName: "Google",
      roleTitle: "Staff UX Researcher",
      stage: "Applied",
      dateApplied: new Date().toISOString().split("T")[0],
      salary: "$195,000",
      location: "Onsite (Mountain View)",
      notes: "Direct application via portal.",
      nudgeActive: true,
      nudgeMessage: "Applied just now · Follow up in 7 days",
      logoColor: "bg-blue-500 text-white"
    });
  };

  return (
    <div className="w-full h-full flex flex-col">
      {/* Top Banner Toggler to Clear / Restore Data for testing */}
      <div className="bg-zinc-900 text-zinc-400 text-xs py-1.5 px-4 flex justify-between items-center border-b border-zinc-800">
        <span>🔧 Strategic sandbox mode: Toggle dataset to verify states.</span>
        <div className="flex gap-4">
          <button 
            onClick={handleQuickAdd} 
            className="text-white hover:underline flex items-center gap-1"
          >
            <Plus className="h-3 w-3" /> Add Dummy Application
          </button>
          <button 
            onClick={clearAllData} 
            className="text-rose-400 hover:text-rose-300 hover:underline flex items-center gap-1"
          >
            <Trash2 className="h-3 w-3" /> Reset / Empty State
          </button>
        </div>
      </div>

      <div className="flex flex-1 relative overflow-hidden">
        {/* CENTER CONTENT */}
        <div className="flex-1 min-w-0 flex flex-col overflow-y-auto pb-8">
          
          {/* Header */}
          <header className="h-16 bg-white border-b border-zinc-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30">
            <div>
              <h1 className="text-lg font-bold text-zinc-950">{greeting}, {user.name}</h1>
              <p className="text-xs text-zinc-500">Thursday, June 26 · Week 3 of search</p>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Notification Center Trigger */}
              <div className="relative">
                <button 
                  onClick={() => setNotifCenterOpen(!notifCenterOpen)}
                  className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-500 hover:text-zinc-950 relative transition-colors"
                >
                  <Bell className="h-5 w-5" />
                  {notifications.length > 0 && (
                    <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white animate-pulse" />
                  )}
                </button>

                {/* Notifications overlay dropdown */}
                <AnimatePresence>
                  {notifCenterOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-2 w-80 rounded-xl border border-zinc-200 bg-white shadow-lg py-2 z-50"
                    >
                      <div className="px-4 py-2 border-b border-zinc-100 flex justify-between items-center">
                        <span className="text-xs font-bold text-zinc-950">Inbox</span>
                        <span className="text-[10px] text-zinc-400 uppercase">Alerts</span>
                      </div>
                      <div className="max-h-60 overflow-y-auto">
                        {notifications.length > 0 ? (
                          notifications.map(notif => (
                            <div key={notif.id} className="px-4 py-3 hover:bg-zinc-50 border-b border-zinc-50 last:border-0 text-xs">
                              <p className="font-medium text-zinc-800">{notif.message}</p>
                              <span className="text-[10px] text-zinc-400 mt-1 block">{notif.timestamp}</span>
                            </div>
                          ))
                        ) : (
                          <div className="py-6 text-center text-zinc-400 text-xs">No new notifications</div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* User Avatar */}
              <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600 border border-indigo-200">
                M
              </div>
            </div>
          </header>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
            
            {/* If loading skeleton */}
            {isLoading ? (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3 animate-pulse">
                      <div className="h-8 w-8 bg-zinc-200 rounded-lg" />
                      <div className="h-6 w-12 bg-zinc-200 rounded" />
                      <div className="h-3 w-20 bg-zinc-100 rounded" />
                    </div>
                  ))}
                </div>
                <div className="h-32 bg-white border border-zinc-200 rounded-xl animate-pulse" />
              </div>
            ) : totalAppsCount === 0 ? (
              
              /* EMPTY STATE */
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center text-center py-20 px-4 bg-white border border-zinc-200 rounded-2xl shadow-sm"
              >
                <div className="h-28 w-28 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 mb-6">
                  <Rocket className="h-16 w-16 fill-current stroke-[1.2]" />
                </div>
                <h2 className="text-xl font-bold text-zinc-950">Your search starts here</h2>
                <p className="mt-2 text-sm text-zinc-500 max-w-sm">
                  Add your first job application card to begin tracking your journey, build interview prep loops, and see conversion funnel metrics.
                </p>
                <button
                  onClick={handleQuickAdd}
                  className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 text-sm font-semibold text-white transition-all shadow-sm"
                >
                  <Plus className="h-4.5 w-4.5" /> Add your first application
                </button>
              </motion.div>

            ) : (
              
              /* POPULATED DASHBOARD */
              <div className="space-y-6">
                
                {/* 2. STATS ROW */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { title: "Total Applications", value: totalAppsCount, subtitle: "Across active pipeline", color: "bg-indigo-50 text-indigo-600", trend: "+12%", up: true },
                    { title: "Active This Week", value: activeThisWeek, subtitle: "Non-archived stages", color: "bg-blue-50 text-blue-600", trend: "+4%", up: true },
                    { title: "Response Rate", value: responseRate, unit: "%", subtitle: "Out of initial phase", color: "bg-emerald-50 text-emerald-600", trend: "+2.4%", up: true },
                    { title: "Upcoming Interviews", value: interviewsCount, subtitle: "Within next 7 days", color: "bg-amber-50 text-amber-600", trend: "Stable", up: null }
                  ].map((stat, idx) => (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                      key={stat.title}
                      className="bg-white border border-zinc-200 rounded-xl p-4 sm:p-5 shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className={`p-2 rounded-lg text-xs font-semibold ${stat.color}`}>
                            {idx === 0 && <Briefcase className="h-5 w-5" />}
                            {idx === 1 && <Clock className="h-5 w-5" />}
                            {idx === 2 && <TrendingUp className="h-5 w-5" />}
                            {idx === 3 && <Calendar className="h-5 w-5" />}
                          </span>
                          {stat.trend && (
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 ${
                              stat.up === true 
                                ? "bg-emerald-50 text-emerald-700" 
                                : stat.up === false 
                                ? "bg-rose-50 text-rose-700" 
                                : "bg-zinc-100 text-zinc-600"
                            }`}>
                              {stat.up === true && <ArrowUpRight className="h-3 w-3" />}
                              {stat.up === false && <ArrowDownRight className="h-3 w-3" />}
                              {stat.trend}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-4 text-3xl font-extrabold text-zinc-950 tracking-tight">
                          <AnimatedCounter value={stat.value} />{stat.unit}
                        </h3>
                        <p className="mt-1 text-xs font-semibold text-zinc-800">{stat.title}</p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">{stat.subtitle}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* 3. ACTION ITEMS */}
                {nudges.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-bold text-zinc-800 uppercase tracking-wider">🔔 Needs attention</h2>
                      <span className="bg-indigo-100 text-indigo-600 rounded-full px-1.5 py-0.5 text-[10px] font-bold">
                        {nudges.length}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <AnimatePresence>
                        {nudges.map(app => {
                          const isChecked = checkedNudges.includes(app.id);
                          return (
                            <motion.div
                              layout
                              key={app.id}
                              initial={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 50, scale: 0.95 }}
                              transition={{ duration: 0.3 }}
                              className={`bg-white border-l-4 border-indigo-600 border border-zinc-200 rounded-r-xl p-4 shadow-sm flex flex-col justify-between ${
                                isChecked ? "bg-indigo-50/20" : ""
                              }`}
                            >
                              <div className="flex justify-between items-start gap-4">
                                <div className="flex items-start gap-3">
                                  <div className="h-8 w-8 rounded bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-indigo-600 text-xs shrink-0 mt-0.5">
                                    {app.companyName.substring(0, 2)}
                                  </div>
                                  <div>
                                    <h4 className="text-xs font-bold text-zinc-950">{app.companyName}</h4>
                                    <p className="text-[11px] text-zinc-500">{app.roleTitle}</p>
                                    <p className="text-[10px] text-amber-600 font-semibold mt-1 flex items-center gap-1">
                                      <Clock className="h-3 w-3" /> {app.nudgeMessage}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              <div className="mt-4 flex gap-2 border-t border-zinc-100 pt-3 self-end w-full justify-end">
                                <button 
                                  onClick={() => handleMarkFollowedUp(app.id)}
                                  disabled={isChecked}
                                  className="inline-flex h-8 items-center gap-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white px-3 text-xs font-semibold shadow-sm transition-all"
                                >
                                  {isChecked ? (
                                    <Check className="h-3.5 w-3.5 animate-bounce" />
                                  ) : (
                                    <>
                                      <Check className="h-3.5 w-3.5" /> Mark followed up
                                    </>
                                  )}
                                </button>
                                <button 
                                  onClick={() => snoozeNudge(app.id, 3)}
                                  className="inline-flex h-8 items-center border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 px-3 text-xs font-semibold rounded"
                                >
                                  Snooze 3d
                                </button>
                              </div>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  </div>
                )}

                {/* 4. RECENT ACTIVITY FEED */}
                <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm space-y-4">
                  <div className="flex justify-between items-center border-b border-zinc-100 pb-3">
                    <h2 className="text-sm font-bold text-zinc-800 uppercase tracking-wider">Recent activity</h2>
                    <button 
                      onClick={() => setActivityModalOpen(true)}
                      className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  <div className="space-y-4">
                    {activities.slice(0, 5).map(event => (
                      <div key={event.id} className="flex justify-between items-center gap-4 text-xs">
                        <div className="flex items-center gap-3">
                          <span className={`p-1.5 rounded ${
                            event.type === "addition" 
                              ? "bg-indigo-50 text-indigo-600" 
                              : event.type === "move" 
                              ? "bg-blue-50 text-blue-600" 
                              : event.type === "interview" 
                              ? "bg-amber-50 text-amber-600" 
                              : "bg-zinc-100 text-zinc-600"
                          }`}>
                            {event.type === "addition" && <Plus className="h-3.5 w-3.5" />}
                            {event.type === "move" && <ChevronRight className="h-3.5 w-3.5" />}
                            {event.type === "interview" && <Calendar className="h-3.5 w-3.5" />}
                            {event.type === "note" && <MessageSquare className="h-3.5 w-3.5" />}
                          </span>
                          <span className="text-zinc-700 font-medium">{event.message}</span>
                        </div>
                        <span className="text-[10px] text-zinc-400 font-mono">{event.timestamp}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

          </div>
        </div>

        {/* RIGHT PANEL - Collapsible Upcoming Events Panel */}
        <AnimatePresence>
          {rightPanelOpen && !isLoading && totalAppsCount > 0 && (
            <motion.aside 
              initial={{ opacity: 0, x: 20, width: 0 }}
              animate={{ opacity: 1, x: 0, width: 320 }}
              exit={{ opacity: 0, x: 20, width: 0 }}
              className="hidden xl:flex flex-col border-l border-zinc-200 bg-white h-full transition-all duration-300 overflow-hidden shrink-0"
            >
              <div className="h-16 border-b border-zinc-100 px-4 flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-800 uppercase tracking-wider">Upcoming events</span>
                <button 
                  onClick={() => setRightPanelOpen(false)}
                  className="p-1 rounded hover:bg-zinc-100 text-zinc-400 hover:text-zinc-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-4 space-y-6">
                
                {/* Interviews alert list */}
                <div>
                  <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">SCHEDULED LOOPS</h4>
                  <div className="mt-3 space-y-3">
                    {upcomingInterviews.length > 0 ? (
                      upcomingInterviews.map(app => (
                        <div key={app.id} className="border border-zinc-150 rounded-lg p-3 hover:border-indigo-400 transition-colors">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-bold text-zinc-950">{app.companyName}</span>
                            <span className="bg-amber-50 text-amber-700 px-1 text-[9px] font-bold rounded">Loop</span>
                          </div>
                          <p className="text-[11px] text-zinc-500">{app.roleTitle}</p>
                          <p className="text-[10px] text-zinc-600 font-semibold mt-2.5 flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-zinc-400" /> Tomorrow at 2:00 PM
                          </p>
                          <button 
                            onClick={() => window.location.href = `/prep?practiceCompany=${app.companyName}`}
                            className="w-full mt-3 rounded bg-zinc-50 hover:bg-indigo-50 border border-zinc-200 hover:border-indigo-150 hover:text-indigo-600 text-[10px] font-semibold py-1.5 transition-colors cursor-pointer"
                          >
                            Practice linked STAR stories
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-zinc-400">No upcoming interviews scheduled</p>
                    )}
                  </div>
                </div>

                {/* Job search phase indicator */}
                <div className="bg-indigo-50/30 rounded-xl p-4 border border-indigo-100/40">
                  <h4 className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> COACHING CORNER
                  </h4>
                  <p className="text-xs text-zinc-700 mt-2 leading-relaxed font-medium">
                    {"\"Maya, you have a high response rate this week. Keep details updated to identify progression bottlenecks.\""}
                  </p>
                </div>

              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Collapsed right panel indicator */}
        {!rightPanelOpen && !isLoading && totalAppsCount > 0 && (
          <button 
            onClick={() => setRightPanelOpen(true)}
            className="hidden xl:flex absolute right-4 top-20 bg-indigo-600 text-white rounded-full p-2.5 shadow-md hover:bg-indigo-500 transition-all z-40"
          >
            <Calendar className="h-4.5 w-4.5" />
          </button>
        )}

      </div>

      {/* Activity History Modal */}
      <AnimatePresence>
        {activityModalOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setActivityModalOpen(false)}
              className="fixed inset-0 bg-black/50 z-50 backdrop-blur-xs"
            />
            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 -translate-x-1/2 top-[15vh] w-full max-w-md bg-white border border-zinc-200 shadow-2xl rounded-2xl z-50 overflow-hidden flex flex-col max-h-[70vh]"
            >
              <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50/50 flex justify-between items-center shrink-0">
                <h3 className="text-sm font-bold text-zinc-950 uppercase tracking-wider">All Activities History</h3>
                <button 
                  onClick={() => setActivityModalOpen(false)} 
                  className="p-1 rounded-full hover:bg-zinc-200 text-zinc-400 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-4 text-xs font-semibold text-zinc-700">
                {activities.length > 0 ? (
                  activities.map(event => (
                    <div key={event.id} className="flex justify-between items-start gap-4 pb-3 border-b border-zinc-100 last:border-0">
                      <div className="flex items-center gap-3">
                        <span className={`p-1.5 rounded shrink-0 ${
                          event.type === "addition" 
                            ? "bg-indigo-50 text-indigo-600" 
                            : event.type === "move" 
                            ? "bg-blue-50 text-blue-600" 
                            : event.type === "interview" 
                            ? "bg-amber-50 text-amber-600" 
                            : "bg-zinc-100 text-zinc-600"
                        }`}>
                          {event.type === "addition" && <Plus className="h-3.5 w-3.5" />}
                          {event.type === "move" && <ChevronRight className="h-3.5 w-3.5" />}
                          {event.type === "interview" && <Calendar className="h-3.5 w-3.5" />}
                          {event.type === "note" && <MessageSquare className="h-3.5 w-3.5" />}
                        </span>
                        <span className="text-zinc-700 font-medium">{event.message}</span>
                      </div>
                      <span className="text-[10px] text-zinc-400 font-mono shrink-0 pt-0.5">{event.timestamp}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-zinc-400 py-6 text-center">No logged activities registered.</p>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
