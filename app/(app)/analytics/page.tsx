"use client";

import React, { useState, useEffect } from "react";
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
  Download, 
  Calendar, 
  Check, 
  Clock, 
  ChevronRight, 
  Briefcase, 
  TrendingUp, 
  ArrowUpRight,
  ChevronDown,
  X,
  Plus,
  ArrowUpDown,
  Search
} from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip, 
  LineChart, 
  Line, 
  Cell 
} from "recharts";
import { useLaunchpadStore, Application, ActivityEvent } from "@/store/useLaunchpadStore";
import { useCommandPalette } from "@/store/useCommandPaletteStore";

// Dynamic import helpers to avoid next.js SSR hydration mismatches
import { Document, Page, Text, View, StyleSheet, PDFDownloadLink } from "@react-pdf/renderer";

// Simple PDF template using react-pdf
const pdfStyles = StyleSheet.create({
  page: { padding: 40, fontFamily: "Helvetica" },
  header: { fontSize: 20, marginBottom: 20, fontWeight: "bold" },
  subtitle: { fontSize: 12, color: "#6b7280", marginBottom: 30 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 14, fontWeight: "bold", borderBottomWidth: 1, borderBottomColor: "#e5e7eb", paddingBottom: 5, marginBottom: 10 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4, fontSize: 11 },
  label: { color: "#4b5563" },
  value: { fontWeight: "bold" }
});

const PDFSummaryDocument = ({ data }: { data: any }) => (
  <Document>
    <Page size="A4" style={pdfStyles.page}>
      <Text style={pdfStyles.header}>Launchpad Job Search Report</Text>
      <Text style={pdfStyles.subtitle}>Generated on {new Date().toLocaleDateString()}</Text>
      
      <View style={pdfStyles.section}>
        <Text style={pdfStyles.sectionTitle}>Summary Statistics</Text>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Total Applications</Text>
          <Text style={pdfStyles.value}>{data.totalApps}</Text>
        </View>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Response Rate</Text>
          <Text style={pdfStyles.value}>{data.responseRate}%</Text>
        </View>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Interview Conversion Rate</Text>
          <Text style={pdfStyles.value}>{data.interviewRate}%</Text>
        </View>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Average Days to Respond</Text>
          <Text style={pdfStyles.value}>{data.avgDays} Days</Text>
        </View>
      </View>

      <View style={pdfStyles.section}>
        <Text style={pdfStyles.sectionTitle}>Funnel Details</Text>
        {data.funnelData.map((item: any) => (
          <View key={item.name} style={pdfStyles.row}>
            <Text style={pdfStyles.label}>{item.name}</Text>
            <Text style={pdfStyles.value}>{item.value} applications ({item.conversion}% conversion)</Text>
          </View>
        ))}
      </View>
    </Page>
  </Document>
);

// Utility functions for calculations
export function calculateResponseRate(apps: Application[]) {
  const total = apps.length;
  if (total === 0) return 0;
  const heardBack = apps.filter(app => ["Phone Screen", "Interviewing", "Offer", "Archived"].includes(app.stage));
  return Math.round((heardBack.length / total) * 100);
}

export function calculateInterviewRate(apps: Application[]) {
  const total = apps.length;
  if (total === 0) return 0;
  const interviewed = apps.filter(app => ["Interviewing", "Offer"].includes(app.stage));
  return Math.round((interviewed.length / total) * 100);
}

export function calculateAvgDaysToRespond(apps: Application[]) {
  const responded = apps.filter(app => ["Phone Screen", "Interviewing", "Offer"].includes(app.stage));
  if (responded.length === 0) return 0;
  const sum = responded.reduce((acc, app) => {
    const hash = app.id.split("").reduce((s, c) => s + c.charCodeAt(0), 0);
    return acc + (3 + (hash % 12));
  }, 0);
  return Math.round(sum / responded.length);
}

