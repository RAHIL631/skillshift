import { useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  TrendingUp,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

const RISK_SCORE = 62;

const FACTORS = [
  {
    label: "Technical Skills",
    score: 74,
    icon: <Zap size={18} />,
    color: "#00E5A0",
    desc: "Strong core competencies. TypeScript and React are solid.",
  },
  {
    label: "Market Demand",
    score: 58,
    icon: <TrendingUp size={18} />,
    color: "#4D7CFE",
    desc: "Your stack is in demand, but AI/ML skills are increasingly expected.",
  },
  {
    label: "Experience Gap",
    score: 45,
    icon: <BookOpen size={18} />,
    color: "#F59E0B",
    desc: "3-year gap vs senior roles in your target segment.",
  },
  {
    label: "Learning Velocity",
    score: 82,
    icon: <Briefcase size={18} />,
    color: "#8B5CF6",
    desc: "You learn fast. This is your biggest competitive advantage.",
  },
];

const TASKS = [
  {
    title: "Build a production-grade TypeScript project",
    items: [
      "Set up strict tsconfig",
      "Use generics and utility types",
      "Add Zod for runtime validation",
    ],
  },
  {
    title: "Learn system design fundamentals",
    items: [
      "Study distributed systems",
      "Practice load balancer design",
      "Review CAP theorem",
    ],
  },
  {
    title: "Contribute to open source",
    items: [
      "Find a mid-size repo in your stack",
      "Fix 2 issues",
      "Submit 1 feature PR",
    ],
  },
  {
    title: "Prepare behavioral interview answers",
    items: [
      "Craft 5 STAR stories",
      "Record yourself answering",
      "Get feedback from a peer",
    ],
  },
  {
    title: "Set up a personal brand",
    items: [
      "Update LinkedIn with metrics",
      "Write 2 technical posts",
      "Engage in 3 communities",
    ],
  },
];

const TIMELINE = [
  {
    month: "Month 1",
    title: "Foundation Solidified",
    desc: "Complete 2 tasks, update resume",
  },
  {
    month: "Month 2",
    title: "Visibility Built",
    desc: "First OSS contribution live",
  },
  {
    month: "Month 3",
    title: "Pipeline Active",
    desc: "5+ interviews scheduled",
  },
  {
    month: "Month 4",
    title: "Offer in Hand",
    desc: "Negotiate with confidence",
  },
  {
    month: "Month 5",
    title: "Risk Score: 25",
    desc: "From 62 → 25. You made it.",
  },
];

function riskColor(score: number) {
  if (score < 40) return "#00E5A0";
  if (score < 65) return "#F59E0B";
  return "#FF6B6B";
}

export function RiskPage() {
  const navigate = useNavigate();
  const [needle, setNeedle] = useState(-150);
  const [openTask, setOpenTask] = useState<number | null>(null);

  const targetAngle = -150 + (RISK_SCORE / 100) * 300;

  useEffect(() => {
    const timer = setTimeout(() => setNeedle(targetAngle), 500);
    return () => clearTimeout(timer);
  }, [targetAngle]);

  const color = riskColor(RISK_SCORE);
  const size = 280;
  const cx = size / 2;
  const cy = size / 2 + 20;
  const r = 110;
  const startAngle = -150;
  const endAngle = 150;
  const totalArc = endAngle - startAngle;

  const polarToCartesian = (angle: number) => {
    const rad = (angle - 90) * (Math.PI / 180);
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const describeArc = (start: number, end: number) => {
    const s = polarToCartesian(start);
    const e = polarToCartesian(end);
    const large = end - start > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
  };

  const zones = [
    { start: startAngle, end: startAngle + totalArc * 0.4, color: "#00E5A0" },
    {
      start: startAngle + totalArc * 0.4,
      end: startAngle + totalArc * 0.7,
      color: "#F59E0B",
    },
    { start: startAngle + totalArc * 0.7, end: endAngle, color: "#FF6B6B" },
  ];

  return (
    <div className="min-h-screen bg-[#080810] pt-24 pb-20 px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <span className="font-syne text-xs tracking-[0.3em] text-white/30 uppercase">
            Career Risk Assessment
          </span>
          <h1 className="font-syne text-4xl font-bold text-white mt-2">
            Your Risk Score
          </h1>
          <p className="text-white/50 font-dmSans text-sm mt-2">
            Honest. Contextual. Actionable.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center mb-12"
        >
          <div
            className="relative"
            style={{ width: size, height: size * 0.75 }}
          >
            <svg
              width={size}
              height={size * 0.75}
              viewBox={`0 0 ${size} ${size * 0.75}`}
              aria-label={`Risk score: ${RISK_SCORE}`}
            >
              <title>Career risk gauge showing score {RISK_SCORE}</title>
              <path
                d={describeArc(startAngle, endAngle)}
                fill="none"
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {zones.map((z) => (
                <motion.path
                  key={z.color}
                  d={describeArc(z.start, z.end)}
                  fill="none"
                  stroke={z.color}
                  strokeWidth="12"
                  strokeLinecap="round"
                  style={{ filter: `drop-shadow(0 0 6px ${z.color}60)` }}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.2, delay: 0.4 }}
                />
              ))}
              <motion.line
                x1={cx}
                y1={cy}
                x2={cx + (r - 20) * Math.cos(((needle - 90) * Math.PI) / 180)}
                y2={cy + (r - 20) * Math.sin(((needle - 90) * Math.PI) / 180)}
                stroke={color}
                strokeWidth="3"
                strokeLinecap="round"
                animate={{
                  x2: cx + (r - 20) * Math.cos(((needle - 90) * Math.PI) / 180),
                  y2: cy + (r - 20) * Math.sin(((needle - 90) * Math.PI) / 180),
                }}
                transition={{ type: "spring", stiffness: 60, damping: 12 }}
                style={{ filter: `drop-shadow(0 0 8px ${color})` }}
              />
              <circle
                cx={cx}
                cy={cy}
                r="6"
                fill={color}
                style={{ filter: `drop-shadow(0 0 10px ${color})` }}
              />
            </svg>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-center">
              <motion.div
                className="font-syne font-bold text-5xl"
                style={{ color }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
              >
                {RISK_SCORE}
              </motion.div>
              <div className="text-white/40 font-dmSans text-xs mt-1">
                RISK SCORE
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 mb-8 flex items-start gap-4"
        >
          <AlertTriangle
            size={20}
            className="text-yellow-400 mt-0.5 shrink-0"
          />
          <div>
            <p className="font-syne text-white font-bold mb-1">
              Moderate Risk — You have real assets to build on
            </p>
            <p className="text-white/60 font-dmSans text-sm leading-relaxed">
              A score of 62 means your skills are solid, but the market is
              moving fast. You're not in danger — but without deliberate
              upskilling in the next 3–6 months, the gap widens. The good news:
              your learning velocity is in the top 20%.
            </p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {FACTORS.map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + i * 0.1 }}
              whileHover={{ y: -2, boxShadow: `0 0 30px ${f.color}20` }}
              className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-5 transition-all"
            >
              <div className="flex items-center gap-2 mb-3">
                <span style={{ color: f.color }}>{f.icon}</span>
                <span className="font-syne text-xs tracking-widest text-white/60 uppercase">
                  {f.label}
                </span>
              </div>
              <div
                className="font-syne font-bold text-3xl mb-2"
                style={{ color: f.color }}
              >
                {f.score}
              </div>
              <div className="h-1.5 rounded-full bg-white/5 mb-3">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: f.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${f.score}%` }}
                  transition={{ duration: 1, delay: 1 + i * 0.1 }}
                />
              </div>
              <p className="text-white/50 text-xs font-dmSans leading-relaxed">
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mb-8"
        >
          <h2 className="font-syne text-lg text-white mb-4">Task Breakdown</h2>
          <div className="flex flex-col gap-2">
            {TASKS.map((task, i) => (
              <motion.div
                key={task.title}
                className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl overflow-hidden"
                whileHover={{ borderColor: "rgba(0,229,160,0.2)" }}
              >
                <button
                  type="button"
                  className="w-full flex items-center justify-between px-5 py-4 text-left"
                  onClick={() => setOpenTask(openTask === i ? null : i)}
                >
                  <span className="font-dmSans text-sm text-white/80">
                    {task.title}
                  </span>
                  {openTask === i ? (
                    <ChevronUp size={16} className="text-neon" />
                  ) : (
                    <ChevronDown size={16} className="text-white/30" />
                  )}
                </button>
                <AnimatePresence>
                  {openTask === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-4 flex flex-col gap-2">
                        {task.items.map((item) => (
                          <div
                            key={item}
                            className="flex items-center gap-2 text-xs text-white/50 font-dmSans"
                          >
                            <CheckCircle
                              size={12}
                              className="text-neon shrink-0"
                            />
                            {item}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
          className="mb-10"
        >
          <h2 className="font-syne text-lg text-white mb-6">
            AI-Predicted Path
          </h2>
          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-neon/40 via-electric/30 to-transparent" />
            {TIMELINE.map((item, i) => (
              <motion.div
                key={item.month}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.5 + i * 0.1 }}
                className="flex gap-5 mb-6 pl-14 relative"
              >
                <div
                  className="absolute left-[18px] w-4 h-4 rounded-full border-2 border-neon bg-[#080810]"
                  style={{ boxShadow: "0 0 10px rgba(0,229,160,0.5)" }}
                />
                <div>
                  <span className="text-xs font-syne text-neon/60 tracking-widest">
                    {item.month}
                  </span>
                  <p className="font-syne text-white font-bold text-sm">
                    {item.title}
                  </p>
                  <p className="text-white/40 font-dmSans text-xs mt-0.5">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <div className="flex gap-4">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate({ to: "/path" })}
            className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl font-syne font-bold tracking-widest text-sm text-black"
            style={{
              background: "linear-gradient(135deg, #00E5A0, #4D7CFE)",
              boxShadow: "0 0 30px rgba(0,229,160,0.4)",
            }}
          >
            Start Learning Path <ArrowRight size={18} />
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate({ to: "/quiz" })}
            className="px-6 py-4 rounded-xl font-syne text-sm border border-white/10 text-white/60 hover:text-white hover:border-white/30 transition-all flex items-center gap-2"
          >
            <RotateCcw size={16} /> Retake Quiz
          </motion.button>
        </div>
      </div>
    </div>
  );
}
