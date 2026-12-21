"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * TextRotate — pattern « Text Rotate » 21st.dev : rotation typographique
 * fluide (entrée par le bas + sortie vers le haut) réservée aux expertises
 * clés du hero. `aria-live="polite"` pour les lecteurs d'écran.
 */
export function TextRotate({
  phrases,
  interval = 2600,
  className,
}: {
  phrases: string[];
  interval?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % phrases.length), interval);
    return () => clearInterval(id);
  }, [phrases.length, interval]);

  return (
    <span className="relative inline-flex overflow-hidden align-baseline" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={phrases[index]}
          initial={{ y: "60%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-60%", opacity: 0 }}
          transition={{ duration: 0.38, ease: [0.21, 0.47, 0.32, 0.98] }}
          className={cn("inline-block text-flame", className)}
        >
          {phrases[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
