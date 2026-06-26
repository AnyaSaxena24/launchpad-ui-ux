"use client";

import React, { useEffect } from "react";
import Sidebar from "@/components/shared/sidebar";
import MobileNav from "@/components/shared/mobile-nav";
import { useRouter } from "next/navigation";
import { useHelpStore } from "@/store/useHelpStore";
import { useCommandPalette } from "@/store/useCommandPaletteStore";
import { motion, AnimatePresence } from "framer-motion";
import { X, Keyboard, Command } from "lucide-react";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isOpen: helpOpen, close: closeHelp, toggle: toggleHelp } = useHelpStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ⌘N / Ctrl+N -> New application
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "n") {
        e.preventDefault();
        router.push("/pipeline?add=true");
      }
      
      // ⌘/ / Ctrl+/ -> Help Dialog
      if ((e.metaKey || e.ctrlKey) && e.key === "/") {
        e.preventDefault();
        toggleHelp();
      }

      // ESC -> Close help modal
      if (e.key === "Escape") {
        if (useHelpStore.getState().isOpen) {
          e.preventDefault();
          closeHelp();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router, toggleHelp, closeHelp]);

  return (
    <div className="flex h-screen overflow-hidden bg-transparent font-sans">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden relative">
        <main
          className="flex-1 overflow-y-auto pb-16 md:pb-0"
          style={{
            background: "linear-gradient(135deg, #E6F0FF 0%, #F3E8FF 50%, #FFE7F6 100%)"
          }}
        >
          {children}
        </main>
        <MobileNav />
      </div>

      {/* Keyboard Shortcuts Help Dialog */}
      <AnimatePresence>
        {helpOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={closeHelp}
              className="fixed inset-0 bg-zinc-950 z-50"
            />

            {/* Modal content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="fixed inset-x-4 top-[15vh] md:left-1/2 md:-translate-x-1/2 md:right-auto md:w-full md:max-w-md bg-white rounded-2xl border border-zinc-200 shadow-2xl z-50 p-6 flex flex-col overflow-hidden"
            >
              <div className="flex justify-between items-center border-b border-zinc-150 pb-3.5 mb-4">
                <div className="flex items-center gap-2">
                  <Keyboard className="h-5 w-5 text-indigo-600" />
                  <h3 className="text-sm font-bold text-zinc-950 uppercase tracking-wider">Keyboard Shortcuts</h3>
                </div>
                <button
                  onClick={closeHelp}
                  className="p-1 rounded-full hover:bg-zinc-100 text-zinc-400 hover:text-zinc-600 transition-colors"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              <div className="space-y-3.5 text-xs text-zinc-600">
                <div className="flex items-center justify-between py-1 border-b border-zinc-100">
                  <span className="font-semibold">Toggle Command Palette</span>
                  <div className="flex gap-1">
                    <kbd className="px-1.5 py-0.5 rounded border border-zinc-200 bg-zinc-50 font-mono text-[10px] font-bold text-zinc-500 shadow-xs flex items-center gap-0.5">
                      <Command className="h-3 w-3" />
                    </kbd>
                    <kbd className="px-1.5 py-0.5 rounded border border-zinc-200 bg-zinc-50 font-mono text-[10px] font-bold text-zinc-500 shadow-xs">
                      K
                    </kbd>
                  </div>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-zinc-100">
                  <span className="font-semibold">Add New Application</span>
                  <div className="flex gap-1">
                    <kbd className="px-1.5 py-0.5 rounded border border-zinc-200 bg-zinc-50 font-mono text-[10px] font-bold text-zinc-500 shadow-xs flex items-center gap-0.5">
                      <Command className="h-3 w-3" />
                    </kbd>
                    <kbd className="px-1.5 py-0.5 rounded border border-zinc-200 bg-zinc-50 font-mono text-[10px] font-bold text-zinc-500 shadow-xs">
                      N
                    </kbd>
                  </div>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-zinc-100">
                  <span className="font-semibold">Toggle Keyboard Shortcuts</span>
                  <div className="flex gap-1">
                    <kbd className="px-1.5 py-0.5 rounded border border-zinc-200 bg-zinc-50 font-mono text-[10px] font-bold text-zinc-500 shadow-xs flex items-center gap-0.5">
                      <Command className="h-3 w-3" />
                    </kbd>
                    <kbd className="px-1.5 py-0.5 rounded border border-zinc-200 bg-zinc-50 font-mono text-[10px] font-bold text-zinc-500 shadow-xs">
                      /
                    </kbd>
                  </div>
                </div>

                <div className="flex items-center justify-between py-1">
                  <span className="font-semibold">Close Dialogs & Modal overlays</span>
                  <kbd className="px-1.5 py-0.5 rounded border border-zinc-200 bg-zinc-50 font-mono text-[10px] font-bold text-zinc-500 shadow-xs">
                    ESC
                  </kbd>
                </div>
              </div>

              <div className="mt-6 bg-indigo-50/50 rounded-xl p-3 border border-indigo-100/50 text-[10px] text-indigo-700 leading-normal font-medium">
                💡 Type <kbd className="font-bold border border-indigo-200 bg-white px-1 py-0.2 rounded">⌘K</kbd> from anywhere in the app to access quick nav, search contacts or switch view states.
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
