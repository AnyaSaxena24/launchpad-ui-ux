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
  Search, 
  Plus, 
  Mail, 
  Phone, 
  Briefcase, 
  MessageSquare, 
  PlusCircle, 
  Clock, 
  X, 
  Check, 
  ChevronRight,
  User,
  ArrowUpDown,
  BookOpen,
  ExternalLink
} from "lucide-react";
import { useLaunchpadStore } from "@/store/useLaunchpadStore";
import { useCommandPalette } from "@/store/useCommandPaletteStore";

// Extended interface for contacts inside this page
interface ContactDetailProps {
  id: string;
  name: string;
  role: string;
  companyName: string;
  email: string;
  linkedin: string;
  phone: string;
  relationship: "Recruiter" | "Hiring Manager" | "Referral" | "Mentor";
  lastContact: string;
  notes: string;
  interactions: { id: string; type: string; date: string; note: string }[];
}

const initialContacts: ContactDetailProps[] = [
  {
    id: "con-1",
    name: "Sarah Connor",
    role: "Recruiting Manager",
    companyName: "Stripe",
    email: "sarah@stripe.com",
    linkedin: "https://linkedin.com/in/sarahconnor",
    phone: "+1 (555) 019-2834",
    relationship: "Recruiter",
    lastContact: "2 days ago",
    notes: "Very friendly. Advised to review product metrics before panel loop.",
    interactions: [
      { id: "int-1", type: "Phone Screen", date: "2026-06-24", note: "Completed initial HR screen. Discussed salary band." },
      { id: "int-2", type: "Email Sent", date: "2026-06-18", note: "Sent thank you note and confirmed schedule date." }
    ]
  },
  {
    id: "con-2",
    name: "John Doe",
    role: "Design Partner",
    companyName: "Figma",
    email: "john@figma.com",
    linkedin: "https://linkedin.com/in/johndoe",
    phone: "",
    relationship: "Referral",
    lastContact: "1 week ago",
    notes: "Offered to refer me to the Interaction Design team.",
    interactions: [
      { id: "int-3", type: "Coffee Chat", date: "2026-06-19", note: "Had a great coffee session talking about team culture." }
    ]
  },
  {
    id: "con-3",
    name: "Marcus Aurelius",
    role: "Hiring Manager",
    companyName: "Linear",
    email: "marcus@linear.app",
    linkedin: "https://linkedin.com/in/marcus",
    phone: "+1 (555) 012-3456",
    relationship: "Hiring Manager",
    lastContact: "3 days ago",
    notes: "Values speed and clean keyboard shortcut support in products.",
    interactions: [
      { id: "int-4", type: "Coffee Chat", date: "2026-06-23", note: "Brief check-in during portfolio review prep." }
    ]
  }
];

