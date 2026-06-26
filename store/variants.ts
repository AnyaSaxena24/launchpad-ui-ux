import { durations, easings, springs } from "./animation";

// Helper to determine if we should bypass animations for reduced motion
export const getTransition = (reduced: boolean, defaultTransition: any) => {
  if (reduced) {
    return { duration: 0.01 }; // Instant/near-instant transition
  }
  return defaultTransition;
};

// 1. Page Transitions
export const pageVariants = (reduced: boolean) => ({
  initial: {
    opacity: 0,
    y: reduced ? 0 : 8,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: getTransition(reduced, {
      duration: durations.normal,
      ease: easings.out,
    }),
  },
  exit: {
    opacity: 0,
    transition: getTransition(reduced, {
      duration: durations.fast,
      ease: easings.in,
    }),
  },
});

// 2. Modals (Scale-In + Fade-In)
export const modalVariants = (reduced: boolean) => ({
  initial: {
    opacity: 0,
    scale: reduced ? 1 : 0.95,
  },
  animate: {
    opacity: 1,
    scale: 1,
    transition: getTransition(reduced, {
      duration: durations.normal,
      ease: easings.out,
    }),
  },
  exit: {
    opacity: 0,
    scale: reduced ? 1 : 0.95,
    transition: getTransition(reduced, {
      duration: durations.fast,
      ease: easings.in,
    }),
  },
});

// 3. Drawers (Slide from Right)
export const drawerVariants = (reduced: boolean) => ({
  initial: {
    x: reduced ? 0 : "100%",
    opacity: reduced ? 0 : 1,
  },
  animate: {
    x: 0,
    opacity: 1,
    transition: getTransition(reduced, springs.drawer),
  },
  exit: {
    x: reduced ? 0 : "100%",
    opacity: reduced ? 0 : 1,
    transition: getTransition(reduced, {
      duration: durations.fast,
      ease: easings.in,
    }),
  },
});

// 4. Mobile Bottom Sheets (Slide Up from Bottom)
export const bottomSheetVariants = (reduced: boolean) => ({
  initial: {
    y: reduced ? 0 : "100%",
    opacity: reduced ? 0 : 1,
  },
  animate: {
    y: 0,
    opacity: 1,
    transition: getTransition(reduced, springs.drawer),
  },
  exit: {
    y: reduced ? 0 : "100%",
    opacity: reduced ? 0 : 1,
    transition: getTransition(reduced, {
      duration: durations.fast,
      ease: easings.in,
    }),
  },
});

// 5. Toast Notifications
export const toastVariants = (reduced: boolean) => ({
  initial: {
    opacity: 0,
    y: reduced ? 0 : 20,
    scale: reduced ? 1 : 0.9,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: getTransition(reduced, springs.toast),
  },
  exit: {
    opacity: 0,
    x: reduced ? 0 : "100%",
    transition: getTransition(reduced, {
      duration: durations.fast,
      ease: easings.in,
    }),
  },
});

// 6. Command Palette
export const commandPaletteVariants = (reduced: boolean) => ({
  initial: {
    opacity: 0,
    scale: reduced ? 1 : 0.97,
  },
  animate: {
    opacity: 1,
    scale: 1,
    transition: getTransition(reduced, {
      duration: durations.normal,
      ease: easings.out,
    }),
  },
  exit: {
    opacity: 0,
    scale: reduced ? 1 : 0.97,
    transition: getTransition(reduced, {
      duration: durations.fast,
      ease: easings.in,
    }),
  },
});