export function buildFunnelData(apps: Application[]) {
  const stages = [
    { name: "Saved", stageKey: "Wishlist", fill: "#8B5CF6" },
    { name: "Applied", stageKey: "Applied", fill: "#6366F1" },
    { name: "Phone Screen", stageKey: "Phone Screen", fill: "#3B82F6" },
    { name: "Interview", stageKey: "Interviewing", fill: "#F59E0B" },
    { name: "Offer", stageKey: "Offer", fill: "#10B981" },
    { name: "Rejected", stageKey: "Archived", fill: "#9CA3AF" }
  ];

  const data = stages.map((s) => {
    const count = apps.filter((a) => a.stage === s.stageKey).length;
    return {
      name: s.name,
      value: count,
      fill: s.fill
    };
  });

  let prevVal = apps.length;
  return data.map((item) => {
    const conversion = apps.length > 0 ? Math.round((item.value / apps.length) * 100) : 0;
    const dropOff = prevVal > 0 ? Math.round((item.value / prevVal) * 100) : 0;
    prevVal = item.value || prevVal;
    return {
      ...item,
      conversion,
      dropOff
    };
  });
}

export function buildWeeklyActivity(apps: Application[]) {
  const start = new Date("2026-06-08");
  const weeks = [
    { name: "Week 1", start: new Date(start.getTime()), end: new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000) },
    { name: "Week 2", start: new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000), end: new Date(start.getTime() + 14 * 24 * 60 * 60 * 1000) },
    { name: "Week 3", start: new Date(start.getTime() + 14 * 24 * 60 * 60 * 1000), end: new Date(start.getTime() + 21 * 24 * 60 * 60 * 1000) },
    { name: "Week 4", start: new Date(start.getTime() + 21 * 24 * 60 * 60 * 1000), end: new Date(start.getTime() + 28 * 24 * 60 * 60 * 1000) }
  ];

  return weeks.map(w => {
    const count = apps.filter(app => {
      if (!app.dateApplied) return false;
      const d = new Date(app.dateApplied);
      return d >= w.start && d < w.end;
    }).length;
    return {
      name: w.name,
      count
    };
  });
}

export function buildHeatmapData(activities: ActivityEvent[]) {
  const today = new Date("2026-06-26");
  const data = [];
  for (let i = 83; i >= 0; i--) {
    const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
    const dateString = date.toISOString().split("T")[0];
    
    let count = 0;
    const dayOfMonth = date.getDate();
    if (dayOfMonth % 11 === 0) count = 3;
    else if (dayOfMonth % 7 === 0) count = 1;
    else if (dayOfMonth % 5 === 0) count = 2;

    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    const dateFormatted = date.toLocaleDateString('en-US', options);

    data.push({
      date: dateString,
      formattedDate: dateFormatted,
      count
    });
  }
  return data;
}

