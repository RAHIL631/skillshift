import { useNavigate } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  Github,
  Linkedin,
  Upload,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const LOADING_MESSAGES = [
  "Analyzing your profile...",
  "Mapping your skills...",
  "Building your path...",
  "Calculating risk score...",
  "Preparing your dashboard...",
];

const QUICK_QUESTIONS = [
  {
    q: "Your primary role?",
    options: ["Frontend", "Backend", "Full Stack", "DevOps", "Data / ML"],
  },
  {
    q: "Years of experience?",
    options: ["< 1 year", "1–3 years", "3–6 years", "6–10 years", "10+ years"],
  },
  {
    q: "Current employment status?",
    options: ["Employed", "Freelancing", "Job hunting", "Student"],
  },
  {
    q: "Primary learning goal?",
    options: ["New skills", "Promotion", "Career switch", "Stay current"],
  },
  {
    q: "Preferred work style?",
    options: ["Remote", "Hybrid", "On-site", "Flexible"],
  },
];

export function IntroPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"full" | "quick" | "import">(
    "full",
  );
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadMsg, setLoadMsg] = useState(0);
  const [progress, setProgress] = useState(0);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [quickAnswers, setQuickAnswers] = useState<string[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [uploaded, setUploaded] = useState(false);

  const startLoading = () => {
    setLoading(true);
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 15;
      const m = Math.min(4, Math.floor(p / 20));
      setProgress(Math.min(100, p));
      setLoadMsg(m);
      if (p >= 100) {
        clearInterval(interval);
        setTimeout(() => navigate({ to: "/quiz" }), 600);
      }
    }, 300);
  };

  if (loading) {
    return (
      <LoadingScreen
        messages={LOADING_MESSAGES}
        messageIndex={loadMsg}
        progress={progress}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#080810] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(77,124,254,0.08)_0%,transparent_60%)]" />

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <span
          className="font-syne font-bold text-xl tracking-[0.2em] text-white"
          style={{ textShadow: "0 0 20px rgba(0,229,160,0.4)" }}
        >
          NEBULA AI
        </span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-2xl"
      >
        <div className="text-center mb-8">
          <h1 className="font-syne text-3xl font-bold text-white mb-2">
            Set Up Your Profile
          </h1>
          <p className="text-white/50 font-dmSans text-sm">
            Choose how you'd like to get started
          </p>
        </div>

        <div className="flex backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-1 mb-6">
          {(["full", "quick", "import"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setActiveTab(t);
                setStep(0);
              }}
              className={`flex-1 py-2.5 rounded-lg font-syne text-xs tracking-widest transition-all uppercase ${
                activeTab === t
                  ? "bg-neon/20 text-neon border border-neon/30"
                  : "text-white/40 hover:text-white/70"
              }`}
            >
              {t === "full"
                ? "Full Profile"
                : t === "quick"
                  ? "Quick Start"
                  : "Import"}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === "full" && (
              <FullProfileForm
                step={step}
                setStep={setStep}
                selectedSkills={selectedSkills}
                setSelectedSkills={setSelectedSkills}
                onComplete={startLoading}
              />
            )}
            {activeTab === "quick" && (
              <QuickStartForm
                questions={QUICK_QUESTIONS}
                answers={quickAnswers}
                setAnswers={setQuickAnswers}
                onComplete={startLoading}
              />
            )}
            {activeTab === "import" && (
              <ImportForm
                dragOver={dragOver}
                setDragOver={setDragOver}
                uploaded={uploaded}
                setUploaded={setUploaded}
                onComplete={startLoading}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function FullProfileForm({
  step,
  setStep,
  selectedSkills,
  setSelectedSkills,
  onComplete,
}: {
  step: number;
  setStep: (n: number) => void;
  selectedSkills: string[];
  setSelectedSkills: (s: string[]) => void;
  onComplete: () => void;
}) {
  const steps = ["Basic Info", "Skills", "Goals"];
  const ALL_SKILLS = [
    "React",
    "TypeScript",
    "Python",
    "Node.js",
    "AWS",
    "Docker",
    "ML/AI",
    "GraphQL",
    "Go",
    "Rust",
    "Java",
    "Kubernetes",
  ];
  const GOALS = [
    "Get a senior role",
    "Switch to a new field",
    "Grow my salary",
    "Build a side project",
    "Stay technically sharp",
  ];
  return (
    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-8">
      <div className="flex gap-2 mb-8">
        {steps.map((s, i) => (
          <div key={s} className="flex-1">
            <div
              className={`h-1 rounded-full transition-all ${i <= step ? "bg-neon shadow-[0_0_8px_rgba(0,229,160,0.5)]" : "bg-white/10"}`}
            />
            <p
              className={`text-xs mt-1.5 font-dmSans ${i === step ? "text-neon" : "text-white/30"}`}
            >
              {s}
            </p>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
        >
          {step === 0 && (
            <div className="flex flex-col gap-4">
              <FormInput label="Full Name" placeholder="Alex Johnson" />
              <FormInput
                label="Current Role"
                placeholder="Senior Frontend Engineer"
              />
              <FormInput label="Company / School" placeholder="Acme Corp" />
            </div>
          )}
          {step === 1 && (
            <div>
              <p className="text-white/60 font-dmSans text-sm mb-4">
                Select your skills (pick all that apply)
              </p>
              <div className="flex flex-wrap gap-2">
                {ALL_SKILLS.map((skill) => (
                  <motion.button
                    key={skill}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() =>
                      setSelectedSkills(
                        selectedSkills.includes(skill)
                          ? selectedSkills.filter((s) => s !== skill)
                          : [...selectedSkills, skill],
                      )
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-syne border transition-all ${
                      selectedSkills.includes(skill)
                        ? "border-neon/60 bg-neon/10 text-neon"
                        : "border-white/10 bg-white/5 text-white/60 hover:border-white/30"
                    }`}
                  >
                    {skill}
                  </motion.button>
                ))}
              </div>
            </div>
          )}
          {step === 2 && (
            <div>
              <p className="text-white/60 font-dmSans text-sm mb-3">
                What's your primary goal?
              </p>
              {GOALS.map((g) => (
                <motion.button
                  key={g}
                  type="button"
                  whileHover={{ x: 4 }}
                  className="w-full text-left px-4 py-3 mb-2 rounded-xl border border-white/10 bg-white/5 text-white/70 hover:border-neon/40 hover:text-white text-sm font-dmSans transition-all"
                >
                  {g}
                </motion.button>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex gap-3 mt-8">
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-white/50 hover:text-white text-sm font-syne transition-all"
          >
            <ChevronLeft size={16} /> Back
          </button>
        )}
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => (step < 2 ? setStep(step + 1) : onComplete())}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-syne font-bold text-sm text-black"
          style={{
            background: "linear-gradient(135deg, #00E5A0, #4D7CFE)",
            boxShadow: "0 0 20px rgba(0,229,160,0.3)",
          }}
        >
          {step < 2 ? "Continue" : "Launch My Journey"}{" "}
          <ChevronRight size={16} />
        </motion.button>
      </div>
    </div>
  );
}

function QuickStartForm({
  questions,
  answers,
  setAnswers,
  onComplete,
}: {
  questions: { q: string; options: string[] }[];
  answers: string[];
  setAnswers: (a: string[]) => void;
  onComplete: () => void;
}) {
  const [qi, setQi] = useState(0);
  const select = (opt: string) => {
    const updated = [...answers];
    updated[qi] = opt;
    setAnswers(updated);
    if (qi < questions.length - 1) setTimeout(() => setQi(qi + 1), 300);
  };

  return (
    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-8">
      <div className="flex gap-1 mb-6">
        {questions.map((qItem) => (
          <div
            key={qItem.q}
            className={`flex-1 h-1 rounded-full transition-all ${questions.indexOf(qItem) <= qi ? "bg-electric" : "bg-white/10"}`}
          />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={qi}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
        >
          <h3 className="font-syne text-lg text-white mb-5">
            {questions[qi].q}
          </h3>
          <div className="flex flex-col gap-2">
            {questions[qi].options.map((opt) => (
              <motion.button
                key={opt}
                type="button"
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => select(opt)}
                className={`text-left px-4 py-3 rounded-xl border text-sm font-dmSans transition-all ${
                  answers[qi] === opt
                    ? "border-electric/60 bg-electric/10 text-electric"
                    : "border-white/10 bg-white/5 text-white/70 hover:border-white/30"
                }`}
              >
                {opt}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
      {qi === questions.length - 1 && answers[qi] && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.02 }}
          onClick={onComplete}
          className="w-full mt-6 py-3 rounded-xl font-syne font-bold text-sm text-black"
          style={{
            background: "linear-gradient(135deg, #00E5A0, #4D7CFE)",
            boxShadow: "0 0 20px rgba(0,229,160,0.3)",
          }}
        >
          Start My Assessment
        </motion.button>
      )}
    </div>
  );
}

function ImportForm({
  dragOver,
  setDragOver,
  uploaded,
  setUploaded,
  onComplete,
}: {
  dragOver: boolean;
  setDragOver: (v: boolean) => void;
  uploaded: boolean;
  setUploaded: (v: boolean) => void;
  onComplete: () => void;
}) {
  return (
    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-8 flex flex-col gap-4">
      <div className="flex gap-3">
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-white/10 bg-white/5 text-white/70 hover:border-neon/40 hover:text-white text-sm font-syne transition-all"
        >
          <Github size={18} /> Connect GitHub
        </motion.button>
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-electric/30 bg-electric/5 text-electric hover:bg-electric/10 text-sm font-syne transition-all"
        >
          <Linkedin size={18} /> Connect LinkedIn
        </motion.button>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-white/10" />
        <span className="text-xs text-white/30 font-dmSans">
          or upload your CV
        </span>
        <div className="flex-1 h-px bg-white/10" />
      </div>

      <motion.div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          setUploaded(true);
        }}
        animate={{
          borderColor: dragOver
            ? "rgba(0,229,160,0.6)"
            : uploaded
              ? "rgba(0,229,160,0.3)"
              : "rgba(255,255,255,0.1)",
        }}
        className="border-2 border-dashed rounded-2xl p-10 flex flex-col items-center gap-3 cursor-pointer transition-all"
        style={{
          background: dragOver ? "rgba(0,229,160,0.05)" : "transparent",
        }}
        onClick={() => setUploaded(true)}
      >
        <motion.div
          animate={{ y: dragOver ? -6 : 0 }}
          transition={{ type: "spring" }}
        >
          <Upload
            size={32}
            className={uploaded ? "text-neon" : "text-white/30"}
          />
        </motion.div>
        <p
          className={`text-sm font-dmSans ${uploaded ? "text-neon" : "text-white/40"}`}
        >
          {uploaded
            ? "CV uploaded successfully!"
            : dragOver
              ? "Drop it here"
              : "Drag & drop your CV or click to browse"}
        </p>
        <p className="text-xs text-white/20 font-dmSans">PDF, DOCX up to 5MB</p>
      </motion.div>

      <motion.button
        type="button"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onComplete}
        className="w-full py-3 rounded-xl font-syne font-bold text-sm text-black"
        style={{
          background: "linear-gradient(135deg, #00E5A0, #4D7CFE)",
          boxShadow: "0 0 20px rgba(0,229,160,0.3)",
        }}
      >
        Import &amp; Continue
      </motion.button>
    </div>
  );
}

function FormInput({
  label,
  placeholder,
}: { label: string; placeholder: string }) {
  const [focused, setFocused] = useState(false);
  const inputId = `input-${label.toLowerCase().replace(/\s/g, "-")}`;
  return (
    <div>
      <label
        htmlFor={inputId}
        className="block text-xs font-syne text-white/50 mb-1.5 tracking-wider"
      >
        {label.toUpperCase()}
      </label>
      <input
        id={inputId}
        type="text"
        placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={`w-full px-4 py-3 rounded-xl border bg-white/5 text-white placeholder:text-white/20 text-sm font-dmSans outline-none transition-all ${
          focused
            ? "border-neon/60 shadow-[0_0_15px_rgba(0,229,160,0.1)]"
            : "border-white/10"
        }`}
      />
    </div>
  );
}

function LoadingScreen({
  messages,
  messageIndex,
  progress,
}: {
  messages: string[];
  messageIndex: number;
  progress: number;
}) {
  return (
    <div className="min-h-screen bg-[#080810] flex flex-col items-center justify-center relative overflow-hidden">
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          // biome-ignore lint/suspicious/noArrayIndexKey: static list
          key={i}
          className="absolute w-1 h-1 rounded-full bg-neon/40"
          initial={{
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
          }}
          animate={{
            y: [
              Math.random() * window.innerHeight,
              Math.random() * window.innerHeight,
            ],
            x: [
              Math.random() * window.innerWidth,
              Math.random() * window.innerWidth,
            ],
            opacity: [0.2, 0.8, 0.2],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        />
      ))}

      <div className="relative w-40 h-40 mb-8">
        <svg
          className="w-full h-full -rotate-90"
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="4"
          />
          <motion.circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="#00E5A0"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 44}`}
            strokeDashoffset={`${2 * Math.PI * 44 * (1 - progress / 100)}`}
            style={{ filter: "drop-shadow(0 0 8px #00E5A0)" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-syne font-bold text-2xl text-neon">
            {Math.round(progress)}%
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={messageIndex}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="font-syne text-white/80 text-sm tracking-widest text-center"
        >
          {messages[messageIndex]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
