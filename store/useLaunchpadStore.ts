import { create } from "zustand";

export interface Application {
  id: string;
  companyName: string;
  roleTitle: string;
  stage: "Wishlist" | "Applied" | "Phone Screen" | "Interviewing" | "Offer" | "Archived";
  dateApplied: string;
  salary: string;
  location: string;
  notes: string;
  url?: string;
  nudgeActive: boolean;
  nudgeMessage?: string;
  interviewDate?: string;
  logoColor?: string;
}

export interface Contact {
  id: string;
  name: string;
  role: string;
  companyName: string;
  email: string;
  lastContact: string;
}

export interface ActivityEvent {
  id: string;
  type: "addition" | "move" | "note" | "interview";
  message: string;
  timestamp: string;
}

interface LaunchpadStore {
  user: {
    name: string;
    targetRole: string;
    searchStartDate: string;
  };
  applications: Application[];
  contacts: Contact[];
  activities: ActivityEvent[];
  notifications: { id: string; message: string; read: boolean; timestamp: string }[];
  loading: boolean;
  sidebarCollapsed: boolean;
  
  // Actions
  setLoading: (loading: boolean) => void;
  addApplication: (app: Omit<Application, "id">) => void;
  moveApplication: (id: string, newStage: Application["stage"]) => void;
  dismissNudge: (id: string) => void;
  snoozeNudge: (id: string, days: number) => void;
  addActivity: (type: ActivityEvent["type"], message: string) => void;
  clearAllData: () => void;
  toggleSidebar: () => void;
  updateUser: (user: Partial<LaunchpadStore["user"]>) => void;
}

const mockApplications: Application[] = [
  {
    id: "app-1",
    companyName: "Stripe",
    roleTitle: "Product Designer",
    stage: "Applied",
    dateApplied: "2026-06-18",
    salary: "$140,000",
    location: "Remote",
    notes: "Followed up with lead recruiter Sarah Connor.",
    nudgeActive: true,
    nudgeMessage: "Applied 8 days ago · No response yet",
    logoColor: "bg-indigo-600 text-white"
  },
  {
    id: "app-2",
    companyName: "Linear",
    roleTitle: "Senior Product Designer",
    stage: "Interviewing",
    dateApplied: "2026-06-12",
    salary: "$165,000",
    location: "Remote",
    notes: "Technical portfolio review scheduled. Prep behavioral questions.",
    nudgeActive: false,
    interviewDate: "2026-06-27T14:00:00", // Tomorrow
    logoColor: "bg-zinc-950 text-white"
  },
  {
    id: "app-3",
    companyName: "Vercel",
    roleTitle: "Product Designer",
    stage: "Phone Screen",
    dateApplied: "2026-06-22",
    salary: "$150,000",
    location: "Hybrid (NYC)",
    notes: "HR screen went well. Waiting for next step announcement.",
    nudgeActive: false,
    logoColor: "bg-black text-white"
  },
  {
    id: "app-4",
    companyName: "Figma",
    roleTitle: "Interaction Designer",
    stage: "Wishlist",
    dateApplied: "2026-06-25",
    salary: "$155,000",
    location: "San Francisco",
    notes: "Referral code from John at Figma.",
    nudgeActive: false,
    logoColor: "bg-rose-500 text-white"
  }
];

const mockContacts: Contact[] = [
  { id: "con-1", name: "Sarah Connor", role: "Recruiting Manager", companyName: "Stripe", email: "sarah@stripe.com", lastContact: "2 days ago" },
  { id: "con-2", name: "John Doe", role: "Design Partner", companyName: "Figma", email: "john@figma.com", lastContact: "1 week ago" }
];

const mockActivities: ActivityEvent[] = [
  { id: "act-1", type: "interview", message: "Scheduled Technical Loop with Linear", timestamp: "2 hours ago" },
  { id: "act-2", type: "addition", message: "Added Figma to Wishlist pipeline", timestamp: "5 hours ago" },
  { id: "act-3", type: "move", message: "Moved Vercel to Phone Screen stage", timestamp: "Yesterday" },
  { id: "act-4", type: "note", message: "Added contact info for Sarah Connor @ Stripe", timestamp: "2 days ago" }
];

const mockNotifications = [
  { id: "not-1", message: "Stripe nudge: Time to send follow-up email.", read: false, timestamp: "9:00 AM" },
  { id: "not-2", message: "Linear interview scheduled for tomorrow at 2:00 PM.", read: false, timestamp: "Yesterday" }
];

export const useLaunchpadStore = create<LaunchpadStore>((set) => ({
  user: {
    name: "Maya",
    targetRole: "Product Designer",
    searchStartDate: "2026-06-08", // Week 3
  },
  applications: mockApplications,
  contacts: mockContacts,
  activities: mockActivities,
  notifications: mockNotifications,
  loading: false,
  sidebarCollapsed: false,

  setLoading: (loading) => set({ loading }),
  
  addApplication: (app) => set((state) => {
    const newApp: Application = {
      ...app,
      id: `app-${Date.now()}`,
    };
    
    const newActivity: ActivityEvent = {
      id: `act-${Date.now()}`,
      type: "addition",
      message: `Added ${app.companyName} to ${app.stage} pipeline`,
      timestamp: "Just now"
    };

    return {
      applications: [newApp, ...state.applications],
      activities: [newActivity, ...state.activities]
    };
  }),

  moveApplication: (id, newStage) => set((state) => {
    let company = "";
    let role = "";
    const updatedApps = state.applications.map((app) => {
      if (app.id === id) {
        company = app.companyName;
        role = app.roleTitle;
        return { ...app, stage: newStage };
      }
      return app;
    });

    const newActivity: ActivityEvent = {
      id: `act-${Date.now()}`,
      type: "move",
      message: `Moved ${company} (${role}) to ${newStage}`,
      timestamp: "Just now"
    };

    return {
      applications: updatedApps,
      activities: [newActivity, ...state.activities]
    };
  }),

  dismissNudge: (id) => set((state) => ({
    applications: state.applications.map((app) => 
      app.id === id ? { ...app, nudgeActive: false } : app
    )
  })),

  snoozeNudge: (id, days) => set((state) => ({
    applications: state.applications.map((app) => 
      app.id === id ? { ...app, nudgeActive: false, nudgeMessage: `Snoozed for ${days} days` } : app
    )
  })),

  addActivity: (type, message) => set((state) => ({
    activities: [
      { id: `act-${Date.now()}`, type, message, timestamp: "Just now" },
      ...state.activities
    ]
  })),

  clearAllData: () => set({
    applications: [],
    contacts: [],
    activities: [],
    notifications: []
  }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  updateUser: (newUser) => set((state) => ({
    user: { ...state.user, ...newUser }
  }))
}));
