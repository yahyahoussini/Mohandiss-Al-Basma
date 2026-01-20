import { Variants } from 'framer-motion';

// Fade in from bottom
export const fadeInUp: Variants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
};

// Simple fade in
export const fadeIn: Variants = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
};

// Scale on hover (for cards)
export const scaleOnHover = {
    initial: { scale: 1 },
    hover: { scale: 1.02 },
    tap: { scale: 0.98 },
};

// Slide in from left
export const slideInLeft: Variants = {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
};

// Slide in from right
export const slideInRight: Variants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
};

// Stagger container (for grids/lists)
export const staggerContainer: Variants = {
    initial: {},
    animate: {
        transition: {
            staggerChildren: 0.1,
        },
    },
};

// Standard transition settings
export const defaultTransition = {
    duration: 0.3,
    ease: [0.4, 0, 0.2, 1], // easeInOut
};

// Respect user's motion preferences
export const getReducedMotion = () => {
    if (typeof window !== 'undefined') {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
};

// Get animation variants respecting user preferences
export const getAnimationProps = (variants: Variants) => {
    if (getReducedMotion()) {
        return {
            initial: false,
            animate: false,
            exit: false,
        };
    }
    return {
        initial: 'initial',
        animate: 'animate',
        exit: 'exit',
        variants,
        transition: defaultTransition,
    };
};
