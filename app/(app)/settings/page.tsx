"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Settings, 
  User, 
  Sparkles, 
  Bell, 
  Sliders, 
  Trash2, 
  Check, 
  RefreshCw,
  Eye,
  Shield,
  EyeOff
} from "lucide-react";
import { useLaunchpadStore } from "@/store/useLaunchpadStore";

export default function SettingsPage() {
  const { user, updateUser, clearAllData, addActivity } = useLaunchpadStore();
  const [mounted, setMounted] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [searchStartDate, setSearchStartDate] = useState("");
  
  // Notification states
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [nudgeDays, setNudgeDays] = useState(7);

  // Feedback notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    if (user) {
      setName(user.name);
      setTargetRole(user.targetRole);
      setSearchStartDate(user.searchStartDate);
    }
  }, [user]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !targetRole) return;

    updateUser({
      name,
      targetRole,
      searchStartDate
    });
    
    addActivity("note", "Updated settings profile information");
    showToast("Profile settings saved successfully");
  };

  const handleResetData = () => {
    if (confirm("Are you sure you want to permanently clear all job applications, contacts, and logs? This action cannot be undone.")) {
      clearAllData();
      addActivity("note", "Cleared search database metrics");
      showToast("All search database records cleared");
    }
  };

  if (!mounted) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-transparent py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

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

      {/* Header */}
      <header className="bg-white border-b border-zinc-200 px-6 py-4 sticky top-0 z-30">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-zinc-900">Settings</h1>
            <span className="rounded-full bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
              Preferences
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1">Manage profile, notification parameters, and data state.</p>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 overflow-y-auto p-6 max-w-3xl mx-auto w-full space-y-6">
        
        {/* Profile Card Section */}
        <section className="bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-zinc-100 flex items-center gap-3">
            <User className="h-5 w-5 text-indigo-600" />
            <h2 className="text-sm font-bold text-zinc-950 uppercase tracking-wider">Candidate Profile</h2>
          </div>

          <form onSubmit={handleSaveProfile} className="p-6 space-y-4 text-xs font-semibold text-zinc-700">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-500 uppercase tracking-wider mb-2">Display Name</label>
                <input 
                  type="text" 
                  required 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              
              <div>
                <label className="block text-zinc-500 uppercase tracking-wider mb-2">Target Role</label>
                <input 
                  type="text" 
                  required 
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-zinc-500 uppercase tracking-wider mb-2">Search Start Date</label>
              <input 
                type="date" 
                required 
                value={searchStartDate}
                onChange={(e) => setSearchStartDate(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button 
                type="submit" 
                className="inline-flex h-9 items-center justify-center bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-4 text-xs font-semibold shadow-sm transition-colors cursor-pointer"
              >
                Save Profile Details
              </button>
            </div>
          </form>
        </section>

        {/* Search Parameter Section */}
        <section className="bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-zinc-100 flex items-center gap-3">
            <Bell className="h-5 w-5 text-indigo-600" />
            <h2 className="text-sm font-bold text-zinc-950 uppercase tracking-wider">Search Parameters</h2>
          </div>

          <div className="p-6 space-y-5 text-xs text-zinc-700">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-zinc-900">Inactivity Nudge Warnings</h4>
                <p className="text-[10px] text-zinc-500 font-medium mt-0.5">Alert when application cards have been inactive without updates.</p>
              </div>
              
              <div className="relative">
                <select 
                  value={nudgeDays} 
                  onChange={(e) => setNudgeDays(Number(e.target.value))}
                  className="appearance-none border border-zinc-200 rounded-lg pl-3 pr-8 py-1.5 text-xs font-semibold text-zinc-600 bg-white hover:bg-zinc-50 outline-none"
                >
                  <option value={3}>3 Days</option>
                  <option value={5}>5 Days</option>
                  <option value={7}>7 Days (Recommended)</option>
                  <option value={14}>14 Days</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-zinc-100 pt-4">
              <div>
                <h4 className="font-bold text-zinc-900">Email Digest Notifications</h4>
                <p className="text-[10px] text-zinc-500 font-medium mt-0.5">Receive weekly conversion metrics funnel analysis report.</p>
              </div>
              
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={emailNotifs} 
                  onChange={(e) => setEmailNotifs(e.target.checked)}
                  className="sr-only peer" 
                />
                <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
          </div>
        </section>

        {/* Security & Access Section */}
        <section className="bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-zinc-100 flex items-center gap-3">
            <Shield className="h-5 w-5 text-indigo-600" />
            <h2 className="text-sm font-bold text-zinc-950 uppercase tracking-wider">Security & Access</h2>
          </div>

          <div className="p-6 space-y-4 text-xs text-zinc-700 leading-normal font-medium">
            <p>Your search telemetry and logged contacts are cached locally using client-side store values. No details are transmitted or indexed on external tracking servers.</p>
            <p className="text-indigo-600 font-bold">✓ Single-user workspace offline sandbox enabled.</p>
          </div>
        </section>

        {/* Dangerous Operations Section */}
        <section className="bg-red-50/50 border border-red-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-red-150 flex items-center gap-3 bg-red-50/20">
            <Trash2 className="h-5 w-5 text-rose-600" />
            <h2 className="text-sm font-bold text-rose-950 uppercase tracking-wider">Dangerous Operations</h2>
          </div>

          <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs">
            <div>
              <h4 className="font-bold text-rose-950">Reset Search Database</h4>
              <p className="text-[10px] text-rose-800 font-medium mt-0.5">Delete all applications, custom logs, networking CRM data, and statistics.</p>
            </div>
            
            <button 
              onClick={handleResetData}
              className="inline-flex h-9 items-center justify-center bg-rose-600 hover:bg-rose-500 text-white rounded-lg px-4 font-semibold shadow-sm transition-colors cursor-pointer shrink-0"
            >
              Clear Workspace Data
            </button>
          </div>
        </section>

      </main>

    </div>
  );
}
