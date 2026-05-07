import { useNavigate } from "@tanstack/react-router";
import {
  Briefcase,
  CheckCircle,
  Code2,
  Layers,
  Moon,
  Palette,
  Rocket,
  Star,
  Sun,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useUIStore } from "../store/uiStore";

const ROLES = [
  { id: "developer", label: "Developer", icon: <Code2 size={20} /> },
  { id: "designer", label: "Designer", icon: <Palette size={20} /> },
  { id: "manager", label: "Manager", icon: <Users size={20} /> },
  { id: "other", label: "Other", icon: <Star size={20} /> },
];

const GOALS = [
  { id: "upskill", label: "Upskill", icon: <TrendingUp size={16} /> },
  { id: "jobs", label: "Find Jobs", icon: <Briefcase size={16} /> },
  { id: "assess", label: "Assess Risk", icon: <Target size={16} /> },
  { id: "portfolio", label: "Build Portfolio", icon: <Layers size={16} /> },
];

export function OnboardingWizard() {
  const { setOnboardingComplete, setTheme, theme } = useUIStore();
  const [step, setStep] = useState(0);
  const [role, setRole] = useState("");
  const [goals, setGoals] = useState<string[]>([]);
  const [direction, setDirection] = useState(1);

  const totalSteps = 5;

  const goNext = () => {
    setDirection(1);
    setStep((s) => s + 1);
  };
  const goPrev = () => {
    setDirection(-1);
    setStep((s) => s - 1);
  };
  const skip = () => {
    setDirection(1);
    setStep(4);
  };
  const navigate = useNavigate();
  const finish = () => {
    setOnboardingComplete(true);
    navigate({ to: "/dashboard" });
  };

  const toggleGoal = (id: string) => {
    setGoals((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id],
    );
  };

  const stepVariants = {
    initial: (d: number) => ({ opacity: 0, x: d * 40 }),
    animate: {
      opacity: 1,
      x: 0,
    },
    exit: (d: number) => ({
      opacity: 0,
      x: d * -40,
      transition: { duration: 0.2 },
    }),
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: "rgba(8,8,16,0.95)", backdropFilter: "blur(20px)" }}
      data-ocid="onboarding.modal"
    >
      {/* Ambient orbs */}
      <div
        className="absolute w-96 h-96 rounded-full opacity-10 pointer-events-none"
        style={{
          background: "radial-gradient(circle, #00E5A0 0%, transparent 70%)",
          top: "-10%",
          right: "-5%",
        }}
      />
      <div
        className="absolute w-80 h-80 rounded-full opacity-8 pointer-events-none"
        style={{
          background: "radial-gradient(circle, #4D7CFE 0%, transparent 70%)",
          bottom: "-5%",
          left: "-5%",
        }}
      />

      <div className="w-full max-w-lg">
        {/* Progress bar */}
        <div className="flex gap-1.5 mb-8">
          {Array.from({ length: totalSteps }, (_, i) => i).map((i) => (
            <div
              key={i}
              className="flex-1 h-0.5 rounded-full overflow-hidden bg-white/10"
            >
              <motion.div
                className="h-full bg-neon"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: i <= step ? 1 : 0 }}
                transition={{ duration: 0.4, delay: i <= step ? 0 : 0 }}
                style={{ originX: 0 }}
              />
            </div>
          ))}
        </div>

        {/* Step content */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={stepVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {/* Step 0: Welcome */}
            {step === 0 && (
              <div className="text-center space-y-6">
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 200,
                    damping: 20,
                    delay: 0.1,
                  }}
                  className="w-20 h-20 mx-auto rounded-2xl glass flex items-center justify-center"
                  style={{ boxShadow: "0 0 40px rgba(0,229,160,0.3)" }}
                >
                  <Rocket className="w-9 h-9 text-neon" />
                </motion.div>
                <div>
                  <h1 className="font-syne text-3xl font-bold text-white mb-3">
                    Welcome to{" "}
                    <span className="text-gradient-hero">Reskilling OS</span>
                  </h1>
                  <p className="text-white/60 text-base leading-relaxed">
                    Your AI-powered career intelligence platform. Let&apos;s
                    personalize your experience in just a few steps.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={goNext}
                  className="px-8 py-3 rounded-xl bg-neon text-ink font-syne font-bold text-sm tracking-widest hover:shadow-neon-md transition-all"
                  data-ocid="onboarding.primary_button"
                >
                  GET STARTED
                </button>
              </div>
            )}

            {/* Step 1: Role */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="font-syne text-2xl font-bold text-white mb-2">
                    What&apos;s your role?
                  </h2>
                  <p className="text-white/50 text-sm">
                    We&apos;ll tailor the experience for you
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {ROLES.map((r) => (
                    <button
                      type="button"
                      key={r.id}
                      onClick={() => setRole(r.id)}
                      className={`glass rounded-xl p-4 flex flex-col items-center gap-3 transition-all border ${
                        role === r.id
                          ? "border-neon/50 bg-neon/10 text-neon"
                          : "border-white/8 text-white/60 hover:border-white/20 hover:text-white"
                      }`}
                      data-ocid="onboarding.button"
                    >
                      {r.icon}
                      <span className="text-sm font-medium">{r.label}</span>
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={skip}
                    className="text-xs text-white/30 hover:text-white/50 transition-colors"
                    data-ocid="onboarding.secondary_button"
                  >
                    Skip for now
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    disabled={!role}
                    className="px-6 py-2.5 rounded-xl bg-neon text-ink font-syne font-bold text-xs tracking-widest disabled:opacity-30 hover:shadow-neon-sm transition-all"
                    data-ocid="onboarding.primary_button"
                  >
                    NEXT
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Goals */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="font-syne text-2xl font-bold text-white mb-2">
                    What are your goals?
                  </h2>
                  <p className="text-white/50 text-sm">Select all that apply</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {GOALS.map((g) => (
                    <button
                      type="button"
                      key={g.id}
                      onClick={() => toggleGoal(g.id)}
                      className={`glass rounded-xl p-4 flex items-center gap-3 transition-all border ${
                        goals.includes(g.id)
                          ? "border-electric/50 bg-electric/10 text-electric"
                          : "border-white/8 text-white/60 hover:border-white/20 hover:text-white"
                      }`}
                      data-ocid="onboarding.checkbox"
                    >
                      {g.icon}
                      <span className="text-sm font-medium">{g.label}</span>
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={goPrev}
                      className="text-xs text-white/30 hover:text-white/50 transition-colors"
                      data-ocid="onboarding.secondary_button"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={skip}
                      className="text-xs text-white/30 hover:text-white/50 transition-colors"
                      data-ocid="onboarding.secondary_button"
                    >
                      Skip
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={goNext}
                    className="px-6 py-2.5 rounded-xl bg-neon text-ink font-syne font-bold text-xs tracking-widest hover:shadow-neon-sm transition-all"
                    data-ocid="onboarding.primary_button"
                  >
                    NEXT
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Theme */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="font-syne text-2xl font-bold text-white mb-2">
                    Choose your theme
                  </h2>
                  <p className="text-white/50 text-sm">
                    Pick a visual style you love
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setTheme("dark")}
                    className={`rounded-xl p-5 flex flex-col items-center gap-3 transition-all border ${
                      theme === "dark"
                        ? "border-neon/50 bg-neon/10"
                        : "border-white/8 bg-white/3 hover:border-white/20"
                    }`}
                    data-ocid="onboarding.toggle"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#080810] flex items-center justify-center border border-white/10">
                      <Moon className="w-5 h-5 text-neon" />
                    </div>
                    <span className="text-sm font-medium text-white">
                      Dark Mode
                    </span>
                    <span className="text-xs text-white/40">
                      Neon on deep space
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme("light")}
                    className={`rounded-xl p-5 flex flex-col items-center gap-3 transition-all border ${
                      theme === "light"
                        ? "border-electric/50 bg-electric/10"
                        : "border-white/8 bg-white/3 hover:border-white/20"
                    }`}
                    data-ocid="onboarding.toggle"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#f0f2ff] flex items-center justify-center border border-gray-200">
                      <Sun className="w-5 h-5 text-electric" />
                    </div>
                    <span className="text-sm font-medium text-white">
                      Light Mode
                    </span>
                    <span className="text-xs text-white/40">
                      Crisp and bright
                    </span>
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={goPrev}
                      className="text-xs text-white/30 hover:text-white/50 transition-colors"
                      data-ocid="onboarding.secondary_button"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={skip}
                      className="text-xs text-white/30 hover:text-white/50 transition-colors"
                      data-ocid="onboarding.secondary_button"
                    >
                      Skip
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={goNext}
                    className="px-6 py-2.5 rounded-xl bg-neon text-ink font-syne font-bold text-xs tracking-widest hover:shadow-neon-sm transition-all"
                    data-ocid="onboarding.primary_button"
                  >
                    NEXT
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Complete */}
            {step === 4 && (
              <div className="text-center space-y-6">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15 }}
                  className="w-20 h-20 mx-auto rounded-full flex items-center justify-center"
                  style={{
                    background:
                      "linear-gradient(135deg, #00E5A0 0%, #4D7CFE 100%)",
                    boxShadow: "0 0 60px rgba(0,229,160,0.4)",
                  }}
                >
                  <CheckCircle className="w-10 h-10 text-white" />
                </motion.div>
                <div>
                  <h2 className="font-syne text-3xl font-bold text-white mb-3">
                    You&apos;re{" "}
                    <span className="text-gradient-hero">ready!</span>
                  </h2>
                  <p className="text-white/60 text-base leading-relaxed">
                    Your Reskilling OS experience is personalized and ready.
                    Explore AI risk scores, take quizzes, and build your
                    learning path.
                  </p>
                </div>
                {/* Confetti-like particles */}
                <div className="relative h-16 overflow-hidden">
                  {Array.from({ length: 20 }, (_, i) => i).map((i) => (
                    <motion.div
                      key={i}
                      className="absolute w-1.5 h-1.5 rounded-full"
                      style={{
                        left: `${5 + i * 4.7}%`,
                        top: "50%",
                        backgroundColor: [
                          "#00E5A0",
                          "#4D7CFE",
                          "#8B5CF6",
                          "#FF6B6B",
                        ][i % 4],
                      }}
                      initial={{ y: 0, opacity: 1 }}
                      animate={{
                        y: [-10, -40, -20],
                        opacity: [1, 1, 0],
                        x: [(i % 3) * 5 - 5, (i % 5) * 8 - 20],
                      }}
                      transition={{
                        duration: 1.5,
                        delay: i * 0.05,
                        repeat: Number.POSITIVE_INFINITY,
                        repeatDelay: 0.5,
                      }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={finish}
                  className="px-10 py-3.5 rounded-xl font-syne font-bold text-sm tracking-widest text-ink transition-all hover:scale-105"
                  style={{
                    background:
                      "linear-gradient(135deg, #00E5A0 0%, #4D7CFE 100%)",
                    boxShadow: "0 0 30px rgba(0,229,160,0.4)",
                  }}
                  data-ocid="onboarding.primary_button"
                >
                  ENTER RESKILLING OS
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
