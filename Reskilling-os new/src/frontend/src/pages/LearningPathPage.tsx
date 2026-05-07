import { useNavigate } from "@tanstack/react-router";
import {
  CheckCircle,
  ChevronRight,
  Circle,
  Clock,
  DollarSign,
  Trophy,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const PHASES = [
  {
    id: 0,
    title: "Foundation",
    color: "#00E5A0",
    steps: [
      {
        id: 0,
        title: "TypeScript Deep Dive",
        time: "2 weeks",
        cost: "Free",
        desc: "Master generics, utility types, and strict mode. Build 3 real-world examples.",
      },
      {
        id: 1,
        title: "React Architecture Patterns",
        time: "3 weeks",
        cost: "Free",
        desc: "Compound components, render props, custom hooks, and performance optimization.",
      },
      {
        id: 2,
        title: "System Design 101",
        time: "2 weeks",
        cost: "$29",
        desc: "Load balancers, caching, databases at scale. Complete the Grokking course.",
      },
    ],
  },
  {
    id: 1,
    title: "Specialization",
    color: "#4D7CFE",
    steps: [
      {
        id: 3,
        title: "Node.js & Backend APIs",
        time: "4 weeks",
        cost: "Free",
        desc: "REST, GraphQL, authentication, rate limiting, and deployment.",
      },
      {
        id: 4,
        title: "Cloud & DevOps Basics",
        time: "3 weeks",
        cost: "$49",
        desc: "AWS fundamentals, Docker, CI/CD pipelines. Pass the AWS Cloud Practitioner.",
      },
      {
        id: 5,
        title: "Open Source Contribution",
        time: "Ongoing",
        cost: "Free",
        desc: "Contribute to 2 repos, build your GitHub signal, get community visibility.",
      },
    ],
  },
  {
    id: 2,
    title: "Career Launch",
    color: "#8B5CF6",
    steps: [
      {
        id: 6,
        title: "Interview Preparation",
        time: "3 weeks",
        cost: "$39",
        desc: "LeetCode patterns, system design mock interviews, behavioral prep.",
      },
      {
        id: 7,
        title: "Personal Brand",
        time: "2 weeks",
        cost: "Free",
        desc: "LinkedIn optimization, technical writing, Twitter/X presence.",
      },
      {
        id: 8,
        title: "Job Applications Sprint",
        time: "4 weeks",
        cost: "Free",
        desc: "Apply to 20+ roles, track pipeline, negotiate offers.",
      },
    ],
  },
];

export function LearningPathPage() {
  const navigate = useNavigate();
  const [completed, setCompleted] = useState<number[]>([0]);
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const currentStep = PHASES.flatMap((p) => p.steps).find(
    (s) => !completed.includes(s.id),
  );
  const totalSteps = PHASES.flatMap((p) => p.steps).length;
  const progressPct = (completed.length / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-[#080810] pt-24 pb-20 px-6">
      <div className="max-w-5xl mx-auto flex flex-col lg:flex-row gap-8">
        <div className="flex-1">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10"
          >
            <span className="font-syne text-xs tracking-[0.3em] text-white/30 uppercase">
              Your Learning Journey
            </span>
            <h1 className="font-syne text-4xl font-bold text-white mt-2">
              Learning Path
            </h1>
            <div className="flex items-center gap-3 mt-4">
              <div className="flex-1 h-2 rounded-full bg-white/5">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: "linear-gradient(90deg, #00E5A0, #4D7CFE)",
                    boxShadow: "0 0 10px rgba(0,229,160,0.4)",
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              </div>
              <span className="text-neon font-syne font-bold text-sm">
                {Math.round(progressPct)}%
              </span>
            </div>
          </motion.div>

          {PHASES.map((phase, pi) => (
            <div key={phase.id} className="mb-10">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: pi * 0.2 }}
                className="flex items-center gap-3 mb-5"
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center font-syne font-bold text-sm text-black"
                  style={{
                    background: phase.color,
                    boxShadow: `0 0 15px ${phase.color}60`,
                  }}
                >
                  {pi + 1}
                </div>
                <h2
                  className="font-syne text-xl font-bold"
                  style={{ color: phase.color }}
                >
                  {phase.title}
                </h2>
                <div
                  className="flex-1 h-px"
                  style={{
                    background: `linear-gradient(90deg, ${phase.color}40, transparent)`,
                  }}
                />
              </motion.div>

              <div className="relative pl-10">
                <div
                  className="absolute left-3.5 top-0 bottom-0 w-px"
                  style={{
                    background: `linear-gradient(to bottom, ${phase.color}40, transparent)`,
                  }}
                />

                {phase.steps.map((step, si) => {
                  const isDone = completed.includes(step.id);
                  const isCurrent = step.id === currentStep?.id;
                  return (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: pi * 0.2 + si * 0.1 }}
                      className="relative mb-4"
                    >
                      <div className="absolute -left-10 top-5">
                        {isDone ? (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring" }}
                          >
                            <CheckCircle
                              size={20}
                              style={{
                                color: phase.color,
                                filter: `drop-shadow(0 0 6px ${phase.color})`,
                              }}
                            />
                          </motion.div>
                        ) : isCurrent ? (
                          <motion.div
                            className="w-5 h-5 rounded-full border-2"
                            style={{
                              borderColor: phase.color,
                              background: `${phase.color}20`,
                            }}
                            animate={{
                              boxShadow: [
                                `0 0 8px ${phase.color}60`,
                                `0 0 16px ${phase.color}90`,
                                `0 0 8px ${phase.color}60`,
                              ],
                            }}
                            transition={{
                              duration: 1.5,
                              repeat: Number.POSITIVE_INFINITY,
                            }}
                          />
                        ) : (
                          <Circle size={20} className="text-white/15" />
                        )}
                      </div>

                      <motion.div
                        whileHover={{ y: -2, borderColor: `${phase.color}40` }}
                        className={`backdrop-blur-xl border rounded-xl overflow-hidden cursor-pointer transition-all ${
                          isDone
                            ? "bg-white/3 border-white/5"
                            : isCurrent
                              ? "bg-white/5 border-white/15"
                              : "bg-white/3 border-white/5"
                        }`}
                        style={
                          isCurrent
                            ? { boxShadow: `0 0 20px ${phase.color}15` }
                            : {}
                        }
                        onClick={() =>
                          setExpandedStep(
                            expandedStep === step.id ? null : step.id,
                          )
                        }
                      >
                        <div className="px-5 py-4 flex items-center gap-4">
                          <div className="flex-1">
                            <p
                              className={`font-syne text-sm font-bold ${isDone ? "text-white/40 line-through" : "text-white"}`}
                            >
                              {step.title}
                            </p>
                            <div className="flex items-center gap-4 mt-1">
                              <span className="flex items-center gap-1 text-xs text-white/30 font-dmSans">
                                <Clock size={11} /> {step.time}
                              </span>
                              <span className="flex items-center gap-1 text-xs text-white/30 font-dmSans">
                                <DollarSign size={11} /> {step.cost}
                              </span>
                            </div>
                          </div>
                          <ChevronRight
                            size={16}
                            className={`text-white/20 transition-transform ${expandedStep === step.id ? "rotate-90" : ""}`}
                          />
                        </div>

                        <AnimatePresence>
                          {expandedStep === step.id && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="px-5 pb-4 border-t border-white/5">
                                <p className="text-white/50 font-dmSans text-sm mt-3 leading-relaxed">
                                  {step.desc}
                                </p>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Side panel */}
        <div className="w-full lg:w-72 shrink-0">
          <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6"
              style={{ boxShadow: "0 0 30px rgba(0,229,160,0.08)" }}
            >
              <p className="text-xs font-syne text-white/30 tracking-widest uppercase mb-4">
                Current Step
              </p>

              {currentStep ? (
                <>
                  <div className="flex justify-center mb-4">
                    <div className="relative w-24 h-24">
                      <svg
                        className="w-full h-full -rotate-90"
                        viewBox="0 0 80 80"
                        aria-hidden="true"
                      >
                        <circle
                          cx="40"
                          cy="40"
                          r="34"
                          fill="none"
                          stroke="rgba(255,255,255,0.05)"
                          strokeWidth="4"
                        />
                        <motion.circle
                          cx="40"
                          cy="40"
                          r="34"
                          fill="none"
                          stroke="#00E5A0"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeDasharray={`${2 * Math.PI * 34}`}
                          initial={{ strokeDashoffset: `${2 * Math.PI * 34}` }}
                          animate={{
                            strokeDashoffset: `${2 * Math.PI * 34 * (1 - progressPct / 100)}`,
                          }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                          style={{ filter: "drop-shadow(0 0 6px #00E5A0)" }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="font-syne font-bold text-xl text-neon">
                          {Math.round(progressPct)}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <h3 className="font-syne text-white font-bold text-center mb-1">
                    {currentStep.title}
                  </h3>
                  <div className="flex justify-center gap-4 mb-5">
                    <span className="flex items-center gap-1 text-xs text-white/30">
                      <Clock size={11} /> {currentStep.time}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-white/30">
                      <DollarSign size={11} /> {currentStep.cost}
                    </span>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setCompleted([...completed, currentStep.id])}
                    className="w-full py-3 rounded-xl font-syne font-bold text-sm text-black"
                    style={{
                      background: "linear-gradient(135deg, #00E5A0, #4D7CFE)",
                      boxShadow: "0 0 20px rgba(0,229,160,0.3)",
                    }}
                  >
                    Mark Complete
                  </motion.button>
                  <button
                    type="button"
                    onClick={() => navigate({ to: "/dashboard" })}
                    className="mt-3 w-full py-2 rounded-xl text-xs text-white/40 hover:text-white/70 border border-white/10 hover:border-white/20 transition-all font-dmSans"
                    data-ocid="path.secondary_button"
                  >
                    Back to Dashboard
                  </button>
                </>
              ) : (
                <div className="text-center py-4">
                  <Trophy
                    size={40}
                    className="text-neon mx-auto mb-3"
                    style={{
                      filter: "drop-shadow(0 0 10px rgba(0,229,160,0.5))",
                    }}
                  />
                  <p className="font-syne text-white font-bold">
                    Path Complete!
                  </p>
                  <p className="text-white/40 text-xs font-dmSans mt-1">
                    You've finished all steps
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate({ to: "/dashboard" })}
                    className="mt-4 text-xs text-electric hover:underline font-dmSans"
                  >
                    Go to Dashboard
                  </button>
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-4 backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-5"
            >
              <div className="flex justify-between">
                <div className="text-center">
                  <div className="font-syne font-bold text-2xl text-neon">
                    {completed.length}
                  </div>
                  <div className="text-xs text-white/30 font-dmSans">
                    Completed
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-syne font-bold text-2xl text-white">
                    {totalSteps - completed.length}
                  </div>
                  <div className="text-xs text-white/30 font-dmSans">
                    Remaining
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-syne font-bold text-2xl text-electric">
                    3
                  </div>
                  <div className="text-xs text-white/30 font-dmSans">
                    Phases
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
