import { motion } from "motion/react";

interface GlowOrbProps {
  color: string;
  size: number;
  x: string;
  y: string;
  blur?: number;
  opacity?: number;
}

export function GlowOrb({
  color,
  size,
  x,
  y,
  blur = 80,
  opacity = 0.35,
}: GlowOrbProps) {
  return (
    <motion.div
      className="absolute pointer-events-none rounded-full"
      style={{
        width: size,
        height: size,
        left: x,
        top: y,
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        filter: `blur(${blur}px)`,
        opacity,
        transform: "translate(-50%, -50%)",
      }}
      animate={{
        scale: [1, 1.05, 1],
        opacity: [opacity, opacity * 1.2, opacity],
      }}
      transition={{
        duration: 4,
        repeat: Number.POSITIVE_INFINITY,
        ease: "easeInOut",
      }}
    />
  );
}
