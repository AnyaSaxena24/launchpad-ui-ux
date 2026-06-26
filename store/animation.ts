// Animation constants for Launchpad Design System

export const durations = {
  fast: 0.1,      // 100ms: Hover checks, micro-actions
  normal: 0.2,    // 200ms: Accordions, tab swaps, simple fades
  slow: 0.3,      // 300ms: Modals opening, right-side drawer slide in
  page: 0.25,     // 250ms: Route transitions
  spring: 0.5,    // 500ms: Card drops, celebration overlays
};

export const easings = {
  standard: [0.4, 0, 0.2, 1], // ease-in-out
  out: [0, 0, 0.2, 1],        // ease-out
  in: [0.4, 0, 1, 1],         // ease-in
};

export const springs = {
  cardDrop: {
    type: "spring" as const,
    stiffness: 300,
    damping: 30,
  },
  modal: {
    type: "spring" as const,
    stiffness: 400,
    damping: 28,
  },
  drawer: {
    type: "spring" as const,
    stiffness: 350,
    damping: 25,
  },
  toast: {
    type: "spring" as const,
    stiffness: 380,
    damping: 26,
  },
};
