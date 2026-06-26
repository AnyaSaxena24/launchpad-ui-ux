# 🚀 Launchpad — Job Search Tracker for Modern Professionals

> Stop losing track. Start moving forward.

Launchpad replaces chaotic spreadsheets and scattered browser tabs with a calm, beautiful, and intelligent workspace — built for tracking every job application, contact, and interview loop in one place.

---

## ✨ Features

### 📋 Pipeline (Kanban Board)
- Drag-and-drop Kanban board with 6 stages: **Saved → Applied → Phone Screen → Interview → Offer → Archived**
- List view toggle for tabular browsing
- Advanced filters (stage, location, nudge status) and multi-column sorting
- Application detail drawer with notes, contact links, and stage history
- Confetti celebration animation when an application reaches the **Offer** stage

### 📊 Dashboard
- Live stats: total applications, active this week, response rate, upcoming interviews
- Activity feed with recent actions and timestamps
- Follow-up nudge cards for stale applications
- Upcoming interview panel with STAR story practice deep-links
- Notification center

### 👥 Contacts (CRM)
- Contact cards with role, company, relationship type, last interaction
- Interaction log per contact (phone screens, coffee chats, email follow-ups)
- Search, filter by relationship, and sort by name / company / last contact

### 🎓 Interview Prep
- STAR Story Builder — create and edit Situation → Task → Action → Result narratives
- Practice Mode with built-in stopwatch
- Question bank linked to STAR stories with a practice/mark-done toggle
- Company research notes per target company
- Auto-triggers practice when navigating from a scheduled interview card on the Dashboard

### 📈 Analytics
- Funnel conversion chart (application → response → interview → offer)
- Weekly activity bar chart
- Stage duration table with sortable columns
- Application heatmap calendar
- PDF export of full job search summary report

### ⚙️ Settings
- Candidate profile editing (name, target role, search start date)
- Inactivity nudge configuration
- Email digest toggle
- Workspace data reset (danger zone)

---

## 🎨 Design System

| Token | Value |
|---|---|
| Primary font | Inter |
| Mono font | JetBrains Mono |
| Primary accent | Indigo 600 (`#4F46E5`) |
| Background | Pastel gradient: `#E6F0FF → #F3E8FF → #FFE7F6` |
| Border radius | 8px (md), 12px (lg), 16px (xl), 24px (2xl) |
| Grid spacing | 8pt base grid |
| WCAG contrast | AA compliant (min 4.5:1 on all text) |

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org/) (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 + Vanilla CSS |
| Animations | [Framer Motion](https://www.framer.com/motion/) |
| Drag & Drop | [@dnd-kit](https://dndkit.com/) |
| Charts | [Recharts](https://recharts.org/) |
| PDF Export | [@react-pdf/renderer](https://react-pdf.org/) |
| Icons | [Lucide React](https://lucide.dev/) |
| State | [Zustand](https://zustand-demo.pmnd.rs/) |
| Confetti | [canvas-confetti](https://www.npmjs.com/package/canvas-confetti) |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/AnyaSaxena24/launchpad-ui-ux.git

# Navigate into the project
cd launchpad-ui-ux

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

---

## 📁 Project Structure

```
launchpad/
├── app/
│   ├── (app)/                  # App shell (sidebar, layout, keyboard shortcuts)
│   │   ├── layout.tsx          # Main app layout with sidebar + gradient
│   │   ├── dashboard/          # Dashboard page
│   │   ├── pipeline/           # Kanban pipeline page
│   │   ├── contacts/           # CRM contacts page
│   │   ├── prep/               # Interview prep page
│   │   ├── analytics/          # Analytics & reporting page
│   │   └── settings/           # Settings & preferences page
│   ├── (marketing)/            # Landing page (no sidebar)
│   ├── globals.css             # Global styles, gradient background, custom tokens
│   └── layout.tsx              # Root HTML layout
│
├── components/
│   ├── shared/
│   │   ├── sidebar.tsx         # Collapsible desktop sidebar
│   │   └── mobile-nav.tsx      # Mobile bottom tab bar
│   ├── AddApplicationModal.tsx
│   └── CommandPalette.tsx      # ⌘K global command palette
│
├── store/
│   ├── useLaunchpadStore.ts    # Global Zustand state (applications, contacts, etc.)
│   ├── useCommandPaletteStore.ts
│   ├── useHelpStore.ts
│   └── ReducedMotionProvider.tsx
│
├── hooks/
│   └── use-reduced-motion.ts   # Respects prefers-reduced-motion
│
├── lib/
│   └── animations/
│       ├── variants.ts         # Reusable Framer Motion variants
│       └── spring-configs.ts   # Spring animation config presets
│
└── tailwind.config.ts          # Design token configuration
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `⌘ K` | Open Command Palette |
| `⌘ N` | Add new application |
| `⌘ /` | Toggle keyboard shortcuts help |
| `Esc` | Close dialogs / modals |

---

## 📱 Responsive Design

Launchpad is fully responsive across:
- **Mobile** (< 768px) — bottom tab navigation, stacked layouts
- **Tablet** (768px–1024px) — condensed sidebar, adaptive panels
- **Desktop** (1024px+) — full sidebar, split-panel views
- **Ultra-wide** (1536px+) — max-width content containers

---

## ♿ Accessibility

- WCAG AA contrast compliance on all text elements
- Keyboard navigable interface
- `prefers-reduced-motion` support — animations are disabled for users who prefer it
- `aria-label` on all interactive icon buttons
- Minimum 44×44px touch targets on mobile

---

## 📄 License

MIT License — feel free to use, fork, and build on this project.

---

<div align="center">
  Built with ❤️ using Next.js, Framer Motion, and Tailwind CSS
</div>
