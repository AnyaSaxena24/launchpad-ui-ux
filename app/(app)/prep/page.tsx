"use client";

import React, { useState, useEffect, useRef } from "react";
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
  Plus, 
  ChevronRight, 
  BookOpen, 
  Clock, 
  Check, 
  ArrowRight, 
  X, 
  Star, 
  Briefcase, 
  Play, 
  RotateCcw, 
  Search,
  CheckCircle,
  Eye,
  Trash2,
  AlertCircle
} from "lucide-react";
import { useLaunchpadStore } from "@/store/useLaunchpadStore";
import { useCommandPalette } from "@/store/useCommandPaletteStore";

interface StarStory {
  id: string;
  title: string;
  companyName: string;
  tags: string[];
  situation: string;
  task: string;
  action: string;
  result: string;
  lastEdited: string;
}

interface QuestionItem {
  id: string;
  category: "Behavioral" | "Strengths" | "Situational" | "Role-specific";
  questionText: string;
  linkedStoryId?: string;
  notes: string;
  practiced: boolean;
}

interface CompanyResearch {
  companyName: string;
  mission: string;
  products: string;
  news: string;
  culture: string;
  whyWorkThere: string;
  questionsToAsk: string;
}

const initialStories: StarStory[] = [
  {
    id: "story-1",
    title: "Led Figma redesign sprint alignment",
    companyName: "Stripe",
    tags: ["Leadership", "Communication"],
    situation: "We were migrating our component library on a compressed timeline.",
    task: "Coordinate 3 separate product engineering squads to adopt new specs.",
    action: "Ran daily sync clinics, built templates, and resolved block patterns.",
    result: "Completed the migration 3 days early with zero regression breakages.",
    lastEdited: "2 days ago"
  },
  {
    id: "story-2",
    title: "Resolved production database outage",
    companyName: "Linear",
    tags: ["Technical", "Problem Solving"],
    situation: "A query blocked database updates, freezing active boards.",
    task: "Identify the blocked lock-threads and restore API services.",
    action: "Analyzed execution plans, killed locks, and patched database queries.",
    result: "Recovered boards in 12 minutes. Configured query auto-kill thresholds.",
    lastEdited: "5 days ago"
  }
];

const initialQuestions: QuestionItem[] = [
  { id: "q-1", category: "Behavioral", questionText: "Tell me about a time you had to align cross-functional teams.", linkedStoryId: "story-1", notes: "Focus on communication channels.", practiced: true },
  { id: "q-2", category: "Behavioral", questionText: "Describe a difficult technical bug you solved under pressure.", linkedStoryId: "story-2", notes: "Detail lock timeout metrics.", practiced: false },
  { id: "q-3", category: "Strengths", questionText: "What do you consider your greatest professional strength?", notes: "Structured problem-solving.", practiced: true },
  { id: "q-4", category: "Situational", questionText: "How would you handle a product launch delay scenario?", notes: "Manage stakeholder expectations first.", practiced: false }
];

const initialResearch: CompanyResearch[] = [
  {
    companyName: "Stripe",
    mission: "Increase the GDP of the internet.",
    products: "Stripe Billing, Terminal, Tax, Capital.",
    news: "Launched Stripe climate removals initiative expansion.",
    culture: "Product quality, meticulous design details, long-term impact.",
    whyWorkThere: "World-class engineering talent, obsession with API usability.",
    questionsToAsk: "How does the design team balance developer features with business metrics?"
  }
];

