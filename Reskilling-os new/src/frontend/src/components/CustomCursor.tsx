import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { useUIStore } from "../store/uiStore";

export function CustomCursor() {
  const [isCoarse, setIsCoarse] = useState(false);
  const { cursorVariant } = useUIStore();

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springX = useSpring(mouseX, { damping: 20, stiffness: 200 });
  const springY = useSpring(mouseY, { damping: 20, stiffness: 200 });

  useEffect(() => {
    setIsCoarse(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  useEffect(() => {
    if (isCoarse) return;
    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, [isCoarse, mouseX, mouseY]);

  useEffect(() => {
    if (isCoarse) return;
    const setCursor = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const cursorType = target
        .closest("[data-cursor]")
        ?.getAttribute("data-cursor");
      const store = useUIStore.getState();
      if (cursorType === "button") store.setCursorVariant("button");
      else if (cursorType === "text") store.setCursorVariant("text");
      else store.setCursorVariant("default");
    };
    window.addEventListener("mousemove", setCursor);
    return () => window.removeEventListener("mousemove", setCursor);
  }, [isCoarse]);

  if (isCoarse) return null;

  const ringSize = cursorVariant === "button" ? 48 : 24;

  return (
    <>
      {/* Dot */}
      <motion.div
        className="fixed pointer-events-none z-[9999] rounded-full"
        style={{
          width: cursorVariant === "text" ? 2 : 6,
          height: cursorVariant === "text" ? 20 : 6,
          backgroundColor: "#00E5A0",
          mixBlendMode: "screen",
          x: mouseX,
          y: mouseY,
          translateX: "-50%",
          translateY: "-50%",
          boxShadow: "0 0 8px rgba(0,229,160,0.8)",
        }}
      />
      {/* Ring */}
      <motion.div
        className="fixed pointer-events-none z-[9999] rounded-full"
        style={{
          width: ringSize,
          height: ringSize,
          border: "1.5px solid #4D7CFE",
          mixBlendMode: "screen",
          x: springX,
          y: springY,
          translateX: "-50%",
          translateY: "-50%",
          boxShadow:
            cursorVariant === "button"
              ? "0 0 12px rgba(0,229,160,0.5)"
              : undefined,
        }}
        animate={{ width: ringSize, height: ringSize }}
        transition={{ duration: 0.15 }}
      />
    </>
  );
}
