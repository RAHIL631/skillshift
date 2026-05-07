import { useNavigate } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

const QUESTIONS = [
  {
    q: "Which architectural pattern best suits a high-traffic microservices API?",
    options: [
      "Monolithic",
      "Event-driven",
      "Layered MVC",
      "CQRS + Event Sourcing",
    ],
    correct: 3,
  },
  {
    q: "What is the primary benefit of TypeScript over JavaScript?",
    options: [
      "Faster runtime",
      "Static type safety",
      "Better browser support",
      "Smaller bundle size",
    ],
    correct: 1,
  },
  {
    q: "Which hook manages side effects in React?",
    options: ["useState", "useCallback", "useEffect", "useMemo"],
    correct: 2,
  },
  {
    q: "What does SOLID stand for in software engineering?",
    options: [
      "A security framework",
      "Design principles for OOP",
      "A testing methodology",
      "A CI/CD pipeline",
    ],
    correct: 1,
  },
  {
    q: "Which algorithm is optimal for finding shortest path in a weighted graph?",
    options: ["BFS", "DFS", "Dijkstra's", "Binary Search"],
    correct: 2,
  },
  {
    q: "What is 'Big O' notation used to describe?",
    options: [
      "Memory layout",
      "Algorithm time/space complexity",
      "API response size",
      "Database query depth",
    ],
    correct: 1,
  },
  {
    q: "Which CSS property creates a stacking context?",
    options: [
      "display: flex",
      "z-index with position",
      "margin: auto",
      "box-sizing: border-box",
    ],
    correct: 1,
  },
  {
    q: "What distinguishes a container from a virtual machine?",
    options: [
      "Containers have a full OS",
      "VMs are lighter weight",
      "Containers share the host kernel",
      "VMs use less memory",
    ],
    correct: 2,
  },
];

const TIMER_MAX = 30;

export function QuizPage() {
  const navigate = useNavigate();
  const [qi, setQi] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [timer, setTimer] = useState(TIMER_MAX);
  const scoresRef = useRef<boolean[]>([]);

  const handleAnswer = useCallback(
    (idx: number) => {
      if (answered) return;
      setSelected(idx);
      setAnswered(true);
      const updated = [...scoresRef.current, idx === QUESTIONS[qi].correct];
      scoresRef.current = updated;
      setTimeout(() => {
        if (qi < QUESTIONS.length - 1) {
          setQi((q) => q + 1);
          setSelected(null);
          setAnswered(false);
          setTimer(TIMER_MAX);
        } else {
          const total = updated.filter(Boolean).length;
          sessionStorage.setItem(
            "quizScore",
            JSON.stringify({ total, scores: updated }),
          );
          navigate({ to: "/quiz/results" });
        }
      }, 1000);
    },
    [answered, qi, navigate],
  );

  useEffect(() => {
    if (answered) return;
    const t = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          handleAnswer(-1);
          return TIMER_MAX;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [answered, handleAnswer]);

  const timerColor =
    timer > 20 ? "#00E5A0" : timer > 10 ? "#F59E0B" : "#FF6B6B";
  const timerPct = timer / TIMER_MAX;
  const r = 38;
  const circ = 2 * Math.PI * r;

  return (
    <div className="min-h-screen bg-[#080810] flex flex-col items-center justify-center p-6 pt-24">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(77,124,254,0.06)_0%,transparent_60%)]" />

      <div className="w-full max-w-2xl relative">
        <div className="flex gap-1.5 mb-8">
          {QUESTIONS.map((q, i) => (
            <div
              key={q.q}
              className={`flex-1 h-1 rounded-full transition-all duration-500 ${
                i < qi ? "bg-neon" : i === qi ? "bg-neon/60" : "bg-white/10"
              }`}
              style={i < qi ? { boxShadow: "0 0 6px rgba(0,229,160,0.5)" } : {}}
            />
          ))}
        </div>

        <div className="flex items-center justify-between mb-6">
          <span className="font-dmSans text-white/40 text-sm">
            Question {qi + 1} of {QUESTIONS.length}
          </span>
          <div className="relative w-14 h-14">
            <svg
              className="w-full h-full -rotate-90"
              viewBox="0 0 90 90"
              aria-hidden="true"
            >
              <circle
                cx="45"
                cy="45"
                r={r}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="4"
              />
              <motion.circle
                cx="45"
                cy="45"
                r={r}
                fill="none"
                stroke={timerColor}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={circ}
                animate={{ strokeDashoffset: circ * (1 - timerPct) }}
                transition={{ duration: 0.5 }}
                style={{ filter: `drop-shadow(0 0 6px ${timerColor})` }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span
                className="font-syne font-bold text-sm"
                style={{ color: timerColor }}
              >
                {timer}
              </span>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={qi}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <div
              className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-8 mb-4"
              style={{ boxShadow: "0 0 40px rgba(77,124,254,0.08)" }}
            >
              <p className="font-syne text-xl text-white leading-relaxed">
                {QUESTIONS[qi].q}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {QUESTIONS[qi].options.map((opt) => {
                const i = QUESTIONS[qi].options.indexOf(opt);
                let state = "default";
                if (answered) {
                  if (i === QUESTIONS[qi].correct) state = "correct";
                  else if (i === selected) state = "wrong";
                } else if (i === selected) state = "selected";

                return (
                  <motion.button
                    key={opt}
                    type="button"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}
                    whileHover={!answered ? { x: 6 } : {}}
                    whileTap={!answered ? { scale: 0.98 } : {}}
                    onClick={() => !answered && handleAnswer(i)}
                    className={`text-left px-5 py-4 rounded-xl border text-sm font-dmSans transition-all ${
                      state === "correct"
                        ? "border-neon/60 bg-neon/10 text-neon"
                        : state === "wrong"
                          ? "border-plasma/60 bg-plasma/10 text-plasma"
                          : state === "selected"
                            ? "border-electric/60 bg-electric/10 text-electric"
                            : "border-white/10 bg-white/5 text-white/70 hover:border-white/30 hover:text-white"
                    }`}
                  >
                    <span className="font-syne mr-3 opacity-50">
                      {String.fromCharCode(65 + i)}.
                    </span>
                    {opt}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-6 flex justify-between items-center">
          <button
            type="button"
            onClick={() => navigate({ to: "/dashboard" })}
            className="text-xs text-white/30 hover:text-white/60 font-dmSans transition-colors"
          >
            Exit quiz
          </button>
          {answered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 text-xs text-white/40 font-dmSans"
            >
              Next question <ChevronRight size={14} />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
