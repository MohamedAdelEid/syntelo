import { motion, useReducedMotion } from "motion/react";

export function MenuGlyph({ open }: { open: boolean }) {
  const reduce = useReducedMotion();
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
      {[-1, 1].map((side) => (
        <motion.path
          key={side}
          d="M3 12h18"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          className="origin-center"
          initial={false}
          animate={{
            y: open ? 0 : side * 3.5,
            rotate: open ? -side * 45 : 0,
            scaleX: open ? 0.9 : 1,
          }}
          transition={
            reduce
              ? { duration: 0 }
              : { type: "spring", stiffness: 370, damping: 28 }
          }
        />
      ))}
    </svg>
  );
}
