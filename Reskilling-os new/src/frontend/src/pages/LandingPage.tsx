import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronRight,
  Globe2,
  Layers,
  Play,
  Rocket,
  Shield,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useInView,
  useScroll,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Footer } from "../components/Footer";

const PARTICLE_POSITIONS = Array.from({ length: 20 }, (_, i) => ({
  id: `particle-${i}`,
  left: `${(i * 37 + 13) % 100}%`,
  top: `${(i * 53 + 7) % 100}%`,
  color: i % 3 === 0 ? "#00E5A0" : i % 3 === 1 ? "#4D7CFE" : "#8B5CF6",
  duration: 3 + (i % 4),
  delay: (i % 3) * 1.2,
}));

function AnimatedCounter({
  end,
  suffix = "",
  duration = 2,
}: { end: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = end / (duration * 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [inView, end, duration]);

  return (
    <span ref={ref}>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

function Reveal({
  children,
  delay = 0,
  className = "",
}: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const stats = [
  {
    icon: Users,
    value: 2400,
    suffix: "M+",
    label: "Professionals Reskilled",
    color: "#00E5A0",
  },
  {
    icon: BookOpen,
    value: 340,
    suffix: "+",
    label: "Enterprise Partners",
    color: "#4D7CFE",
  },
  {
    icon: TrendingUp,
    value: 94,
    suffix: "%",
    label: "Job Placement Rate",
    color: "#8B5CF6",
  },
  {
    icon: Star,
    value: 48,
    suffix: "/5 Rating",
    label: "User Rating",
    color: "#FF6B6B",
  },
];

const features = [
  {
    icon: Brain,
    title: "AI Skills Gap Analysis",
    desc: "Instantly map your current skills against 1,200+ job roles with our proprietary AI engine.",
  },
  {
    icon: Target,
    title: "Personalized Learning Paths",
    desc: "Dynamic roadmaps that adapt to your pace, goals, and industry — updated in real time.",
  },
  {
    icon: BarChart3,
    title: "Real-time Progress Tracking",
    desc: "Visual dashboards showing skill acquisition, course completion, and career trajectory.",
  },
  {
    icon: TrendingUp,
    title: "Career Outcome Prediction",
    desc: "AI models predict your probability of landing specific roles based on your learning data.",
  },
  {
    icon: Shield,
    title: "Enterprise SSO & Integrations",
    desc: "Seamless integrations with Workday, SAP, Salesforce, and all major HRIS platforms.",
  },
  {
    icon: Globe2,
    title: "ROI Dashboard for HR Teams",
    desc: "Quantify the financial impact of reskilling with executive-ready ROI reports.",
  },
];

const steps = [
  {
    n: "01",
    icon: Layers,
    title: "Assess",
    desc: "Upload your resume or connect LinkedIn. Our AI maps your current skills in minutes with 94% accuracy.",
    color: "#00E5A0",
  },
  {
    n: "02",
    icon: BookOpen,
    title: "Learn",
    desc: "Get a personalized roadmap with curated courses, hands-on projects, and industry mentors.",
    color: "#4D7CFE",
  },
  {
    n: "03",
    icon: Rocket,
    title: "Grow",
    desc: "Track progress, earn verified certificates, and land your next role with our hiring partner network.",
    color: "#8B5CF6",
  },
];

const testimonials = [
  {
    avatar: "/assets/generated/testimonial-1.dim_200x200.jpg",
    quote:
      "Reskilling OS helped me transition from operations to data analytics in 6 months. The AI-driven path was spot on — every course recommendation was exactly what I needed.",
    name: "Priya Sharma",
    role: "Senior Data Analyst",
    company: "Google",
    rating: 5,
  },
  {
    avatar: "/assets/generated/testimonial-2.dim_200x200.jpg",
    quote:
      "We reskilled our entire engineering team of 400+ people with measurable ROI. Reskilling OS saved us an estimated $4.2M in new hire costs last year alone.",
    name: "Marcus Johnson",
    role: "VP Engineering",
    company: "IBM",
    rating: 5,
  },
  {
    avatar: "/assets/generated/testimonial-3.dim_200x200.jpg",
    quote:
      "The personalized learning paths are incredible. I went from junior to senior engineer in 8 months. The career prediction feature kept me motivated the entire time.",
    name: "Sarah Mitchell",
    role: "Senior Engineer",
    company: "Microsoft",
    rating: 5,
  },
];

const pricing = [
  {
    name: "Starter",
    price: "Free",
    period: "",
    desc: "Perfect for individuals exploring career options",
    features: [
      "AI Skills Assessment",
      "3 Learning Paths",
      "Basic Progress Tracking",
      "Community Access",
    ],
    cta: "Start Free",
    highlight: false,
    color: "#4D7CFE",
  },
  {
    name: "Professional",
    price: "$49",
    period: "/month",
    desc: "For serious career changers and upskilling professionals",
    features: [
      "Everything in Starter",
      "Unlimited Learning Paths",
      "Career Outcome Predictions",
      "1-on-1 Mentor Sessions",
      "Verified Certificates",
      "Priority Support",
    ],
    cta: "Start Free Trial",
    highlight: true,
    color: "#00E5A0",
  },
  {
    name: "Ultra Pro",
    price: "Custom",
    period: "",
    desc: "For teams and organizations at any scale",
    features: [
      "Everything in Professional",
      "Team Dashboard & Analytics",
      "HRIS Integrations",
      "SSO & Security Controls",
      "ROI Reporting",
      "Dedicated Customer Success",
    ],
    cta: "Contact Sales",
    highlight: false,
    ultraPro: true,
    color: "#8B5CF6",
  },
];

const companies = [
  "Google",
  "Microsoft",
  "Amazon",
  "IBM",
  "Deloitte",
  "McKinsey",
  "Accenture",
  "Infosys",
];

const aiMetrics = [
  { label: "Skills Taxonomy Coverage", value: 97, color: "#8B5CF6" },
  { label: "Career Prediction Accuracy", value: 87, color: "#4D7CFE" },
  { label: "Learning Path Relevance", value: 94, color: "#00E5A0" },
];

export function LandingPage() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [emailSubmitted, setEmailSubmitted] = useState(false);

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setEmailSubmitted(true);
      setTimeout(() => navigate({ to: "/auth" }), 800);
    }
  };

  return (
    <div className="min-h-screen bg-[#070812] overflow-x-hidden">
      {/* HERO */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
      >
        <motion.div style={{ y: heroY }} className="absolute inset-0">
          <img
            src="/assets/generated/hero-bg.dim_1920x1080.jpg"
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#070812]/70 via-[#070812]/50 to-[#070812]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070812]/50 via-transparent to-[#070812]/50" />
        </motion.div>

        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00E5A0]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-[#4D7CFE]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {PARTICLE_POSITIONS.map((p) => (
            <motion.div
              key={p.id}
              className="absolute w-1 h-1 rounded-full"
              style={{ left: p.left, top: p.top, background: p.color }}
              animate={{ y: [-20, 20, -20], opacity: [0.2, 0.8, 0.2] }}
              transition={{
                duration: p.duration,
                repeat: Number.POSITIVE_INFINITY,
                delay: p.delay,
              }}
            />
          ))}
        </div>

        <motion.div
          style={{ opacity: heroOpacity }}
          className="relative z-10 text-center max-w-5xl mx-auto px-4 pt-24"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00E5A0]/30 bg-[#00E5A0]/10 text-[#00E5A0] text-sm font-medium mb-8"
          >
            <Sparkles size={14} />
            <span>Trusted by 500K+ Professionals Worldwide</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-[1.08] tracking-tight mb-6"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            The Operating System
            <br />
            <span className="bg-gradient-to-r from-[#00E5A0] via-[#4D7CFE] to-[#8B5CF6] bg-clip-text text-transparent">
              for Workforce Reskilling
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-lg sm:text-xl text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            AI-powered skills intelligence that identifies gaps, builds
            personalized learning paths, and measures ROI. Trusted by 500K+
            professionals worldwide.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Link
              to="/auth"
              className="group relative inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-[#070812] overflow-hidden shadow-[0_0_32px_rgba(0,229,160,0.35)]"
              data-ocid="hero.primary_button"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-[#00E5A0] to-[#4D7CFE]" />
              <span className="absolute inset-0 bg-gradient-to-r from-[#4D7CFE] to-[#00E5A0] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <span className="relative">Start Free Trial</span>
              <ArrowRight
                size={18}
                className="relative group-hover:translate-x-1 transition-transform"
              />
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-white border border-white/20 hover:border-white/40 hover:bg-white/5 transition-all backdrop-blur-sm"
              data-ocid="hero.secondary_button"
            >
              <Play size={16} className="text-[#4D7CFE]" />
              See How It Works
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.8, duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-w-4xl mx-auto"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-[#00E5A0]/30 via-[#4D7CFE]/20 to-[#8B5CF6]/30 rounded-2xl blur-xl" />
            <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-[0_32px_80px_rgba(0,0,0,0.6)]">
              <div className="absolute top-0 left-0 right-0 h-8 bg-[#0D0D1F] flex items-center px-3 gap-1.5 z-10">
                <div className="w-3 h-3 rounded-full bg-[#FF6B6B]/80" />
                <div className="w-3 h-3 rounded-full bg-[#FFD700]/80" />
                <div className="w-3 h-3 rounded-full bg-[#00E5A0]/80" />
              </div>
              <img
                src="/assets/generated/dashboard-preview.dim_1200x800.jpg"
                alt="Reskilling OS Dashboard"
                className="w-full object-cover pt-8"
              />
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* TRUSTED BY */}
      <section className="py-16 border-y border-white/[0.05]">
        <div className="max-w-7xl mx-auto px-4">
          <Reveal>
            <p className="text-center text-sm font-medium text-white/30 uppercase tracking-[0.2em] mb-10">
              Trusted by teams at the world's best companies
            </p>
            <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
              {companies.map((company) => (
                <motion.span
                  key={company}
                  className="text-lg font-bold text-white/20 hover:text-white/50 transition-colors duration-300 cursor-default tracking-tight"
                  style={{ fontFamily: "Syne, sans-serif" }}
                  whileHover={{ scale: 1.05 }}
                >
                  {company}
                </motion.span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* STATS */}
      <section className="relative py-24 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              "url('/assets/generated/section-bg.dim_1920x600.jpg')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070812]/90 via-[#070812]/70 to-[#070812]/90" />
        <div className="relative max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 0.1}>
                <div className="text-center group">
                  <div
                    className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 transition-transform group-hover:scale-110"
                    style={{
                      background: `${stat.color}18`,
                      border: `1px solid ${stat.color}30`,
                    }}
                  >
                    <stat.icon size={24} style={{ color: stat.color }} />
                  </div>
                  <div
                    className="text-4xl lg:text-5xl font-extrabold mb-2"
                    style={{
                      fontFamily: "Syne, sans-serif",
                      color: stat.color,
                    }}
                  >
                    <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                  </div>
                  <p className="text-white/50 text-sm">{stat.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-32 max-w-7xl mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <Reveal>
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-br from-[#4D7CFE]/20 to-[#00E5A0]/10 rounded-3xl blur-2xl" />
              <div className="relative rounded-2xl overflow-hidden border border-white/10">
                <img
                  src="/assets/generated/team-collaboration.dim_800x600.jpg"
                  alt="Team Collaboration"
                  className="w-full object-cover"
                />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="glass rounded-xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#00E5A0]/20 flex items-center justify-center">
                      <Zap size={20} className="text-[#00E5A0]" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-semibold">
                        AI-Powered Analysis
                      </p>
                      <p className="text-white/50 text-xs">
                        Skills mapped in under 3 minutes
                      </p>
                    </div>
                    <div className="ml-auto text-[#00E5A0] font-bold text-sm">
                      94%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <p className="text-[#00E5A0] text-sm font-semibold uppercase tracking-widest mb-3">
                Platform Features
              </p>
              <h2
                className="text-4xl lg:text-5xl font-extrabold text-white mb-4 leading-tight"
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                Everything You Need
                <br />
                <span className="text-white/40">
                  to Future-Proof Your Career
                </span>
              </h2>
              <p className="text-white/50 mb-10 leading-relaxed">
                One platform to assess skills, learn what matters, and track
                your journey to the next level.
              </p>
            </Reveal>
            <div className="space-y-4">
              {features.map((feat, i) => (
                <Reveal key={feat.title} delay={i * 0.08}>
                  <motion.div
                    className="group flex items-start gap-4 p-4 rounded-xl border border-transparent hover:border-white/10 hover:bg-white/[0.03] transition-all cursor-default"
                    whileHover={{ x: 4 }}
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#4D7CFE]/15 flex items-center justify-center shrink-0 group-hover:bg-[#4D7CFE]/25 transition-colors">
                      <feat.icon size={18} className="text-[#4D7CFE]" />
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm mb-1">
                        {feat.title}
                      </p>
                      <p className="text-white/45 text-sm leading-relaxed">
                        {feat.desc}
                      </p>
                    </div>
                    <ChevronRight
                      size={16}
                      className="text-white/20 shrink-0 mt-1 group-hover:text-[#4D7CFE] transition-colors ml-auto"
                    />
                  </motion.div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-32 border-t border-white/[0.05]">
        <div className="max-w-7xl mx-auto px-4">
          <Reveal className="text-center mb-20">
            <p className="text-[#00E5A0] text-sm font-semibold uppercase tracking-widest mb-3">
              How It Works
            </p>
            <h2
              className="text-4xl lg:text-5xl font-extrabold text-white"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Three Steps to Your
              <br />
              <span className="bg-gradient-to-r from-[#00E5A0] to-[#4D7CFE] bg-clip-text text-transparent">
                Dream Career
              </span>
            </h2>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.15}>
                <motion.div
                  className="relative p-8 rounded-2xl border border-white/8 bg-gradient-to-b from-white/[0.03] to-transparent group hover:border-white/15 transition-all"
                  whileHover={{ y: -6 }}
                >
                  <div
                    className="text-7xl font-black mb-6 leading-none select-none"
                    style={{
                      color: `${step.color}15`,
                      fontFamily: "Syne, sans-serif",
                    }}
                  >
                    {step.n}
                  </div>
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 -mt-16 relative z-10"
                    style={{
                      background: `${step.color}18`,
                      border: `1px solid ${step.color}40`,
                    }}
                  >
                    <step.icon size={26} style={{ color: step.color }} />
                  </div>
                  <h3
                    className="text-xl font-bold text-white mb-3"
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    {step.title}
                  </h3>
                  <p className="text-white/50 leading-relaxed text-sm">
                    {step.desc}
                  </p>
                  <div
                    className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                    style={{ boxShadow: `inset 0 0 30px ${step.color}0A` }}
                  />
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* AI SHOWCASE */}
      <section className="py-32 border-t border-white/[0.05]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1">
              <Reveal>
                <p className="text-[#8B5CF6] text-sm font-semibold uppercase tracking-widest mb-3">
                  AI Technology
                </p>
                <h2
                  className="text-4xl lg:text-5xl font-extrabold text-white mb-6 leading-tight"
                  style={{ fontFamily: "Syne, sans-serif" }}
                >
                  Powered by
                  <br />
                  <span className="bg-gradient-to-r from-[#8B5CF6] to-[#4D7CFE] bg-clip-text text-transparent">
                    Advanced AI
                  </span>
                </h2>
                <p className="text-white/50 mb-8 leading-relaxed">
                  Our proprietary Skills Intelligence Engine is trained on 50M+
                  career trajectories, 2M+ job postings, and real outcome data
                  from 500K+ reskilling journeys. It doesn't just suggest
                  courses — it predicts career outcomes with 87% accuracy.
                </p>
                <div className="space-y-4">
                  {aiMetrics.map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-white/60">{item.label}</span>
                        <span
                          className="font-bold"
                          style={{ color: item.color }}
                        >
                          {item.value}%
                        </span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: item.color }}
                          initial={{ width: 0 }}
                          whileInView={{ width: `${item.value}%` }}
                          viewport={{ once: true }}
                          transition={{
                            duration: 1.2,
                            ease: "easeOut",
                            delay: 0.3,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.2} className="order-1 lg:order-2">
              <div className="relative">
                <div className="absolute -inset-8 bg-gradient-to-br from-[#8B5CF6]/20 to-[#4D7CFE]/10 rounded-full blur-3xl" />
                <div className="relative">
                  <div
                    className="absolute inset-0 rounded-3xl border border-[#8B5CF6]/20"
                    style={{ transform: "rotate(3deg)" }}
                  />
                  <div
                    className="absolute inset-0 rounded-3xl border border-[#4D7CFE]/15"
                    style={{ transform: "rotate(-3deg)" }}
                  />
                  <img
                    src="/assets/generated/ai-brain.dim_800x800.jpg"
                    alt="AI Brain"
                    className="relative rounded-3xl border border-white/10 w-full object-cover"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-32 border-t border-white/[0.05]">
        <div className="max-w-7xl mx-auto px-4">
          <Reveal className="text-center mb-16">
            <p className="text-[#4D7CFE] text-sm font-semibold uppercase tracking-widest mb-3">
              Customer Stories
            </p>
            <h2
              className="text-4xl lg:text-5xl font-extrabold text-white"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Loved by Professionals
              <br />
              <span className="text-white/40">
                at the World's Best Companies
              </span>
            </h2>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <Reveal key={t.name} delay={i * 0.12}>
                <motion.div
                  className="h-full p-7 rounded-2xl border border-white/8 bg-gradient-to-b from-white/[0.03] to-transparent flex flex-col group hover:border-white/15 transition-all"
                  whileHover={{ y: -4 }}
                >
                  <div className="flex gap-1 mb-5">
                    {[1, 2, 3, 4, 5].slice(0, t.rating).map((n) => (
                      <Star
                        key={n}
                        size={14}
                        className="text-[#FFD700] fill-[#FFD700]"
                      />
                    ))}
                  </div>
                  <blockquote className="text-white/65 text-sm leading-relaxed flex-1 mb-6">
                    "{t.quote}"
                  </blockquote>
                  <div className="flex items-center gap-3 pt-4 border-t border-white/8">
                    <img
                      src={t.avatar}
                      alt={t.name}
                      className="w-11 h-11 rounded-full object-cover border border-white/15"
                    />
                    <div>
                      <p className="text-white font-semibold text-sm">
                        {t.name}
                      </p>
                      <p className="text-white/40 text-xs">
                        {t.role} ·{" "}
                        <span className="text-[#4D7CFE]">{t.company}</span>
                      </p>
                    </div>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-32 border-t border-white/[0.05]">
        <div className="max-w-7xl mx-auto px-4">
          <Reveal className="text-center mb-16">
            <p className="text-[#00E5A0] text-sm font-semibold uppercase tracking-widest mb-3">
              Pricing
            </p>
            <h2
              className="text-4xl lg:text-5xl font-extrabold text-white mb-4"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Simple, Transparent Pricing
            </h2>
            <p className="text-white/40 max-w-xl mx-auto">
              Start free, scale as you grow. No hidden fees, no surprises.
            </p>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6">
            {pricing.map((plan, i) => (
              <Reveal key={plan.name} delay={i * 0.1}>
                <motion.div
                  className={`relative h-full p-8 rounded-2xl flex flex-col ${
                    plan.highlight
                      ? "bg-gradient-to-b from-[#6366F1]/10 to-[#8B5CF6]/5 border-2 border-[#6366F1]/40"
                      : (plan as { ultraPro?: boolean }).ultraPro
                        ? "border-2 border-violet-500/50 bg-gradient-to-b from-violet-900/20 to-indigo-900/10"
                        : "border border-white/8 bg-gradient-to-b from-white/[0.02] to-transparent"
                  }`}
                  style={
                    (plan as { ultraPro?: boolean }).ultraPro
                      ? {
                          boxShadow:
                            "0 0 30px rgba(139,92,246,0.2), 0 0 60px rgba(99,102,241,0.1)",
                        }
                      : undefined
                  }
                  whileHover={{ y: -6 }}
                >
                  {(plan as { ultraPro?: boolean }).ultraPro && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <motion.span
                        animate={{
                          boxShadow: [
                            "0 0 8px rgba(139,92,246,0.5)",
                            "0 0 20px rgba(99,102,241,0.8)",
                            "0 0 8px rgba(139,92,246,0.5)",
                          ],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Number.POSITIVE_INFINITY,
                        }}
                        className="flex items-center gap-1.5 text-white text-xs font-bold px-4 py-1 rounded-full"
                        style={{
                          background:
                            "linear-gradient(135deg, #7c3aed, #6366F1, #f59e0b)",
                        }}
                      >
                        &#x1F451; ULTRA PRO
                      </motion.span>
                    </div>
                  )}
                  {plan.highlight && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white text-xs font-bold px-4 py-1 rounded-full">
                        MOST POPULAR
                      </span>
                    </div>
                  )}
                  <div className="mb-6">
                    <h3
                      className="text-lg font-bold text-white mb-1"
                      style={{ fontFamily: "Syne, sans-serif" }}
                    >
                      {plan.name}
                    </h3>
                    <p className="text-white/40 text-sm mb-4">{plan.desc}</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold text-white">
                        {plan.price}
                      </span>
                      {plan.period && (
                        <span className="text-white/40 text-sm">
                          {plan.period}
                        </span>
                      )}
                    </div>
                  </div>
                  <ul className="space-y-3 flex-1 mb-8">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-center gap-2.5 text-sm text-white/60"
                      >
                        <CheckCircle2
                          size={16}
                          style={{ color: plan.color }}
                          className="shrink-0"
                        />
                        {feat}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/auth"
                    className={`block text-center py-3 px-6 rounded-xl font-semibold text-sm transition-all ${
                      plan.highlight
                        ? "bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)]"
                        : (plan as { ultraPro?: boolean }).ultraPro
                          ? "border border-violet-500/40 text-violet-300 hover:bg-violet-500/10"
                          : "border border-white/15 text-white hover:bg-white/5"
                    }`}
                    data-ocid={`pricing.item.${i + 1}`}
                  >
                    {plan.cta}
                  </Link>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-32 border-t border-white/[0.05]">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Reveal>
            <div className="relative p-12 rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.03] to-transparent overflow-hidden">
              <div className="absolute top-0 left-0 w-32 h-32 bg-[#00E5A0]/5 rounded-br-full" />
              <div className="absolute bottom-0 right-0 w-32 h-32 bg-[#4D7CFE]/5 rounded-tl-full" />
              <div className="absolute left-1/2 top-0 -translate-x-1/2 w-96 h-32 bg-[#00E5A0]/8 blur-3xl" />

              <p className="text-[#00E5A0] text-sm font-semibold uppercase tracking-widest mb-4">
                Get Started Today
              </p>
              <h2
                className="text-4xl lg:text-5xl font-extrabold text-white mb-4"
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                Ready to Future-Proof
                <br />
                Your Workforce?
              </h2>
              <p className="text-white/50 mb-10 max-w-lg mx-auto">
                Join 500K+ professionals who have already transformed their
                careers with Reskilling OS.
              </p>

              <AnimatePresence mode="wait">
                {!emailSubmitted ? (
                  <motion.form
                    key="form"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onSubmit={handleEmailSubmit}
                    className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
                  >
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your work email"
                      className="flex-1 px-4 py-3 rounded-xl bg-white/8 border border-white/15 text-white placeholder-white/30 focus:outline-none focus:border-[#00E5A0]/50 text-sm"
                      data-ocid="cta.input"
                    />
                    <button
                      type="submit"
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5A0] to-[#4D7CFE] text-[#070812] font-semibold text-sm whitespace-nowrap hover:opacity-90 transition-opacity shadow-[0_0_20px_rgba(0,229,160,0.3)]"
                      data-ocid="cta.submit_button"
                    >
                      Start Free Trial
                    </button>
                  </motion.form>
                ) : (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center justify-center gap-3 text-[#00E5A0] font-semibold"
                    data-ocid="cta.success_state"
                  >
                    <CheckCircle2 size={22} />
                    <span>You're in! We'll be in touch shortly.</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <p className="text-white/25 text-xs mt-4">
                No credit card required. 14-day free trial. Cancel anytime.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}
