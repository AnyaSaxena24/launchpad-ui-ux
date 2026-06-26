"use client";

import React, { useState, useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, 
  Link, 
  MapPin, 
  DollarSign, 
  ChevronDown, 
  AlertCircle, 
  Trash2,
  ExternalLink,
  Plus
} from "lucide-react";
import { useLaunchpadStore, Application } from "@/store/useLaunchpadStore";

// Autocomplete suggestions
const POPULAR_COMPANIES = [
  { name: "Stripe", color: "bg-indigo-600 text-white" },
  { name: "Google", color: "bg-blue-500 text-white" },
  { name: "Linear", color: "bg-zinc-950 text-white" },
  { name: "Figma", color: "bg-rose-500 text-white" },
  { name: "Vercel", color: "bg-black text-white" },
  { name: "Meta", color: "bg-blue-600 text-white" },
  { name: "Netflix", color: "bg-red-600 text-white" },
  { name: "Apple", color: "bg-zinc-800 text-white" },
  { name: "Microsoft", color: "bg-teal-500 text-white" }
];

// Zod schema
const formSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  roleTitle: z.string().min(1, "Role title is required"),
  stage: z.enum(["Wishlist", "Applied", "Phone Screen", "Interviewing", "Offer", "Archived"]),
  dateApplied: z.string().min(1, "Application date is required"),
  url: z.string().url("Must be a valid URL").or(z.literal("")),
  salaryMin: z.string().default(""),
  salaryMax: z.string().default(""),
  currency: z.string().default("USD"),
  salaryNotListed: z.boolean().default(false),
  location: z.string().default(""),
  locationType: z.enum(["Remote", "Hybrid", "Onsite"]).default("Remote"),
  source: z.string().default("LinkedIn"),
  notes: z.string().default("")
});

type FormData = z.infer<typeof formSchema>;

interface AddApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  editAppId?: string | null;
}

