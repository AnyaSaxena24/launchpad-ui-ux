"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Rocket, 
  Menu, 
  X, 
  Check, 
  ChevronRight, 
  AlertCircle, 
  Mail, 
  Sparkles, 
  BarChart3, 
  Users, 
  Plus, 
  Star, 
  ArrowRight, 
  ExternalLink,
  Calendar,
  DollarSign,
  MapPin,
  Clock,
  ArrowUpRight
} from "lucide-react";

// Mock Data for Interactive Kanban Board
const initialCards = [
  { id: "c1", company: "Stripe", role: "Product Designer", stage: "Applied", date: "3d ago", salary: "$140k", location: "Remote" },
  { id: "c2", company: "Linear", role: "Frontend Engineer", stage: "Phone Screen", date: "1d ago", salary: "$160k", location: "Remote" },
  { id: "c3", company: "Vercel", role: "Developer Advocate", stage: "Interviewing", date: "Today", salary: "$150k", location: "Hybrid" },
  { id: "c4", company: "Figma", role: "Product Manager", stage: "Offer", date: "2d ago", salary: "$180k", location: "Onsite" }
];

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("pipeline");
  const [kanbanCards, setKanbanCards] = useState(initialCards);
  const [storyStep, setStoryStep] = useState(0); // For STAR interactive builder preview
  const [starResultRevealed, setStarResultRevealed] = useState(false);

  // Auto-move cards in the hero visual every few seconds to demonstrate active tracking
  useEffect(() => {
    const timer = setInterval(() => {
      setKanbanCards(prev => {
        return prev.map(card => {
          if (card.id === "c1" && card.stage === "Applied") {
            return { ...card, stage: "Phone Screen", date: "Just now" };
          } else if (card.id === "c1" && card.stage === "Phone Screen") {
            return { ...card, stage: "Interviewing", date: "Just now" };
          } else if (card.id === "c1" && card.stage === "Interviewing") {
            return { ...card, stage: "Offer", date: "Just now" };
          } else if (card.id === "c1" && card.stage === "Offer") {
            return { ...card, stage: "Applied", date: "3d ago" };
          }
          return card;
        });
      });
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  return (
    <div
      className="min-h-screen text-zinc-900 selection:bg-indigo-100 selection:text-indigo-900"
      style={{ background: "linear-gradient(135deg, #E6F0FF 0%, #F3E8FF 50%, #FFE7F6 100%)", backgroundAttachment: "fixed" }}
    >
      
      {/* 1. STICKY NAVIGATION */}
      <header className="sticky top-0 z-50 w-full border-b border-zinc-100 bg-white/80 backdrop-blur-md transition-all duration-300">
        <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <a href="#" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white transition-transform group-hover:scale-105">
              <Rocket className="h-5 w-5 fill-current" />
            </div>
            <span className="text-xl font-bold tracking-tight text-zinc-950">Launchpad</span>
          </a>

          {/* Desktop Nav links */}
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-zinc-600 hover:text-zinc-950 transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-zinc-600 hover:text-zinc-950 transition-colors">How it works</a>
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-4">
            <a href="/dashboard" className="inline-flex h-9 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
              Go to Dashboard
            </a>
          </div>

          {/* Mobile Menu Trigger */}
          <button 
            onClick={toggleMobileMenu} 
            className="md:hidden p-2 text-zinc-600 hover:text-zinc-950 focus:outline-none"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-zinc-100 bg-white"
            >
              <div className="space-y-1.5 px-4 py-6">
                <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2 text-base font-medium text-zinc-700 hover:bg-zinc-50">Features</a>
                <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2 text-base font-medium text-zinc-700 hover:bg-zinc-50">How it works</a>
                <div className="pt-4 border-t border-zinc-100 flex flex-col gap-2.5">
                  <a href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-center rounded-lg bg-indigo-600 px-3 py-2 text-base font-semibold text-white hover:bg-indigo-500">Go to Dashboard</a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative overflow-hidden pt-20 pb-24 md:pt-28 md:pb-32 lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            
            {/* Hero Copy */}
            <div className="lg:col-span-5 flex flex-col justify-center text-center lg:text-left">
              <motion.span 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="inline-block text-xs font-semibold tracking-wider text-indigo-600 uppercase"
              >
                Job search, reimagined
              </motion.span>
              <motion.h1 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="mt-4 text-4xl font-extrabold tracking-tight text-zinc-950 sm:text-5xl md:text-6xl"
              >
                Stop losing track.<br />
                <span className="bg-gradient-to-r from-indigo-600 to-indigo-500 bg-clip-text text-transparent">Start getting offers.</span>
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mt-6 text-lg text-zinc-600 leading-relaxed max-w-xl mx-auto lg:mx-0"
              >
                Launchpad replaces your chaotic spreadsheet with a beautiful workspace for tracking every application, contact, and interview — all in one place.
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="mt-8 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start"
              >
                <a href="/dashboard" className="inline-flex h-12 items-center justify-center rounded-xl bg-indigo-600 px-6 font-semibold text-white shadow-md hover:bg-indigo-500 hover:shadow-lg transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                  Launch Dashboard
                </a>
                <a href="#features" className="inline-flex h-12 items-center justify-center rounded-xl border border-zinc-200 bg-white px-6 font-semibold text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 transition-all">
                  See how it works
                </a>
              </motion.div>

              {/* Social Proof */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="mt-10 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
              >
                <div className="flex -space-x-2">
                  <div className="h-8 w-8 rounded-full border-2 border-white bg-zinc-200 flex items-center justify-center text-[10px] font-bold overflow-hidden">
                    <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80" alt="User" className="h-full w-full object-cover" />
                  </div>
                  <div className="h-8 w-8 rounded-full border-2 border-white bg-zinc-200 flex items-center justify-center text-[10px] font-bold overflow-hidden">
                    <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100&q=80" alt="User" className="h-full w-full object-cover" />
                  </div>
                  <div className="h-8 w-8 rounded-full border-2 border-white bg-zinc-200 flex items-center justify-center text-[10px] font-bold overflow-hidden">
                    <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&h=100&q=80" alt="User" className="h-full w-full object-cover" />
                  </div>
                  <div className="h-8 w-8 rounded-full border-2 border-white bg-zinc-300 flex items-center justify-center text-[9px] font-bold text-zinc-700">
                    +2.4k
                  </div>
                </div>
                <div className="text-sm font-medium text-zinc-500">
                  Trusted by <span className="text-zinc-950 font-bold">2,400+ job seekers</span> from top-tier tech & design teams.
                </div>
              </motion.div>
            </div>

            {/* Interactive Hero Visual */}
            <div className="lg:col-span-7 relative">
              <motion.div 
                initial={{ opacity: 0, x: 50, scale: 0.98 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.15 }}
                className="relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 shadow-2xl backdrop-blur-sm sm:p-6"
              >
                {/* Visual Header */}
                <div className="mb-4 flex items-center justify-between border-b border-zinc-200/60 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-rose-400" />
                    <div className="h-3 w-3 rounded-full bg-amber-400" />
                    <div className="h-3 w-3 rounded-full bg-emerald-400" />
                    <span className="ml-2.5 text-xs font-semibold text-zinc-400 font-mono">WORKSPACE / MY SEARCH</span>
                  </div>
                  <span className="rounded-full bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-600">Live tracker</span>
                </div>

                {/* Simulated Kanban Columns */}
                <div className="grid grid-cols-4 gap-3">
                  {["Applied", "Phone Screen", "Interviewing", "Offer"].map(stage => {
                    const stageCards = kanbanCards.filter(c => c.stage === stage);
                    return (
                      <div key={stage} className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">{stage}</span>
                          <span className="rounded bg-zinc-200/50 px-1 text-[10px] font-bold text-zinc-500">{stageCards.length}</span>
                        </div>
                        
                        <div className="min-h-[220px] rounded-xl bg-zinc-100/50 p-2 border border-dashed border-zinc-200">
                          <AnimatePresence mode="popLayout">
                            {stageCards.map(card => (
                              <motion.div
                                layoutId={card.id}
                                key={card.id}
                                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ type: "spring", stiffness: 350, damping: 25 }}
                                className="mb-3 rounded-lg border border-zinc-200 bg-white p-3 shadow-sm hover:border-indigo-500 cursor-pointer"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-zinc-900">{card.company}</span>
                                  <span className="text-[10px] text-zinc-400">{card.date}</span>
                                </div>
                                <h4 className="mt-1 text-xs font-medium text-zinc-600">{card.role}</h4>
                                <div className="mt-2.5 flex items-center justify-between border-t border-zinc-100 pt-2 text-[10px] text-zinc-400">
                                  <span className="rounded bg-zinc-100 px-1 text-zinc-500">{card.location}</span>
                                  <span className="font-bold text-zinc-600">{card.salary}</span>
                                </div>
                              </motion.div>
                            ))}
                          </AnimatePresence>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>

              {/* Decorative radial gradients */}
              <div className="absolute -top-12 -right-12 -z-10 h-72 w-72 rounded-full bg-indigo-200 opacity-30 blur-3xl" />
              <div className="absolute -bottom-12 -left-12 -z-10 h-72 w-72 rounded-full bg-violet-200 opacity-20 blur-3xl" />
            </div>

          </div>
        </div>
      </section>

      {/* 3. PAIN AGITATION SECTION */}
      <section className="bg-zinc-50 border-y border-zinc-100 py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">Sound familiar?</h2>
            <p className="mt-4 text-lg text-zinc-600">The modern job hunt is exhausting. Traditional spreadsheets fail under real pressure.</p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                icon: "🗂️",
                title: "Spreadsheet decay",
                text: "Your tracking sheet has 12 columns, formatting breaks constantly, and you've simply stopped updating it."
              },
              {
                icon: "📧",
                title: "Lost contacts",
                text: "You spent days networking, only to lose the recruiter's direct email in a cluttered inbox."
              },
              {
                icon: "🧊",
                title: "Interview freeze-ups",
                text: "You blanked on a simple behavioral question during a loop, despite having years of real experience."
              }
            ].map((item, index) => (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                key={item.title}
                className="flex flex-col rounded-2xl bg-white border border-zinc-200/80 p-6 shadow-sm"
              >
                <span className="text-3xl" role="img" aria-label={item.title}>{item.icon}</span>
                <h3 className="mt-4 text-lg font-bold text-zinc-950">{item.title}</h3>
                <p className="mt-2 text-sm text-zinc-600 leading-relaxed">{item.text}</p>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
              There's a better way <ArrowRight className="h-4 w-4 animate-pulse" />
            </span>
          </div>
        </div>
      </section>

      {/* 4. PRODUCT PREVIEW / FEATURES */}
      <section id="features" className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="mx-auto max-w-3xl text-center mb-20">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">Everything your job search needs</h2>
            <p className="mt-4 text-lg text-zinc-600">A clean, vertical workflow optimized to make you move forward every day.</p>
          </div>

          <div className="space-y-24 md:space-y-36">
            
            {/* Feature 1: Pipeline at a glance */}
            <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:items-center">
              <div className="md:col-span-6 md:order-1">
                <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 p-4 shadow-md">
                  {/* Kanban Layout Mockup */}
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <div className="h-2 w-8 rounded bg-indigo-200" />
                      <div className="h-2 w-12 rounded bg-zinc-200" />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {["Applied", "Interviewing", "Offer"].map((c, i) => (
                        <div key={c} className="rounded-lg bg-white p-3 border border-zinc-200 shadow-sm">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">{c}</span>
                          <div className="mt-2 h-3 w-16 bg-zinc-200 rounded" />
                          <div className="mt-1.5 h-2 w-10 bg-zinc-100 rounded" />
                          {i === 1 && (
                            <div className="mt-3 inline-flex items-center gap-1 text-[9px] font-semibold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100">
                              <Clock className="h-2.5 w-2.5" /> Follow up
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="md:col-span-6 md:order-2">
                <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Visual Workspace</span>
                <h3 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">Pipeline at a glance</h3>
                <p className="mt-4 text-base text-zinc-600 leading-relaxed">
                  See every application by stage. Drag and drop cards to update status. Zero configurations required, allowing you to focus on moving forward instead of updating cells.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-zinc-600">
                  <li className="flex items-center gap-2.5"><Check className="h-4.5 w-4.5 text-emerald-500" /> Drag-and-drop Kanban columns</li>
                  <li className="flex items-center gap-2.5"><Check className="h-4.5 w-4.5 text-emerald-500" /> Clean table list layout toggle</li>
                </ul>
              </div>
            </div>

            {/* Feature 2: Never miss a follow-up */}
            <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:items-center">
              <div className="md:col-span-6 md:order-2">
                <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 p-6 shadow-md">
                  {/* Nudge Notification Visual */}
                  <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600 border border-amber-100">
                        <AlertCircle className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm font-bold text-zinc-900">Application Nudge</h4>
                        <p className="mt-1 text-xs text-zinc-500">It's been 7 days since you applied to <span className="font-semibold text-zinc-800">Stripe</span>.</p>
                        <div className="mt-3 flex gap-2">
                          <button className="rounded-md bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 text-[10px] font-semibold">Mark Followed Up</button>
                          <button className="rounded-md border border-zinc-200 px-3 py-1.5 text-[10px] font-semibold text-zinc-600">Get Template</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="md:col-span-6 md:order-1">
                <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Smart Reminders</span>
                <h3 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">Never miss a follow-up</h3>
                <p className="mt-4 text-base text-zinc-600 leading-relaxed">
                  Launchpad monitors your inactive roles and nudges you when it's time to reach out. Keep your relationship hot and demonstrate high motivation without manual calendars.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-zinc-600">
                  <li className="flex items-center gap-2.5"><Check className="h-4.5 w-4.5 text-emerald-500" /> Automated inactivity timers</li>
                  <li className="flex items-center gap-2.5"><Check className="h-4.5 w-4.5 text-emerald-500" /> Curated copy-paste email outreach templates</li>
                </ul>
              </div>
            </div>

            {/* Feature 3: Interview prep built in */}
            <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:items-center">
              <div className="md:col-span-6 md:order-1">
                <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 p-6 shadow-md">
                  {/* STAR Interactive Mockup */}
                  <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between border-b border-zinc-100 pb-2 mb-3">
                      <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">STAR STORY BUILDER</span>
                      <span className="text-[10px] text-zinc-400 font-mono">Linked: Figma Interview</span>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="border-l-2 border-zinc-200 pl-3">
                        <span className="text-[10px] font-semibold text-zinc-400">SITUATION</span>
                        <p className="text-xs font-medium text-zinc-700">We were launching a new design library on a tight timeline...</p>
                      </div>

                      <div className="border-l-2 border-zinc-200 pl-3">
                        <span className="text-[10px] font-semibold text-zinc-400">TASK</span>
                        <p className="text-xs font-medium text-zinc-700">I needed to sync the changes across 3 product teams...</p>
                      </div>

                      <div className="border-l-2 border-indigo-500 pl-3 bg-indigo-50/30 py-1">
                        <span className="text-[10px] font-semibold text-indigo-600">RESULT (ACTIVE RECALL)</span>
                        {starResultRevealed ? (
                          <p className="text-xs font-medium text-zinc-700 mt-0.5">We shipped 3 days early and reduced asset drift by 40%.</p>
                        ) : (
                          <div className="mt-1">
                            <button 
                              onClick={() => setStarResultRevealed(true)} 
                              className="rounded bg-indigo-600 hover:bg-indigo-500 text-white px-2 py-1 text-[10px] font-semibold"
                            >
                              Reveal Result
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="md:col-span-6 md:order-2">
                <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Mock Prep</span>
                <h3 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">Interview prep built in</h3>
                <p className="mt-4 text-base text-zinc-600 leading-relaxed">
                  Store and structure your professional achievements using the Situation, Task, Action, Result (STAR) builder. Use active-recall practice modes to recall stories under pressure.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-zinc-600">
                  <li className="flex items-center gap-2.5"><Check className="h-4.5 w-4.5 text-emerald-500" /> Dedicated behavioral story bank</li>
                  <li className="flex items-center gap-2.5"><Check className="h-4.5 w-4.5 text-emerald-500" /> Tag stories by core competencies (Leadership, Technical)</li>
                </ul>
              </div>
            </div>

            {/* Feature 4: Search analytics */}
            <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:items-center">
              <div className="md:col-span-6 md:order-2">
                <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 p-6 shadow-md">
                  {/* Funnel Graph Mockup */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-800">Funnel Conversions</span>
                      <span className="text-[10px] text-zinc-400">Past 30 days</span>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <div className="flex justify-between text-[10px] mb-1">
                          <span className="text-zinc-500">Applied (30)</span>
                          <span className="font-semibold text-zinc-700">100%</span>
                        </div>
                        <div className="h-2 w-full bg-zinc-200 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-600 rounded-full" style={{ width: "100%" }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] mb-1">
                          <span className="text-zinc-500">Interviews (12)</span>
                          <span className="font-semibold text-zinc-700">40%</span>
                        </div>
                        <div className="h-2 w-full bg-zinc-200 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full" style={{ width: "40%" }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] mb-1">
                          <span className="text-zinc-500">Offers (3)</span>
                          <span className="font-semibold text-zinc-700">10%</span>
                        </div>
                        <div className="h-2 w-full bg-zinc-200 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: "10%" }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="md:col-span-6 md:order-1">
                <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Metrics</span>
                <h3 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">Search analytics</h3>
                <p className="mt-4 text-base text-zinc-600 leading-relaxed">
                  Analyze your performance rates over time. Identify bottlenecks in your search pipeline (e.g. high drop-offs at phone screen) so you can address resumes or interview tactics.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-zinc-600">
                  <li className="flex items-center gap-2.5"><Check className="h-4.5 w-4.5 text-emerald-500" /> Applications-to-interview conversion funnel</li>
                  <li className="flex items-center gap-2.5"><Check className="h-4.5 w-4.5 text-emerald-500" /> Response speed and active heatmap statistics</li>
                </ul>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section id="how-it-works" className="border-t border-zinc-100 py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl font-sans">Three steps to control your search</h2>
            <p className="mt-4 text-lg text-zinc-600">Zero-friction process to shift from mental chaos to organized workflow.</p>
          </div>

          <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Log your applications",
                text: "Paste a job description URL or log manually in seconds. Auto-suggest grabs company profiles instantly."
              },
              {
                step: "02",
                title: "Track your funnel progress",
                text: "Monitor stages, store recruiter emails, log communications, and build detailed chronological activity lists."
              },
              {
                step: "03",
                title: "Build prep & win offers",
                text: "Structure your story banks, receive automated inactivity warnings, review analytics, and secure your target contract."
              }
            ].map(item => (
              <div key={item.step} className="flex flex-col">
                <span className="text-6xl font-extralight text-indigo-600/30 font-mono tracking-tighter">{item.step}</span>
                <h3 className="mt-4 text-xl font-bold text-zinc-950">{item.title}</h3>
                <p className="mt-2 text-sm text-zinc-600 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. TESTIMONIALS */}
      <section className="bg-zinc-50 border-t border-zinc-100 py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950">Loved by candidates seeking high growth</h2>
            <p className="mt-4 text-lg text-zinc-600">Here's how modern job hunters converted spreadsheet chaos into career offers.</p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                quote: "I was tracking 25 roles in Google Sheets and completely lost sanity. Switching to Launchpad let me see my pipeline, prep stories, and follow-ups in one view.",
                name: "Maya Chen",
                role: "Product Designer",
                company: "Linear",
                img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80"
              },
              {
                quote: "The STAR Story Builder is a game changer. I used to freeze up on behavioral questions. Having my structured anecdotes easily accessible saved my loop.",
                name: "Arjun Mehta",
                role: "Frontend Engineer",
                company: "Stripe",
                img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100&q=80"
              },
              {
                quote: "I love the clean design aesthetics. No clunky template setups like Notion. Just signed in, added my active roles, and landed my offer within 4 weeks.",
                name: "Elena Rostova",
                role: "Growth Marketer",
                company: "Figma",
                img: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&h=100&q=80"
              }
            ].map(item => (
              <div key={item.name} className="flex flex-col justify-between rounded-2xl bg-white border border-zinc-200 p-6 shadow-sm">
                <div>
                  <div className="flex gap-0.5 text-amber-400">
                    {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                  </div>
                  <p className="mt-4 text-sm text-zinc-600 leading-relaxed italic">"{item.quote}"</p>
                </div>
                <div className="mt-6 flex items-center gap-3.5 border-t border-zinc-100 pt-4">
                  <img src={item.img} alt={item.name} className="h-9 w-9 rounded-full object-cover border border-zinc-200" />
                  <div>
                    <h4 className="text-sm font-bold text-zinc-950">{item.name}</h4>
                    <p className="text-[11px] text-zinc-500">{item.role} @ <span className="font-semibold text-zinc-700">{item.company}</span></p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FINAL CTA */}
      <section className="bg-indigo-600 text-white py-16 md:py-20 overflow-hidden relative">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Your next role starts here.</h2>
          <p className="mt-4 text-base text-indigo-100 max-w-md mx-auto">
            Stop losing track in messy worksheets. Shift into a calm, structured, and confident tracking framework.
          </p>
          <div className="mt-8 flex justify-center">
            <a href="/dashboard" className="inline-flex h-12 items-center justify-center rounded-xl bg-white px-6 font-semibold text-indigo-600 shadow-md hover:bg-zinc-50 transition-all">
              Launch Dashboard
            </a>
          </div>
        </div>
        
        {/* Decorative backdrop shapes */}
        <div className="absolute -top-12 -left-12 h-64 w-64 rounded-full bg-indigo-500 opacity-20 blur-2xl" />
        <div className="absolute -bottom-12 -right-12 h-64 w-64 rounded-full bg-indigo-400 opacity-30 blur-2xl" />
      </section>

      {/* 9. FOOTER */}
      <footer className="border-t border-zinc-100 bg-white py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
            
            <div className="md:col-span-2">
              <a href="#" className="flex items-center gap-2 text-zinc-950">
                <div className="flex h-8 w-8 items-center justify-center rounded bg-indigo-600 text-white font-bold text-sm">
                  <Rocket className="h-4.5 w-4.5 fill-current" />
                </div>
                <span className="text-lg font-bold tracking-tight">Launchpad</span>
              </a>
              <p className="mt-4 text-sm text-zinc-500 max-w-sm leading-relaxed">
                The opinionated workspace helping professionals organize their job pipeline and structure behavioral interview prep.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Product</h4>
              <ul className="mt-4 space-y-2 text-sm">
                <li><a href="#features" className="text-zinc-600 hover:text-zinc-950">Features</a></li>
                <li><a href="/dashboard" className="text-zinc-600 hover:text-zinc-950">Dashboard</a></li>
                <li><a href="#" className="text-zinc-600 hover:text-zinc-950">Help Docs</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Legal</h4>
              <ul className="mt-4 space-y-2 text-sm">
                <li><a href="#" className="text-zinc-600 hover:text-zinc-950">Privacy Policy</a></li>
                <li><a href="#" className="text-zinc-600 hover:text-zinc-950">Terms of Service</a></li>
                <li><a href="#" className="text-zinc-600 hover:text-zinc-950">Security</a></li>
              </ul>
            </div>

          </div>

          <div className="mt-12 border-t border-zinc-100 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500">
            <span>&copy; {new Date().getFullYear()} Launchpad Tech Inc. All rights reserved.</span>
            <div className="mt-4 sm:mt-0 flex gap-4">
              <a href="#" className="hover:text-zinc-950">Twitter</a>
              <a href="#" className="hover:text-zinc-950">LinkedIn</a>
              <a href="#" className="hover:text-zinc-950">GitHub</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