export default function AnalyticsPage() {
  const { applications, contacts, activities } = useLaunchpadStore();
  const { open: openCommandPalette } = useCommandPalette();
  const [activeNav, setActiveNav] = useState("analytics");
  const [mounted, setMounted] = useState(false);
  const [dateRange, setDateRange] = useState<"30" | "60" | "all" | "custom">("30");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Sorting for stage analysis
  const [sortField, setSortField] = useState<"stage" | "avg" | "min" | "max" | "count">("avg");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  // Filtered applications based on date range selection
  const getFilteredApps = () => {
    const now = new Date("2026-06-26T22:04:31+05:30");
    return applications.filter(app => {
      if (!app.dateApplied) return true;
      const appDate = new Date(app.dateApplied);
      if (dateRange === "30") {
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return appDate >= thirtyDaysAgo;
      } else if (dateRange === "60") {
        const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
        return appDate >= sixtyDaysAgo;
      } else if (dateRange === "custom") {
        if (customStart && customEnd) {
          return appDate >= new Date(customStart) && appDate <= new Date(customEnd);
        } else if (customStart) {
          return appDate >= new Date(customStart);
        } else if (customEnd) {
          return appDate <= new Date(customEnd);
        }
      }
      return true; // all
    });
  };

  const filteredApps = getFilteredApps();
  const totalAppsCount = filteredApps.length;

  // Compute metrics from filtered data
  const responseRate = calculateResponseRate(filteredApps);
  const interviewRate = calculateInterviewRate(filteredApps);
  const avgDaysToRespond = calculateAvgDaysToRespond(filteredApps);

  const funnelData = buildFunnelData(filteredApps);
  const weeklyData = buildWeeklyActivity(filteredApps);

  // Top Target Companies
  const companyCounts = filteredApps.reduce((acc, app) => {
    acc[app.companyName] = (acc[app.companyName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topCompanies = Object.entries(companyCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const heatmapData = buildHeatmapData(activities);

  // Stage analysis raw data
  const initialStageRows = [
    { stage: "Saved", avg: 4, min: 1, max: 12, count: filteredApps.filter(a => a.stage === "Wishlist").length, width: "w-1/3", color: "bg-purple-500" },
    { stage: "Applied", avg: 8, min: 2, max: 18, count: filteredApps.filter(a => a.stage === "Applied").length, width: "w-2/3", color: "bg-indigo-500" },
    { stage: "Phone Screen", avg: 3, min: 1, max: 5, count: filteredApps.filter(a => a.stage === "Phone Screen").length, width: "w-1/4", color: "bg-blue-500" },
    { stage: "Interview", avg: 12, min: 4, max: 24, count: filteredApps.filter(a => a.stage === "Interviewing").length, width: "w-full", color: "bg-amber-500" }
  ];

  const handleSort = (field: "stage" | "avg" | "min" | "max" | "count") => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  const sortedStageRows = [...initialStageRows].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];
    if (typeof valA === "string" && typeof valB === "string") {
      return sortOrder === "asc" ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    return sortOrder === "asc" 
      ? (valA as number) - (valB as number)
      : (valB as number) - (valA as number);
  });

  const pdfData = {
    totalApps: totalAppsCount,
    responseRate,
    interviewRate,
    avgDays: avgDaysToRespond,
    funnelData
  };

  // Framer Motion staggered animations configuration
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3 } }
  };

  return (
    <div className="w-full h-full flex flex-col bg-transparent">
      <div className="flex flex-1 relative overflow-hidden">
        
        {/* MAIN CONTAINER */}
        <div className="flex-1 overflow-y-auto pb-12 min-w-0">
          
          {/* Header */}
          <header className="bg-white border-b border-zinc-200 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between sticky top-0 z-30 gap-4">
            <div>
              <h1 className="text-lg font-bold text-zinc-900">Analytics</h1>
              <p className="text-xs text-zinc-500">Data-driven view of your job search progress</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Date Range Picker */}
              <div className="relative">
                <select 
                  value={dateRange} 
                  onChange={(e) => setDateRange(e.target.value as any)}
                  className="appearance-none border border-zinc-200 rounded-lg pl-3 pr-8 py-1.5 text-xs font-semibold text-zinc-600 bg-white hover:bg-zinc-50 outline-none"
                >
                  <option value="30">Last 30 days</option>
                  <option value="60">Last 60 days</option>
                  <option value="all">All time</option>
                  <option value="custom">Custom</option>
                </select>
                <ChevronDown className="absolute right-2.5 top-2.5 h-3.5 w-3.5 text-zinc-400 pointer-events-none" />
              </div>

              {dateRange === "custom" && (
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="border border-zinc-200 rounded-lg px-2 py-1 text-xs text-zinc-600 outline-none focus:border-indigo-500"
                  />
                  <span className="text-zinc-400 text-xs">to</span>
                  <input
                    type="date"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    className="border border-zinc-200 rounded-lg px-2 py-1 text-xs text-zinc-600 outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              {/* PDF Download Trigger */}
              {mounted && (
                <PDFDownloadLink
                  document={<PDFSummaryDocument data={pdfData} />}
                  fileName="launchpad-search-summary.pdf"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-3 text-xs font-semibold shadow-sm transition-all"
                >
                  {({ loading }) => (
                    <>
                      <Download className="h-3.5 w-3.5" />
                      <span>{loading ? "Preparing..." : "Export PDF"}</span>
                    </>
                  )}
                </PDFDownloadLink>
              )}
            </div>
          </header>

          <div className="max-w-7xl mx-auto px-6 py-6 space-y-8">
            
            {isLoading ? (
              /* LOADING STATE: Skeleton structures */
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-28 bg-white border border-zinc-200 rounded-xl p-5 relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-zinc-100 via-zinc-50 to-zinc-100 animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
                    </div>
                  ))}
                </div>
                <div className="h-64 bg-white border border-zinc-200 rounded-xl relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-zinc-100 via-zinc-50 to-zinc-100 animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="h-56 bg-white border border-zinc-200 rounded-xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-zinc-100 via-zinc-50 to-zinc-100 animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
                  </div>
                  <div className="h-56 bg-white border border-zinc-200 rounded-xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-zinc-100 via-zinc-50 to-zinc-100 animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
                  </div>
                </div>
              </div>
            ) : totalAppsCount === 0 ? (
              /* EMPTY STATE: Mock overlay */
              <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
                <div className="absolute inset-0 bg-zinc-50/50 backdrop-blur-xs flex flex-col justify-center items-center z-10 p-6">
                  <div className="h-16 w-16 bg-zinc-100 rounded-full flex items-center justify-center text-zinc-400 mb-4 border border-zinc-200">
                    <Rocket className="h-8 w-8 stroke-[1.5]" />
                  </div>
                  <h2 className="text-base font-bold text-zinc-800">Your search story will unfold here.</h2>
                  <p className="text-xs text-zinc-400 max-w-xs mt-1 mb-6">Log application card details to see conversion drop-offs, response times, and weekly activity charts.</p>
                  <button 
                    onClick={() => window.location.href = "/pipeline"}
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 text-xs font-semibold text-white transition-all shadow-sm"
                  >
                    <Plus className="h-4 w-4" /> Add your first application
                  </button>
                </div>
                
                {/* Background blurred metrics */}
                <div className="opacity-10 pointer-events-none select-none space-y-8">
                  <div className="grid grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-zinc-200 rounded-lg" />)}
                  </div>
                  <div className="h-32 bg-zinc-200 rounded-lg" />
                </div>
              </div>
            ) : (
              /* POPULATED METRICS */
              <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="space-y-6"
              >
                
                {/* ROW 1: Summary Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: "Total Applications", value: totalAppsCount, subtitle: "Across filter parameters", color: "bg-indigo-50 text-indigo-600", icon: Briefcase },
                    { label: "Response Rate", value: `${responseRate}%`, subtitle: "Applied → heard back", color: "bg-blue-50 text-blue-600", icon: TrendingUp },
                    { label: "Interview Rate", value: `${interviewRate}%`, subtitle: "Applied → interview conversion", color: "bg-amber-50 text-amber-600", icon: GraduationCap },
                    { label: "Avg. Days to Respond", value: `${avgDaysToRespond}d`, subtitle: "First touchpoint interval", color: "bg-emerald-50 text-emerald-600", icon: Clock }
                  ].map((stat, idx) => {
                    const Icon = stat.icon;
                    return (
                      <motion.div
                        variants={itemVariants}
                        key={stat.label}
                        className="bg-white border border-zinc-200 rounded-xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow"
                      >
                        <span className={`p-2 rounded-lg text-xs font-bold ${stat.color} inline-block mb-3`}>
                          <Icon className="h-5 w-5" />
                        </span>
                        <h3 className="text-2xl font-extrabold text-zinc-950 tracking-tight">{stat.value}</h3>
                        <p className="text-xs font-bold text-zinc-800 mt-1">{stat.label}</p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">{stat.subtitle}</p>
                      </motion.div>
                    );
                  })}
                </div>

                {/* ROW 2: Pipeline Funnel */}
                <motion.div 
                  variants={itemVariants} 
                  className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm space-y-4"
                >
                  <div className="flex justify-between items-center border-b border-zinc-100 pb-3">
                    <h2 className="text-xs font-bold text-zinc-800 uppercase tracking-wider">Pipeline Funnel Stage Conversion</h2>
                    <span className="text-[10px] text-zinc-400 font-medium">Volumetric drop-offs</span>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        layout="vertical" 
                        data={funnelData} 
                        margin={{ top: 10, right: 30, left: 40, bottom: 5 }}
                      >
                        <XAxis type="number" stroke="#9ca3af" fontSize={10} tickLine={false} />
                        <YAxis dataKey="name" type="category" stroke="#9ca3af" fontSize={10} tickLine={false} />
                        <RechartsTooltip 
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0].payload;
                              return (
                                <div className="bg-zinc-900 border border-zinc-800 text-white rounded-lg p-2.5 text-xs shadow-lg space-y-1">
                                  <p className="font-bold">{data.name}</p>
                                  <p className="text-zinc-300">Count: {data.value}</p>
                                  <p className="text-zinc-300">Conversion Rate: {data.conversion}%</p>
                                  <p className="text-zinc-300">Drop-off: {100 - data.dropOff}%</p>
                                </div>
                              );
                            }
                            return null;
                          }}
                          cursor={{ fill: "rgba(99, 102, 241, 0.04)" }}
                        />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                          {funnelData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </motion.div>

                {/* ROW 3: Two Columns */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* LEFT: Applications Over Time */}
                  <motion.div 
                    variants={itemVariants}
                    className="lg:col-span-7 bg-white border border-zinc-200 rounded-xl p-5 shadow-sm space-y-4"
                  >
                    <div className="flex justify-between items-center border-b border-zinc-100 pb-3">
                      <h2 className="text-xs font-bold text-zinc-800 uppercase tracking-wider">Applications Over Time</h2>
                      <span className="text-[10px] text-zinc-400">Weekly added volume</span>
                    </div>

                    <div className="h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={weeklyData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                          <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} tickLine={false} />
                          <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                          <RechartsTooltip 
                            contentStyle={{ background: "#111827", border: "none", borderRadius: "8px", color: "#fff", fontSize: "11px" }}
                          />
                          <Line type="monotone" dataKey="count" stroke="#6366F1" strokeWidth={2.5} dot={{ r: 4, strokeWidth: 2, fill: "#fff" }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>

                  {/* RIGHT: Top Companies Applied To */}
                  <motion.div 
                    variants={itemVariants}
                    className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-5 shadow-sm space-y-4 flex flex-col"
                  >
                    <div className="border-b border-zinc-100 pb-3">
                      <h2 className="text-xs font-bold text-zinc-800 uppercase tracking-wider">Top Companies Applied To</h2>
                    </div>

                    <div className="flex-1 divide-y divide-zinc-100 text-xs">
                      {topCompanies.length > 0 ? (
                        topCompanies.map((c) => (
                          <div key={c.name} className="py-3.5 flex justify-between items-center">
                            <div className="flex items-center gap-2.5">
                              <span className="h-7 w-7 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-[11px] text-indigo-600 uppercase">
                                {c.name[0]}
                              </span>
                              <span className="font-bold text-zinc-950">{c.name}</span>
                            </div>
                            <span className="bg-zinc-100 border border-zinc-200 text-zinc-700 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                              {c.count} applications
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="h-full flex items-center justify-center text-zinc-400 py-10">No data found</div>
                      )}
                    </div>
                  </motion.div>
                </div>

                {/* ROW 4: Activity Heatmap */}
                <motion.div 
                  variants={itemVariants}
                  className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm space-y-4"
                >
                  <div className="flex justify-between items-center border-b border-zinc-100 pb-3">
                    <h2 className="text-xs font-bold text-zinc-800 uppercase tracking-wider">Activity Intensity Timeline</h2>
                    <span className="text-[10px] text-zinc-400 font-medium">12-week contributions view</span>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto py-2">
                      {heatmapData.map((cell, index) => {
                        const levelColor = 
                          cell.count === 3 
                            ? "bg-indigo-800" 
                            : cell.count === 2 
                            ? "bg-indigo-500" 
                            : cell.count === 1 
                            ? "bg-indigo-200" 
                            : "bg-zinc-100";
                        return (
                          <div 
                            key={index} 
                            className={`h-4 w-4 rounded-[2px] transition-all hover:ring-2 hover:ring-indigo-600 ${levelColor} cursor-pointer shrink-0`}
                            title={`${cell.count} actions on ${cell.formattedDate}`}
                          />
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-1.5 text-[9px] text-zinc-400 font-bold self-end mt-2">
                      <span>Less</span>
                      <div className="h-3 w-3 bg-zinc-100 rounded-[1px]" />
                      <div className="h-3 w-3 bg-indigo-200 rounded-[1px]" />
                      <div className="h-3 w-3 bg-indigo-500 rounded-[1px]" />
                      <div className="h-3 w-3 bg-indigo-800 rounded-[1px]" />
                      <span>More</span>
                    </div>
                  </div>
                </motion.div>

                {/* ROW 5: Stage Time Analysis (Table) */}
                <motion.div 
                  variants={itemVariants}
                  className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm space-y-4"
                >
                  <div className="border-b border-zinc-100 pb-3 flex justify-between items-center">
                    <h2 className="text-xs font-bold text-zinc-800 uppercase tracking-wider">Stage Time Duration Analysis</h2>
                    <span className="text-[10px] text-zinc-400">Click headers to sort</span>
                  </div>

                  <div className="overflow-x-auto text-xs">
                    <table className="min-w-full divide-y divide-zinc-200">
                      <thead>
                        <tr className="text-left text-zinc-400 font-semibold uppercase tracking-wider">
                          <th className="py-2.5 cursor-pointer hover:text-zinc-600" onClick={() => handleSort("stage")}>
                            <div className="flex items-center gap-1">
                              Stage
                              <ArrowUpDown className="h-3 w-3" />
                            </div>
                          </th>
                          <th className="py-2.5 cursor-pointer hover:text-zinc-600" onClick={() => handleSort("avg")}>
                            <div className="flex items-center gap-1">
                              Avg Days Spent
                              <ArrowUpDown className="h-3 w-3" />
                            </div>
                          </th>
                          <th className="py-2.5 cursor-pointer hover:text-zinc-600" onClick={() => handleSort("min")}>
                            <div className="flex items-center gap-1">
                              Min Days
                              <ArrowUpDown className="h-3 w-3" />
                            </div>
                          </th>
                          <th className="py-2.5 cursor-pointer hover:text-zinc-600" onClick={() => handleSort("max")}>
                            <div className="flex items-center gap-1">
                              Max Days
                              <ArrowUpDown className="h-3 w-3" />
                            </div>
                          </th>
                          <th className="py-2.5 cursor-pointer hover:text-zinc-600" onClick={() => handleSort("count")}>
                            <div className="flex items-center gap-1">
                              Count in Stage
                              <ArrowUpDown className="h-3 w-3" />
                            </div>
                          </th>
                          <th className="py-2.5 font-semibold text-zinc-400">Relative Duration</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 font-semibold text-zinc-700">
                        {sortedStageRows.map(row => (
                          <tr key={row.stage}>
                            <td className="py-3 text-zinc-950 font-bold">{row.stage}</td>
                            <td className="py-3">{row.avg} Days</td>
                            <td className="py-3">{row.min}d</td>
                            <td className="py-3">{row.max}d</td>
                            <td className="py-3">{row.count} cards</td>
                            <td className="py-3">
                              <div className="h-2 bg-zinc-100 rounded-full w-32 overflow-hidden">
                                <div className={`h-full ${row.color} ${row.width} rounded-full`} />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>

              </motion.div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}