export default function InterviewPrepPage() {
  const { applications } = useLaunchpadStore();
  const { open: openCommandPalette } = useCommandPalette();
  const [activeNav, setActiveNav] = useState("prep");
  
  // Tab control
  const [activeTab, setActiveTab] = useState<"stories" | "questions" | "research">("stories");

  // Prep states
  const [stories, setStories] = useState<StarStory[]>(initialStories);
  const [questions, setQuestions] = useState<QuestionItem[]>(initialQuestions);
  const [researchList, setResearchList] = useState<CompanyResearch[]>(initialResearch);

  // Selection states
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [selectedCompanyResearch, setSelectedCompanyResearch] = useState<string>("Stripe");

  // Practice Mode states
  const [practiceStoryId, setPracticeStoryId] = useState<string | null>(null);
  const [practiceStep, setPracticeStep] = useState(0); // 0: Title, 1: S, 2: T, 3: A, 4: R
  const [stopwatchTime, setStopwatchTime] = useState(0);
  const [stopwatchRunning, setStopwatchRunning] = useState(false);
  const stopwatchIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // New Story Form Modal
  const [addStoryOpen, setAddStoryOpen] = useState(false);
  const [newStoryTitle, setNewStoryTitle] = useState("");
  const [newStoryCompany, setNewStoryCompany] = useState("Stripe");
  const [newStoryTags, setNewStoryTags] = useState<string[]>(["Leadership"]);
  const [newStoryS, setNewStoryS] = useState("");
  const [newStoryT, setNewStoryT] = useState("");
  const [newStoryA, setNewStoryA] = useState("");
  const [newStoryR, setNewStoryR] = useState("");

  // Stopwatch timer trigger
  useEffect(() => {
    if (stopwatchRunning) {
      stopwatchIntervalRef.current = setInterval(() => {
        setStopwatchTime(prev => prev + 1);
      }, 1000);
    } else {
      if (stopwatchIntervalRef.current) clearInterval(stopwatchIntervalRef.current);
    }
    return () => {
      if (stopwatchIntervalRef.current) clearInterval(stopwatchIntervalRef.current);
    };
  }, [stopwatchRunning]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const comp = params.get("practiceCompany");
      if (comp) {
        const matchedStory = stories.find(s => s.companyName.toLowerCase() === comp.toLowerCase());
        if (matchedStory) {
          handleStartPractice(matchedStory.id);
        } else if (stories.length > 0) {
          handleStartPractice(stories[0].id);
        }
        const newUrl = window.location.pathname;
        window.history.replaceState({}, "", newUrl);
      }
    }
  }, [stories]);

  const handleStartPractice = (storyId: string) => {
    setPracticeStoryId(storyId);
    setPracticeStep(0);
    setStopwatchTime(0);
    setStopwatchRunning(true);
  };

  const handleClosePractice = () => {
    setPracticeStoryId(null);
    setStopwatchRunning(false);
  };

  const formatTime = (sec: number) => {
    const min = Math.floor(sec / 60);
    const s = sec % 60;
    return `${min}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleCreateStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStoryTitle) return;

    const newStory: StarStory = {
      id: `story-${Date.now()}`,
      title: newStoryTitle,
      companyName: newStoryCompany,
      tags: newStoryTags,
      situation: newStoryS || "Situation context...",
      task: newStoryT || "Task description...",
      action: newStoryA || "Action steps...",
      result: newStoryR || "Results measured...",
      lastEdited: "Just now"
    };

    setStories(prev => [newStory, ...prev]);
    setAddStoryOpen(false);

    // Reset Form
    setNewStoryTitle("");
    setNewStoryS("");
    setNewStoryT("");
    setNewStoryA("");
    setNewStoryR("");
  };

  const handleLinkStory = (qId: string, storyId: string) => {
    setQuestions(prev => prev.map(q => 
      q.id === qId ? { ...q, linkedStoryId: storyId === "none" ? undefined : storyId } : q
    ));
  };

  const handleTogglePracticed = (qId: string) => {
    setQuestions(prev => prev.map(q => 
      q.id === qId ? { ...q, practiced: !q.practiced } : q
    ));
  };

  const handleStorySave = (id: string, field: keyof StarStory, val: string) => {
    setStories(prev => prev.map(s => 
      s.id === id ? { ...s, [field]: val, lastEdited: "Just now" } : s
    ));
  };

  const selectedStory = stories.find(s => s.id === selectedStoryId);
  const activeResearch = researchList.find(r => r.companyName === selectedCompanyResearch) || researchList[0];

  return (
    <div className="w-full h-full flex flex-col bg-transparent">
      
      <div className="flex flex-1 relative overflow-hidden">
        
        {/* INTERVIEW PREP CORE CONTAINER */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* LEFT SUB-BAR (Story Filter details) */}
          <div className="hidden lg:flex w-60 bg-white border-r border-zinc-200 flex-col shrink-0 select-none p-4 space-y-6">
            <div className="space-y-3">
              <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Interview Hub</h2>
              <button 
                onClick={() => setAddStoryOpen(true)}
                className="w-full inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-all"
              >
                <Plus className="h-4 w-4" /> New STAR Story
              </button>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Companies</h3>
              <div className="space-y-1">
                {["Stripe", "Linear", "Vercel"].map(c => (
                  <button 
                    key={c}
                    onClick={() => setSelectedCompanyResearch(c)}
                    className={`w-full text-left px-2 py-1.5 text-xs rounded-md transition-colors ${
                      selectedCompanyResearch === c ? "bg-zinc-100 text-zinc-900 font-bold" : "text-zinc-600 hover:bg-zinc-50"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Competency Tags</h3>
              <div className="flex flex-wrap gap-1.5">
                {["Leadership", "Problem Solving", "Communication", "Technical"].map(tag => (
                  <span key={tag} className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-600 text-[10px] font-medium border border-zinc-200">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* MAIN PREP CONTENT WORKSPACE */}
          <div className="flex-1 flex flex-col min-w-0 bg-white overflow-hidden">
            
            {/* Tabs Header */}
            <div className="px-6 py-4 border-b border-zinc-150 flex items-center justify-between">
              <div className="flex border-b border-zinc-150 text-xs font-semibold text-zinc-400 gap-8">
                <button 
                  onClick={() => setActiveTab("stories")}
                  className={`pb-3 transition-colors -mb-[2px] ${activeTab === "stories" ? "border-b-2 border-indigo-600 text-zinc-950 font-bold" : "hover:text-zinc-800"}`}
                >
                  STAR Stories ({stories.length})
                </button>
                <button 
                  onClick={() => setActiveTab("questions")}
                  className={`pb-3 transition-colors -mb-[2px] ${activeTab === "questions" ? "border-b-2 border-indigo-600 text-zinc-950 font-bold" : "hover:text-zinc-800"}`}
                >
                  Question Bank ({questions.length})
                </button>
                <button 
                  onClick={() => setActiveTab("research")}
                  className={`pb-3 transition-colors -mb-[2px] ${activeTab === "research" ? "border-b-2 border-indigo-600 text-zinc-950 font-bold" : "hover:text-zinc-800"}`}
                >
                  Company Research
                </button>
              </div>
            </div>

            {/* TAB CONTENT PANELS */}
            <div className="flex-1 overflow-y-auto p-6">
              
              {/* TAB 1: STAR STORY LIBRARY */}
              {activeTab === "stories" && (
                <div className="space-y-6">
                  {selectedStoryId ? (
                    
                    /* STORY DETAILED BUILDER VIEW */
                    <div className="space-y-6 max-w-2xl text-xs font-semibold text-zinc-700">
                      <div className="flex justify-between items-center border-b border-zinc-100 pb-3">
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => setSelectedStoryId(null)}
                            className="text-indigo-600 hover:underline"
                          >
                            &larr; Back to library
                          </button>
                          <span className="text-zinc-300">|</span>
                          <span className="font-bold text-zinc-950">{selectedStory?.companyName} Interview prep</span>
                        </div>

                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleStartPractice(selectedStory!.id)}
                            className="inline-flex h-8 items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 rounded-lg text-xs shadow-sm font-semibold transition-colors"
                          >
                            <Play className="h-3 w-3 fill-current" /> Practice Story
                          </button>
                          <button 
                            onClick={() => {
                              setStories(prev => prev.filter(s => s.id !== selectedStory!.id));
                              setSelectedStoryId(null);
                            }}
                            className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-zinc-400 uppercase tracking-wider mb-1.5">Story Title</label>
                          <input 
                            type="text" 
                            value={selectedStory!.title}
                            onChange={(e) => handleStorySave(selectedStory!.id, "title", e.target.value)}
                            className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>

                        {/* STAR Areas */}
                        {[
                          { field: "situation", label: "S — Situation", desc: "Set the context. Where? When? What was the challenge?" },
                          { field: "task", label: "T — Task", desc: "What was your specific responsibility?" },
                          { field: "action", label: "A — Action", desc: "What did YOU do? Be specific about your contributions." },
                          { field: "result", label: "R — Result", desc: "What was the outcome? Quantify if possible." }
                        ].map(star => (
                          <div key={star.field}>
                            <label className="block text-zinc-400 uppercase tracking-wider mb-1.5">{star.label}</label>
                            <textarea 
                              rows={3}
                              placeholder={star.desc}
                              value={(selectedStory! as any)[star.field]}
                              onChange={(e) => handleStorySave(selectedStory!.id, star.field as any, e.target.value)}
                              className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-xs outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 font-medium text-zinc-700 leading-relaxed"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                  ) : (
                    
                    /* LIBRARY GRID */
                    <div>
                      {stories.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-zinc-200 rounded-xl">
                          <BookOpen className="h-12 w-12 text-zinc-300 mb-4" />
                          <h3 className="text-sm font-bold text-zinc-700">Prep now. Perform later.</h3>
                          <p className="text-xs text-zinc-400 max-w-xs mt-1">Build your story bank before interviews. Always be ready for behavioral loops.</p>
                          <button 
                            onClick={() => setAddStoryOpen(true)}
                            className="mt-6 inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 transition-all"
                          >
                            <Plus className="h-4 w-4" /> Add your first STAR story
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {stories.map(story => (
                            <div 
                              key={story.id}
                              className="border border-zinc-200 rounded-xl p-4 flex flex-col justify-between hover:shadow-md hover:border-indigo-200 transition-all group cursor-pointer"
                              onClick={() => setSelectedStoryId(story.id)}
                            >
                              <div>
                                <div className="flex justify-between items-start mb-2">
                                  <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">{story.companyName} Interview</span>
                                  <span className="text-[10px] text-zinc-400 font-mono">{story.lastEdited}</span>
                                </div>
                                <h4 className="text-xs font-bold text-zinc-950">{story.title}</h4>
                                <p className="text-[11px] text-zinc-500 mt-2 line-clamp-2">S: {story.situation}</p>
                              </div>

                              <div className="mt-4 flex justify-between items-center border-t border-zinc-100 pt-3">
                                <div className="flex gap-1.5">
                                  {story.tags.map(tag => (
                                    <span key={tag} className="px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600 text-[9px] font-medium border border-zinc-200">
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                                <span className="text-[10px] font-bold text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                                  Open to review <ArrowRight className="h-3 w-3" />
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: QUESTION BANK */}
              {activeTab === "questions" && (
                <div className="space-y-4">
                  {questions.map(q => (
                    <div key={q.id} className="border border-zinc-200 rounded-xl p-4 flex justify-between items-start gap-4 hover:shadow-sm">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-2">
                          <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            q.category === "Behavioral" 
                              ? "bg-purple-50 text-purple-700" 
                              : "bg-blue-50 text-blue-700"
                          }`}>
                            {q.category}
                          </span>
                          <span className="text-zinc-400 font-mono text-[10px]">Q-{q.id}</span>
                        </div>
                        <h4 className="text-xs font-bold text-zinc-900 leading-snug">{q.questionText}</h4>
                        
                        {/* Link STAR Dropdown */}
                        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-500">
                          <span>Linked Story:</span>
                          <select
                            value={q.linkedStoryId || "none"}
                            onChange={(e) => handleLinkStory(q.id, e.target.value)}
                            className="bg-zinc-50 border border-zinc-200 rounded px-2 py-1 text-[11px] outline-none text-zinc-700 cursor-pointer"
                          >
                            <option value="none">-- Link a story --</option>
                            {stories.map(s => (
                              <option key={s.id} value={s.id}>{s.title}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Checkbox practiced status */}
                      <button
                        onClick={() => handleTogglePracticed(q.id)}
                        className={`flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-all border ${
                          q.practiced 
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700 font-bold" 
                            : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50"
                        }`}
                      >
                        {q.practiced ? <CheckCircle className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        <span>{q.practiced ? "Ready" : "Mark Ready"}</span>
                      </button>

                    </div>
                  ))}
                </div>
              )}

              {/* TAB 3: COMPANY RESEARCH */}
              {activeTab === "research" && activeResearch && (
                <div className="space-y-6 max-w-2xl text-xs font-semibold text-zinc-700">
                  <div className="flex justify-between items-center border-b border-zinc-150 pb-3">
                    <h3 className="text-sm font-extrabold text-zinc-950">{activeResearch.companyName} Research Dossier</h3>
                    <span className="text-xs text-zinc-400">Values & Interview alignment</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Mission statement</span>
                      <p className="bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-zinc-700 font-medium leading-relaxed">
                        {activeResearch.mission}
                      </p>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Products & Core Services</span>
                      <p className="bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-zinc-700 font-medium leading-relaxed">
                        {activeResearch.products}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Company Culture & Values</span>
                      <p className="bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-zinc-700 font-medium leading-relaxed">
                        {activeResearch.culture}
                      </p>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Why I want to work here</span>
                      <p className="bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-zinc-700 font-medium leading-relaxed">
                        {activeResearch.whyWorkThere}
                      </p>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Questions to ask them</span>
                    <p className="bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-zinc-700 font-medium leading-relaxed">
                      {activeResearch.questionsToAsk}
                    </p>
                  </div>
                </div>
              )}

            </div>

          </div>

        </div>

      </div>

      {/* NEW STORY MODAL */}
      <AnimatePresence>
        {addStoryOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setAddStoryOpen(false)}
              className="fixed inset-0 bg-black/50 z-50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 -translate-x-1/2 top-[5vh] w-full max-w-xl max-h-[90vh] bg-white border border-zinc-200 shadow-2xl rounded-2xl z-50 overflow-hidden flex flex-col"
            >
              <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50/50 flex justify-between items-center">
                <h3 className="text-sm font-bold text-zinc-950 uppercase tracking-wider">Add STAR Story</h3>
                <button onClick={() => setAddStoryOpen(false)} className="p-1 rounded-full hover:bg-zinc-200 text-zinc-400">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreateStory} className="p-6 overflow-y-auto space-y-4 text-xs font-semibold text-zinc-700">
                <div>
                  <label className="block text-zinc-400 uppercase tracking-wider mb-2">Story Title *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Led cross-functional redesign sprint"
                    value={newStoryTitle}
                    onChange={(e) => setNewStoryTitle(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-zinc-400 uppercase tracking-wider mb-2">Company Context</label>
                    <select
                      value={newStoryCompany}
                      onChange={(e) => setNewStoryCompany(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="Stripe">Stripe</option>
                      <option value="Linear">Linear</option>
                      <option value="Vercel">Vercel</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-zinc-400 uppercase tracking-wider mb-2">Primary Tag</label>
                    <select
                      onChange={(e) => setNewStoryTags([e.target.value])}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="Leadership">Leadership</option>
                      <option value="Problem Solving">Problem Solving</option>
                      <option value="Communication">Communication</option>
                      <option value="Technical">Technical</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-400 uppercase tracking-wider mb-2">Situation</label>
                  <textarea 
                    rows={2} 
                    placeholder="Set the context. Where? When? What was the challenge?"
                    value={newStoryS}
                    onChange={(e) => setNewStoryS(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-xs outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-zinc-700"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 uppercase tracking-wider mb-2">Task</label>
                  <textarea 
                    rows={2} 
                    placeholder="What was your specific responsibility?"
                    value={newStoryT}
                    onChange={(e) => setNewStoryT(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-xs outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-zinc-700"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 uppercase tracking-wider mb-2">Action</label>
                  <textarea 
                    rows={2} 
                    placeholder="What did YOU do? Be specific about your contribution."
                    value={newStoryA}
                    onChange={(e) => setNewStoryA(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-xs outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-zinc-700"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 uppercase tracking-wider mb-2">Result</label>
                  <textarea 
                    rows={2} 
                    placeholder="What was the outcome? Quantify if possible."
                    value={newStoryR}
                    onChange={(e) => setNewStoryR(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-xs outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-zinc-700"
                  />
                </div>

                <div className="border-t border-zinc-100 pt-4 flex gap-3 justify-end">
                  <button 
                    type="button"
                    onClick={() => setAddStoryOpen(false)}
                    className="px-4 py-2 border border-zinc-200 hover:bg-zinc-50 rounded-lg font-semibold text-zinc-600"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold shadow-sm"
                  >
                    Create Story
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* PRACTICE MODE OVERLAY (Modal overlay) */}
      <AnimatePresence>
        {practiceStoryId && (
          <>
            <div className="fixed inset-0 bg-zinc-950/95 z-[100] flex flex-col justify-between p-8 text-white">
              
              {/* Top Controls */}
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-base font-extrabold text-zinc-150">STAR Active Recall Practice</h3>
                  <p className="text-xs text-zinc-400">Linked Company: {stories.find(s => s.id === practiceStoryId)?.companyName}</p>
                </div>
                
                <div className="flex items-center gap-6">
                  {/* Timer */}
                  <div className="flex items-center gap-2.5 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2">
                    <Clock className="h-4 w-4 text-indigo-400" />
                    <span className="font-mono text-base font-bold text-zinc-200">{formatTime(stopwatchTime)}</span>
                    <span className="text-[10px] text-zinc-500">(2:30 rec.)</span>
                  </div>

                  <button 
                    onClick={handleClosePractice}
                    className="p-2 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              {/* Main Active Recall Steps */}
              <div className="max-w-2xl mx-auto w-full space-y-8 my-auto text-sm leading-relaxed">
                <div className="border-b border-zinc-800 pb-4">
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block mb-1">STORY TITLE</span>
                  <h2 className="text-xl font-bold">{stories.find(s => s.id === practiceStoryId)?.title}</h2>
                </div>

                <div className="space-y-6">
                  {/* S */}
                  <div className="transition-all duration-300">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">S — SITUATION</span>
                    {practiceStep >= 1 ? (
                      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-zinc-200">{stories.find(s => s.id === practiceStoryId)?.situation}</motion.p>
                    ) : (
                      <button onClick={() => setPracticeStep(1)} className="rounded bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold">Reveal Situation</button>
                    )}
                  </div>

                  {/* T */}
                  {practiceStep >= 1 && (
                    <div className="transition-all duration-300">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">T — TASK</span>
                      {practiceStep >= 2 ? (
                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-zinc-200">{stories.find(s => s.id === practiceStoryId)?.task}</motion.p>
                      ) : (
                        <button onClick={() => setPracticeStep(2)} className="rounded bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold">Reveal Task</button>
                      )}
                    </div>
                  )}

                  {/* A */}
                  {practiceStep >= 2 && (
                    <div className="transition-all duration-300">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">A — ACTION</span>
                      {practiceStep >= 3 ? (
                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-zinc-200">{stories.find(s => s.id === practiceStoryId)?.action}</motion.p>
                      ) : (
                        <button onClick={() => setPracticeStep(3)} className="rounded bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold">Reveal Action</button>
                      )}
                    </div>
                  )}

                  {/* R */}
                  {practiceStep >= 3 && (
                    <div className="transition-all duration-300">
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block mb-1">R — RESULT</span>
                      {practiceStep >= 4 ? (
                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-emerald-300 font-bold">{stories.find(s => s.id === practiceStoryId)?.result}</motion.p>
                      ) : (
                        <button onClick={() => setPracticeStep(4)} className="rounded bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold">Reveal Result</button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom control anchors */}
              <div className="flex justify-between items-center max-w-2xl mx-auto w-full border-t border-zinc-800 pt-6">
                <span className="text-xs text-zinc-500">Practice completed? Mark ready in Question bank.</span>
                <button 
                  onClick={() => {
                    setStopwatchTime(0);
                    setPracticeStep(0);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition-colors"
                >
                  <RotateCcw className="h-4 w-4" /> Restart
                </button>
              </div>

            </div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
