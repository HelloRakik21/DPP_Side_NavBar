// Shared micro-interaction presets so every component moves the same way.
export const spring = { type: 'spring', stiffness: 500, damping: 34 } as const
export const fadeUp = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.18 },
}
export const press = { whileTap: { scale: 0.97 } }
