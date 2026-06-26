const wrap = (variant: any, reduced: boolean) => {
  if (reduced) {
    return {
      initial: {},
      animate: {},
      exit: {}
    };
  }
  return variant;
};

export const fadeIn = (reduced: boolean) => wrap({
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } }
}, reduced);

export const slideUp = (reduced: boolean) => wrap({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.4, 0, 0.2, 1] } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.15 } }
}, reduced);

export const slideRight = (reduced: boolean) => wrap({
  initial: { opacity: 0, x: 480 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.3, ease: [0, 0, 0.2, 1] } },
  exit: { opacity: 0, x: 480, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }
}, reduced);

export const slideUpMobile = (reduced: boolean) => wrap({
  initial: { y: '100%' },
  animate: { y: 0, transition: { type: 'spring', stiffness: 300, damping: 35 } },
  exit: { y: '100%', transition: { duration: 0.25, ease: [0.4, 0, 1, 1] } }
}, reduced);

export const scaleIn = (reduced: boolean) => wrap({
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1, transition: { duration: 0.2, ease: [0, 0, 0.2, 1] } },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.15 } }
}, reduced);

export const cardHover = (reduced: boolean) => {
  if (reduced) {
    return {
      rest: {},
      hover: {}
    };
  }
  return {
    rest: { y: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.07)' },
    hover: { y: -2, boxShadow: '0 8px 16px rgba(99,102,241,0.12)', transition: { duration: 0.15 } }
  };
};

export const staggerContainer = (reduced: boolean) => wrap({
  animate: { transition: { staggerChildren: 0.05 } }
}, reduced);

export const staggerItem = (reduced: boolean) => wrap({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.2 } }
}, reduced);

export const shakeVariant = (reduced: boolean) => {
  if (reduced) {
    return {
      shake: {}
    };
  }
  return {
    shake: {
      x: [0, -4, 4, -2, 2, 0],
      transition: { duration: 0.3, ease: 'easeInOut' }
    }
  };
};