export default function AddApplicationModal({ isOpen, onClose, editAppId }: AddApplicationModalProps) {
  const { applications, addApplication, moveApplication, dismissNudge } = useLaunchpadStore();
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Autocomplete state
  const [companySearch, setCompanySearch] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [matchedLogoColor, setMatchedLogoColor] = useState("bg-indigo-600 text-white");

  const companyInputRef = useRef<HTMLInputElement | null>(null);

  // Load existing app if editing
  const editingApp = editAppId ? applications.find(a => a.id === editAppId) : null;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    reset,
    formState: { errors, isValid }
  } = useForm<any>({
    resolver: zodResolver(formSchema),
    mode: "onBlur",
    defaultValues: {
      companyName: "",
      roleTitle: "",
      stage: "Applied",
      dateApplied: new Date().toISOString().split("T")[0],
      url: "",
      salaryMin: "",
      salaryMax: "",
      currency: "USD",
      salaryNotListed: false,
      location: "",
      locationType: "Remote",
      source: "LinkedIn",
      notes: ""
    }
  });

  const watchSalaryNotListed = watch("salaryNotListed");
  const watchCompanyName = watch("companyName");

  // Load details if editing
  useEffect(() => {
    if (editingApp) {
      // Parse salary if format is "$140,000" or similar
      const parsedSalary = editingApp.salary.replace(/[^0-9]/g, "");
      
      reset({
        companyName: editingApp.companyName,
        roleTitle: editingApp.roleTitle,
        stage: editingApp.stage,
        dateApplied: editingApp.dateApplied,
        url: editingApp.url || "",
        salaryMin: parsedSalary,
        salaryMax: parsedSalary,
        salaryNotListed: editingApp.salary === "Not listed",
        location: editingApp.location,
        locationType: "Remote",
        source: "LinkedIn",
        notes: editingApp.notes || ""
      });
      setCompanySearch(editingApp.companyName);
      setMatchedLogoColor(editingApp.logoColor || "bg-indigo-600 text-white");
    } else {
      reset({
        companyName: "",
        roleTitle: "",
        stage: "Applied",
        dateApplied: new Date().toISOString().split("T")[0],
        url: "",
        salaryMin: "",
        salaryMax: "",
        salaryNotListed: false,
        location: "",
        locationType: "Remote",
        source: "LinkedIn",
        notes: ""
      });
      setCompanySearch("");
      setMatchedLogoColor("bg-indigo-600 text-white");
    }
    setDeleteConfirmed(false);
  }, [editingApp, isOpen, reset]);

  // Focus company input on open
  useEffect(() => {
    if (isOpen && companyInputRef.current) {
      setTimeout(() => {
        companyInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  // Debounced/Filter suggestions
  const filteredSuggestions = POPULAR_COMPANIES.filter(c => 
    c.name.toLowerCase().includes(companySearch.toLowerCase())
  );

  const handleSelectCompany = (comp: typeof POPULAR_COMPANIES[0]) => {
    setValue("companyName", comp.name);
    setCompanySearch(comp.name);
    setMatchedLogoColor(comp.color);
    setShowSuggestions(false);
  };

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 600));

    const salaryString = data.salaryNotListed 
      ? "Not listed" 
      : data.salaryMax 
      ? `$${parseInt(data.salaryMax).toLocaleString()}` 
      : "$100,000";

    if (editingApp) {
      // Modify application stage and details
      editingApp.companyName = data.companyName;
      editingApp.roleTitle = data.roleTitle;
      editingApp.stage = data.stage;
      editingApp.dateApplied = data.dateApplied;
      editingApp.url = data.url;
      editingApp.salary = salaryString;
      editingApp.location = data.location || "Remote";
      editingApp.notes = data.notes || "";
      editingApp.logoColor = matchedLogoColor;
    } else {
      addApplication({
        companyName: data.companyName,
        roleTitle: data.roleTitle,
        stage: data.stage,
        dateApplied: data.dateApplied,
        url: data.url,
        salary: salaryString,
        location: data.location || "Remote",
        notes: data.notes || "",
        logoColor: matchedLogoColor,
        nudgeActive: data.stage === "Applied",
        nudgeMessage: data.stage === "Applied" ? "Applied 8 days ago · No response yet" : undefined
      });
    }

    setIsSubmitting(false);
    onClose();
  };

  // Keyboard shortcut Ctrl/Cmd + Enter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && isOpen) {
        handleSubmit(onSubmit)();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleSubmit]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50 backdrop-blur-xs"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-x-4 top-[5vh] md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-xl max-h-[90vh] bg-white border border-zinc-200 shadow-2xl rounded-2xl z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
              <h2 className="text-sm font-bold text-zinc-950 uppercase tracking-wider">
                {editingApp ? "Edit application" : "Add application"}
              </h2>
              <button onClick={onClose} className="p-1 rounded-full hover:bg-zinc-200 text-zinc-400 hover:text-zinc-600 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form Scrollable Area */}
            <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-6 text-xs font-semibold text-zinc-700">
              
              {/* Row 1: Company Autocomplete */}
              <div className="relative">
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Company Name *</label>
                <div className="flex gap-3">
                  <div className={`h-9 w-9 rounded-lg ${matchedLogoColor} flex items-center justify-center font-bold text-sm shrink-0 border border-zinc-200/20`}>
                    {companySearch ? companySearch[0].toUpperCase() : "?"}
                  </div>
                  <div className="relative flex-1">
                    <input 
                      type="text" 
                      placeholder="e.g. Stripe, Google, Linear"
                      value={companySearch}
                      ref={companyInputRef}
                      onChange={(e) => {
                        setCompanySearch(e.target.value);
                        setValue("companyName", e.target.value, { shouldValidate: true });
                        setShowSuggestions(true);
                      }}
                      onFocus={() => setShowSuggestions(true)}
                      onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    
                    {/* Suggestions dropdown */}
                    {showSuggestions && filteredSuggestions.length > 0 && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-zinc-200 rounded-lg shadow-lg z-50 py-1.5 max-h-48 overflow-y-auto">
                        {filteredSuggestions.map(comp => (
                          <button
                            type="button"
                            key={comp.name}
                            onClick={() => handleSelectCompany(comp)}
                            className="w-full text-left px-4 py-2 hover:bg-zinc-50 text-xs font-semibold text-zinc-800 flex items-center gap-2"
                          >
                            <span className={`h-4 w-4 rounded ${comp.color} flex items-center justify-center text-[8px] font-bold`}>{comp.name[0]}</span>
                            {comp.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                {errors.companyName && <p className="text-[10px] text-rose-600 mt-1 font-semibold flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" /> {(errors.companyName as any).message}</p>}
              </div>

              {/* Row 2: Role Title */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Role Title *</label>
                <input 
                  type="text" 
                  placeholder="e.g. Senior Product Designer"
                  {...register("roleTitle")}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
                 {errors.roleTitle && <p className="text-[10px] text-rose-600 mt-1 font-semibold flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" /> {(errors.roleTitle as any).message}</p>}
              </div>

              {/* Row 3: Stage select */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Stage *</label>
                <Controller 
                  name="stage"
                  control={control}
                  render={({ field }) => (
                    <select 
                      {...field}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="Wishlist">Saved</option>
                      <option value="Applied">Applied</option>
                      <option value="Phone Screen">Phone Screen</option>
                      <option value="Interviewing">Interview</option>
                      <option value="Offer">Offer</option>
                      <option value="Archived">Rejected</option>
                    </select>
                  )}
                />
              </div>

              {/* Row 4: Application date & Location quick selects */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Date Applied *</label>
                  <input 
                    type="date" 
                    {...register("dateApplied")}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Location</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Remote, NYC"
                    {...register("location")}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  <div className="mt-2 flex gap-1.5">
                    {["Remote", "Hybrid", "Onsite"].map(type => (
                      <button
                        type="button"
                        key={type}
                        onClick={() => setValue("location", type)}
                        className="bg-zinc-100 hover:bg-zinc-200 text-zinc-600 px-2 py-0.5 rounded text-[10px]"
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 5: Salary Fields */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider">Salary Range</label>
                  <label className="flex items-center gap-1.5 font-bold text-zinc-500 cursor-pointer">
                    <input 
                      type="checkbox" 
                      {...register("salaryNotListed")}
                      className="rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Not listed</span>
                  </label>
                </div>

                {!watchSalaryNotListed && (
                  <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                      <span className="absolute left-2.5 top-2.5 text-zinc-400"><DollarSign className="h-3.5 w-3.5" /></span>
                      <input 
                        type="number" 
                        placeholder="Min"
                        {...register("salaryMin")}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg pl-8 pr-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                    <span className="text-zinc-300">–</span>
                    <div className="relative flex-1">
                      <span className="absolute left-2.5 top-2.5 text-zinc-400"><DollarSign className="h-3.5 w-3.5" /></span>
                      <input 
                        type="number" 
                        placeholder="Max"
                        {...register("salaryMax")}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg pl-8 pr-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Row 6: Job URL */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Job URL</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2.5 text-zinc-400"><Link className="h-3.5 w-3.5" /></span>
                  <input 
                    type="text" 
                    placeholder="https://example.com/job"
                    {...register("url")}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg pl-8 pr-3 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                 {errors.url && <p className="text-[10px] text-rose-600 mt-1 font-semibold flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" /> {(errors.url as any).message}</p>}
              </div>

              {/* Row 7: Notes */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Notes</label>
                <textarea 
                  rows={3}
                  placeholder="Anything worth remembering about this opportunity..."
                  {...register("notes")}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-xs outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-zinc-700 leading-relaxed"
                />
              </div>

            </form>

            {/* Footer Buttons */}
            <div className="px-6 py-4 border-t border-zinc-100 bg-zinc-50/50 flex justify-between items-center">
              {editingApp ? (
                <button
                  type="button"
                  onClick={() => setIsDeleting(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-200 hover:border-rose-300 text-rose-600 bg-white hover:bg-rose-50 px-3 text-xs font-semibold transition-all"
                >
                  <Trash2 className="h-4 w-4" /> Delete Card
                </button>
              ) : (
                <div />
              )}

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 px-4 text-xs font-semibold text-zinc-700 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!isValid || isSubmitting}
                  onClick={handleSubmit(onSubmit)}
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 text-xs font-semibold text-white shadow-sm transition-all disabled:opacity-40 disabled:pointer-events-none"
                >
                  {isSubmitting ? "Saving..." : editingApp ? "Save changes" : "Create Card"}
                </button>
              </div>
            </div>
          </motion.div>

          {/* DELETE DOUBLE CONFIRMATION DIALOG */}
          <AnimatePresence>
            {isDeleting && (
              <>
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.5 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/60 z-[60]"
                  onClick={() => setIsDeleting(false)}
                />
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="fixed left-1/2 top-1/3 -translate-x-1/2 w-full max-w-sm bg-white border border-zinc-200 shadow-2xl rounded-xl z-[70] p-5 flex flex-col text-xs"
                >
                  <h4 className="font-bold text-zinc-950 text-sm">Delete application?</h4>
                  <p className="text-zinc-500 mt-2">
                    Are you sure you want to delete this tracker card? This action is permanent and cannot be undone.
                  </p>
                  <div className="mt-5 flex gap-3 self-end">
                    <button 
                      onClick={() => setIsDeleting(false)}
                      className="px-3 py-1.5 border border-zinc-200 hover:bg-zinc-50 rounded font-semibold text-zinc-600"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={() => {
                        if (editAppId) {
                          // Simple mock removal
                          useLaunchpadStore.setState(state => ({
                            applications: state.applications.filter(a => a.id !== editAppId)
                          }));
                        }
                        setIsDeleting(false);
                        onClose();
                      }}
                      className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  );
}