export default function ContactsPage() {
  const { applications } = useLaunchpadStore();
  const { open: openCommandPalette } = useCommandPalette();
  const [activeNav, setActiveNav] = useState("contacts");
  
  // Contacts data states
  const [contactsList, setContactsList] = useState<ContactDetailProps[]>(initialContacts);
  const [selectedContactId, setSelectedContactId] = useState<string | null>("con-1");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTag, setFilterTag] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"company" | "name" | "last">("company");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const contactId = params.get("contactId");
      if (contactId) {
        setSelectedContactId(contactId);
        const newUrl = window.location.pathname + window.location.search.replace(/[?&]contactId=[^&]+/, "");
        window.history.replaceState({}, "", newUrl);
      }
    }
  }, []);

  // Forms / Modals
  const [addContactOpen, setAddContactOpen] = useState(false);
  const [logInteractionOpen, setLogInteractionOpen] = useState(false);
  const [linkAppOpen, setLinkAppOpen] = useState(false);

  // Quick form fields
  const [newContactName, setNewContactName] = useState("");
  const [newContactRole, setNewContactRole] = useState("");
  const [newContactCompany, setNewContactCompany] = useState("");
  const [newContactEmail, setNewContactEmail] = useState("");
  const [newContactLinkedin, setNewContactLinkedin] = useState("");
  const [newContactPhone, setNewContactPhone] = useState("");
  const [newContactRel, setNewContactRel] = useState<ContactDetailProps["relationship"]>("Recruiter");
  const [newContactNotes, setNewContactNotes] = useState("");

  // Interaction quick log
  const [logType, setLogType] = useState("Email Sent");
  const [logNotes, setLogNotes] = useState("");

  const handleSelectContact = (id: string) => {
    setSelectedContactId(id);
  };

  // Autocomplete filtering
  const filteredContacts = contactsList.filter(c => {
    const matchesSearch = 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.companyName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTag = filterTag === "All" || c.relationship === filterTag;
    return matchesSearch && matchesTag;
  });

  // Sort contacts
  const sortedContacts = [...filteredContacts].sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name);
    if (sortBy === "last") return a.lastContact.localeCompare(b.lastContact);
    return a.companyName.localeCompare(b.companyName);
  });

  const selectedContact = contactsList.find(c => c.id === selectedContactId);

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName || !newContactCompany) return;

    const newContact: ContactDetailProps = {
      id: `con-${Date.now()}`,
      name: newContactName,
      role: newContactRole || "Professional",
      companyName: newContactCompany,
      email: newContactEmail || "n/a",
      linkedin: newContactLinkedin || "",
      phone: newContactPhone || "",
      relationship: newContactRel,
      lastContact: "Just now",
      notes: newContactNotes || "",
      interactions: []
    };

    setContactsList(prev => [newContact, ...prev]);
    setSelectedContactId(newContact.id);
    setAddContactOpen(false);

    // Reset Form
    setNewContactName("");
    setNewContactRole("");
    setNewContactCompany("");
    setNewContactEmail("");
    setNewContactLinkedin("");
    setNewContactPhone("");
    setNewContactRel("Recruiter");
    setNewContactNotes("");
  };

  const handleLogInteraction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContactId || !logNotes) return;

    setContactsList(prev => prev.map(c => {
      if (c.id === selectedContactId) {
        return {
          ...c,
          lastContact: "Just now",
          interactions: [
            {
              id: `int-${Date.now()}`,
              type: logType,
              date: new Date().toISOString().split("T")[0],
              note: logNotes
            },
            ...c.interactions
          ]
        };
      }
      return c;
    }));

    setLogNotes("");
    setLogInteractionOpen(false);
  };

  return (
    <div className="w-full h-full flex flex-col bg-transparent">
      
      <div className="flex flex-1 relative overflow-hidden">
        
        {/* CONTACTS SPLIT LAYOUT */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* LEFT LIST PANEL */}
          <div className="w-full md:w-80 bg-white border-r border-zinc-200 flex flex-col shrink-0 select-none">
            
            {/* Header Search / Add */}
            <div className="p-4 border-b border-zinc-100 space-y-3">
              <div className="flex justify-between items-center">
                <h1 className="text-base font-bold text-zinc-900">Contacts</h1>
                <button 
                  onClick={() => setAddContactOpen(true)}
                  className="p-1 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 hover:bg-indigo-100 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
                <input 
                  type="text" 
                  placeholder="Search contacts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-3 py-1.5 w-full bg-zinc-50 border border-zinc-200 rounded-lg text-xs outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              {/* Sort selector */}
              <div className="flex justify-between items-center text-[10px] text-zinc-400 font-bold">
                <span className="uppercase tracking-wider">Sort by</span>
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-transparent text-zinc-600 hover:text-zinc-800 outline-none cursor-pointer"
                >
                  <option value="company">Company</option>
                  <option value="name">Name</option>
                  <option value="last">Last Contact</option>
                </select>
              </div>
            </div>

            {/* Filter Tags */}
            <div className="px-4 py-2 border-b border-zinc-100 flex gap-1.5 overflow-x-auto text-[10px] font-bold">
              {["All", "Recruiter", "Hiring Manager", "Referral"].map(tag => (
                <button
                  key={tag}
                  onClick={() => setFilterTag(tag)}
                  className={`px-2.5 py-1 rounded-full border transition-all ${
                    filterTag === tag 
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700 font-bold" 
                      : "border-zinc-200 text-zinc-500 hover:border-zinc-300"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Scrollable list */}
            <div className="flex-1 overflow-y-auto divide-y divide-zinc-100">
              {sortedContacts.map(c => {
                const isSelected = selectedContactId === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => handleSelectContact(c.id)}
                    className={`p-3.5 hover:bg-zinc-50/50 cursor-pointer flex justify-between items-start transition-colors ${
                      isSelected ? "bg-indigo-50/20 border-l-2 border-indigo-600" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs">
                        {c.name[0]}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-zinc-950">{c.name}</h4>
                        <p className="text-[10px] text-zinc-500 font-semibold">{c.role} @ {c.companyName}</p>
                        <span className={`inline-block text-[8px] font-bold px-1.5 py-0.5 rounded-full mt-1.5 ${
                          c.relationship === "Recruiter" 
                            ? "bg-purple-50 text-purple-700" 
                            : c.relationship === "Hiring Manager" 
                            ? "bg-amber-50 text-amber-700" 
                            : "bg-blue-50 text-blue-700"
                        }`}>
                          {c.relationship}
                        </span>
                      </div>
                    </div>
                    <span className="text-[9px] text-zinc-400 font-mono shrink-0">{c.lastContact}</span>
                  </div>
                );
              })}
            </div>

          </div>

          {/* RIGHT DETAIL PANEL */}
          <div className="flex-1 bg-white overflow-y-auto hidden md:flex flex-col">
            <AnimatePresence mode="wait">
              {selectedContact ? (
                <motion.div 
                  key={selectedContact.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-8 flex-1 flex flex-col justify-between"
                >
                  <div className="space-y-6">
                    
                    {/* Header profile details */}
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-5">
                        <div className="h-16 w-16 rounded-full bg-indigo-50 text-indigo-600 font-bold border border-indigo-100 flex items-center justify-center text-xl shadow-sm">
                          {selectedContact.name[0]}
                        </div>
                        <div>
                          <h2 className="text-xl font-extrabold text-zinc-950">{selectedContact.name}</h2>
                          <p className="text-xs text-zinc-500 font-semibold mt-0.5">{selectedContact.role} @ <span className="font-bold text-zinc-700">{selectedContact.companyName}</span></p>
                          <span className="inline-block text-[9px] font-bold px-2.5 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full mt-2.5">
                            {selectedContact.relationship}
                          </span>
                        </div>
                      </div>

                      {/* Log Interaction Trigger */}
                      <button 
                        onClick={() => setLogInteractionOpen(true)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 px-3 text-xs font-semibold text-zinc-700 shadow-sm transition-all"
                      >
                        <PlusCircle className="h-4 w-4" /> Log Interaction
                      </button>
                    </div>

                    <hr className="border-zinc-100" />

                    {/* Information Grid */}
                    <div className="grid grid-cols-3 gap-6 text-xs">
                      <div>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Email Address</span>
                        <a href={`mailto:${selectedContact.email}`} className="font-bold text-indigo-600 hover:underline flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5 shrink-0" /> {selectedContact.email}
                        </a>
                      </div>

                      {selectedContact.linkedin && (
                        <div>
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">LinkedIn Profile</span>
                          <a href={selectedContact.linkedin} target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-600 hover:underline flex items-center gap-1">
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" /> Open Profile
                          </a>
                        </div>
                      )}

                      {selectedContact.phone && (
                        <div>
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Phone Number</span>
                          <span className="font-semibold text-zinc-700 flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5 shrink-0" /> {selectedContact.phone}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Linked Applications */}
                    <div className="space-y-3">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Linked Applications</span>
                      {applications.filter(a => a.companyName === selectedContact.companyName).map(app => (
                        <div key={app.id} className="border border-zinc-150 rounded-xl p-3 flex justify-between items-center hover:border-indigo-400 transition-colors">
                          <div>
                            <h4 className="text-xs font-bold text-zinc-950">{app.companyName}</h4>
                            <p className="text-[10px] text-zinc-500">{app.roleTitle}</p>
                          </div>
                          <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 text-[9px] font-bold rounded-full">
                            {app.stage}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Notes block */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Notes</span>
                      <p className="bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-xs text-zinc-700 font-medium leading-relaxed">
                        {selectedContact.notes || "No notes registered for this contact."}
                      </p>
                    </div>

                    {/* Interaction Timeline */}
                    <div className="space-y-4">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">History Timeline</span>
                      <div className="space-y-3 border-l border-zinc-200 pl-4 ml-2">
                        {selectedContact.interactions.length > 0 ? (
                          selectedContact.interactions.map(int => (
                            <div key={int.id} className="relative text-xs">
                              <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-indigo-600" />
                              <div className="flex justify-between items-center">
                                <span className="font-bold text-zinc-950">{int.type}</span>
                                <span className="text-[10px] text-zinc-400 font-mono">{int.date}</span>
                              </div>
                              <p className="text-zinc-500 mt-1">{int.note}</p>
                            </div>
                          ))
                        ) : (
                          <div className="text-zinc-400 text-xs py-2">No interactions logged yet. Click log interaction to register coffee chats, calls, or thank you emails.</div>
                        )}
                      </div>
                    </div>

                  </div>
                </motion.div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-zinc-50/50">
                  <User className="h-12 w-12 text-zinc-300 mb-4" />
                  <h3 className="text-sm font-bold text-zinc-700">No contact selected</h3>
                  <p className="text-xs text-zinc-400 max-w-xs mt-1">Select a networking node from the sidebar to inspect contact info, note entries, and timelines.</p>
                </div>
              )}
            </AnimatePresence>
          </div>

        </div>

      </div>

      {/* ADD CONTACT MODAL */}
      <AnimatePresence>
        {addContactOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setAddContactOpen(false)}
              className="fixed inset-0 bg-black/50 z-50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 -translate-x-1/2 top-[10vh] w-full max-w-md bg-white border border-zinc-200 shadow-2xl rounded-2xl z-50 overflow-hidden flex flex-col"
            >
              <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50/50 flex justify-between items-center">
                <h3 className="text-sm font-bold text-zinc-950 uppercase tracking-wider">Add Contact</h3>
                <button onClick={() => setAddContactOpen(false)} className="p-1 rounded-full hover:bg-zinc-200 text-zinc-400">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleAddContact} className="p-6 space-y-4 text-xs font-semibold text-zinc-700">
                <div>
                  <label className="block text-zinc-400 uppercase tracking-wider mb-2">Name *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Jane Doe"
                    value={newContactName}
                    onChange={(e) => setNewContactName(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-zinc-400 uppercase tracking-wider mb-2">Company Name *</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="e.g. Stripe"
                      value={newContactCompany}
                      onChange={(e) => setNewContactCompany(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 uppercase tracking-wider mb-2">Role</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Recruiting Manager"
                      value={newContactRole}
                      onChange={(e) => setNewContactRole(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-400 uppercase tracking-wider mb-2">Email Address</label>
                  <input 
                    type="email" 
                    placeholder="jane@stripe.com"
                    value={newContactEmail}
                    onChange={(e) => setNewContactEmail(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-zinc-400 uppercase tracking-wider mb-2">LinkedIn URL</label>
                    <input 
                      type="text" 
                      placeholder="https://linkedin.com/..."
                      value={newContactLinkedin}
                      onChange={(e) => setNewContactLinkedin(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 uppercase tracking-wider mb-2">Relationship Type</label>
                    <select
                      value={newContactRel}
                      onChange={(e) => setNewContactRel(e.target.value as any)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="Recruiter">Recruiter</option>
                      <option value="Hiring Manager">Hiring Manager</option>
                      <option value="Referral">Referral</option>
                      <option value="Mentor">Mentor</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-400 uppercase tracking-wider mb-2">Notes</label>
                  <textarea 
                    rows={2} 
                    placeholder="Brief background details about this contact..."
                    value={newContactNotes}
                    onChange={(e) => setNewContactNotes(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-zinc-700"
                  />
                </div>

                <div className="border-t border-zinc-100 pt-4 flex gap-3 justify-end">
                  <button 
                    type="button"
                    onClick={() => setAddContactOpen(false)}
                    className="px-4 py-2 border border-zinc-200 hover:bg-zinc-50 rounded-lg font-semibold text-zinc-600"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold shadow-sm"
                  >
                    Create Contact
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* LOG INTERACTION MODAL */}
      <AnimatePresence>
        {logInteractionOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setLogInteractionOpen(false)}
              className="fixed inset-0 bg-black/50 z-50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/3 -translate-x-1/2 w-full max-w-sm bg-white border border-zinc-200 shadow-2xl rounded-2xl z-50 overflow-hidden flex flex-col"
            >
              <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50/50 flex justify-between items-center">
                <h3 className="text-sm font-bold text-zinc-950 uppercase tracking-wider">Log Interaction</h3>
                <button onClick={() => setLogInteractionOpen(false)} className="p-1 rounded-full hover:bg-zinc-200 text-zinc-400">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleLogInteraction} className="p-6 space-y-4 text-xs font-semibold text-zinc-700">
                <div>
                  <label className="block text-zinc-400 uppercase tracking-wider mb-2">Interaction Type</label>
                  <select
                    value={logType}
                    onChange={(e) => setLogType(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="Email Sent">Email Sent</option>
                    <option value="HR Phone Screen">HR Phone Screen</option>
                    <option value="Coffee Chat">Coffee Chat</option>
                    <option value="Mock Interview">Mock Interview</option>
                    <option value="LinkedIn Follow-up">LinkedIn Follow-up</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-400 uppercase tracking-wider mb-2">Notes *</label>
                  <textarea 
                    required 
                    rows={3} 
                    placeholder="Describe the outcome of the interaction..."
                    value={logNotes}
                    onChange={(e) => setLogNotes(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-xs outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-zinc-700"
                  />
                </div>

                <div className="border-t border-zinc-100 pt-4 flex gap-3 justify-end">
                  <button 
                    type="button"
                    onClick={() => setLogInteractionOpen(false)}
                    className="px-4 py-2 border border-zinc-200 hover:bg-zinc-50 rounded-lg font-semibold text-zinc-600"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold shadow-sm"
                  >
                    Log Event
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
