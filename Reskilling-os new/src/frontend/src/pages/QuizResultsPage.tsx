import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Trophy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const SKILLS_DATA = [
  { label: "System Design", color: "#00E5A0", base: 72 },
  { label: "TypeScript / JS", color: "#4D7CFE", base: 88 },
  { label: "React & Frontend", color: "#8B5CF6", base: 80 },
  { label: "Algorithms", color: "#F59E0B", base: 60 },
  { label: "DevOps", color: "#FF6B6B", base: 55 },
  { label: "Architecture", color: "#00E5A0", base: 68 },
];

export function QuizResultsPage() {
  const navigate = useNavigate();
  const raw = sessionStorage.getItem("quizScore");
  const { total = 5 } = raw ? JSON.parse(raw) : {};
  const pct = Math.round((total / 8) * 100);

  const [count, setCount] = useState(0);
  const [showSkills, setShowSkills] = useState(false);
  const [particles, setParticles] = useState<
    { id: number; x: number; y: number; color: string }[]
  >([]);
  const confettiDone = useRef(false);

  useEffect(() => {
    // Confetti particles
    if (!confettiDone.current) {
      confettiDone.current = true;
      const colors = ["#00E5A0", "#4D7CFE", "#8B5CF6", "#FF6B6B", "#F59E0B"];
      const p = Array.from({ length: 60 }, (_, i) => ({
        id: i,
        x: 20 + Math.random() * 60,
        y: -10,
        color: colors[Math.floor(Math.random() * colors.length)],
      }));
      setParticles(p);
    }

    // Count-up animation
    let start = 0;
    const step = () => {
      start += 2.5;
      if (start < pct) {
        setCount(Math.round(start));
        requestAnimationFrame(step);
      } else {
        setCount(pct);
        setTimeout(() => setShowSkills(true), 400);
      }
    };
    setTimeout(() => requestAnimationFrame(step), 600);
  }, [pct]);

  return (
    <div className="min-h-screen bg-[#080810] flex flex-col items-center justify-center p-6 pt-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,229,160,0.06)_0%,transparent_60%)]" />

      {/* Confetti */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute w-2 h-2 rounded-sm"
          style={{ left: `${p.x}%`, backgroundColor: p.color }}
          initial={{ y: -20, opacity: 1, rotate: 0 }}
          animate={{
            y: "110vh",
            opacity: [1, 1, 0],
            rotate: 720 + Math.random() * 360,
            x: (Math.random() - 0.5) * 200,
          }}
          transition={{
            duration: 2 + Math.random() * 2,
            ease: "easeIn",
            delay: Math.random() * 0.8,
          }}
        />
      ))}

      <div className="w-full max-w-2xl relative">
        {/* Score card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-10 text-center mb-6"
          style={{ boxShadow: "0 0 60px rgba(0,229,160,0.1)" }}
        >
          <motion.div
            className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{
              background: "rgba(0,229,160,0.15)",
              boxShadow: "0 0 30px rgba(0,229,160,0.3)",
            }}
            animate={{
              boxShadow: [
                "0 0 30px rgba(0,229,160,0.3)",
                "0 0 50px rgba(0,229,160,0.5)",
                "0 0 30px rgba(0,229,160,0.3)",
              ],
            }}
            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
          >
            <Trophy size={36} className="text-neon" />
          </motion.div>

          <div className="font-syne font-bold text-6xl text-white mb-1">
            {count}
            <span className="text-neon text-4xl">%</span>
          </div>
          <p className="text-white/50 font-dmSans text-sm mb-2">
            {total} / 8 correct
          </p>
          <p className="font-syne text-lg text-white">
            {pct >= 75
              ? "Excellent performance!"
              : pct >= 50
                ? "Good progress!"
                : "Room to grow!"}
          </p>
          <p className="text-white/40 font-dmSans text-sm mt-1">
            {pct >= 75
              ? "Your skills are well-mapped. Let's see where risks lie."
              : pct >= 50
                ? "Solid foundation. Some gaps to address."
                : "Every expert was once a beginner. Your path starts here."}
          </p>
        </motion.div>

        {/* Skill bars */}
        <AnimatePresence>
          {showSkills && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 mb-6"
            >
              <h3 className="font-syne text-sm tracking-widest text-white/50 mb-5 uppercase">
                Skill Breakdown
              </h3>
              <div className="flex flex-col gap-4">
                {SKILLS_DATA.map((skill, i) => {
                  const val = Math.min(
                    100,
                    skill.base +
                      (total - 4) * 4 +
                      Math.floor(Math.random() * 8),
                  );
                  return (
                    <div key={skill.label}>
                      <div className="flex justify-between mb-1.5">
                        <span className="text-sm font-dmSans text-white/70">
                          {skill.label}
                        </span>
                        <span
                          className="text-sm font-syne"
                          style={{ color: skill.color }}
                        >
                          {val}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{
                            background: skill.color,
                            boxShadow: `0 0 8px ${skill.color}80`,
                          }}
                          initial={{ width: 0 }}
                          animate={{ width: `${val}%` }}
                          transition={{
                            duration: 1,
                            delay: i * 0.1,
                            ease: "easeOut",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate({ to: "/risk" })}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-syne font-bold tracking-widest text-sm text-black"
          style={{
            background: "linear-gradient(135deg, #00E5A0, #4D7CFE)",
            boxShadow: "0 0 30px rgba(0,229,160,0.4)",
          }}
        >
          View My Risk Score <ArrowRight size={18} />
        </motion.button>
      </div>
    </div>
  );
}
