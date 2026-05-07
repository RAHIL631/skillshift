import { useAnimation, useInView } from "motion/react";
import { useEffect, useRef } from "react";

export function useScrollReveal(_threshold?: number) {
  const ref = useRef<HTMLDivElement>(null);
  const controls = useAnimation();
  const inView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (inView) controls.start("show");
  }, [inView, controls]);

  return [ref, controls] as const;
}
