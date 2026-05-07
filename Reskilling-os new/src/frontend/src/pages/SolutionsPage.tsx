import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Building2,
  ChevronRight,
  Cpu,
  Factory,
  Globe2,
  GraduationCap,
  Heart,
  Map as MapIcon,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { Footer } from "../components/Footer";
import { useUIStore } from "../store/uiStore";

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const industries = [
  {
    icon: Building2,
    name: "Financial Services",
    desc: "Upskill analysts, advisors, and compliance teams with AI-curated regulatory and fintech learning paths.",
    companies: "180+ institutions reskilled",
    accent: "#4D7CFE",
  },
  {
    icon: Heart,
    name: "Healthcare & Life Sciences",
    desc: "Equip clinical and administrative staff with digital health, data literacy, and compliance skills.",
    companies: "120+ health systems",
    accent: "#00E5A0",
  },
  {
    icon: ShoppingBag,
    name: "Retail & Consumer",
    desc: "Transform store associates and supply chain teams for the omnichannel commerce era.",
    companies: "95+ retailers",
    accent: "#FF6B6B",
  },
  {
    icon: Factory,
    name: "Manufacturing & Logistics",
    desc: "Prepare factory and warehouse workers for Industry 4.0, automation, and smart operations.",
    companies: "210+ manufacturers",
    accent: "#8B5CF6",
  },
  {
    icon: Cpu,
    name: "Technology & Software",
    desc: "Keep engineering and product teams ahead with cloud, AI/ML, DevOps, and security skill tracks.",
    companies: "340+ tech companies",
    accent: "#4D7CFE",
  },
  {
    icon: Globe2,
    name: "Government & Public Sector",
    desc: "Modernise civil service talent with digital government, cybersecurity, and data skills programs.",
    companies: "60+ agencies",
    accent: "#00E5A0",
  },
];

const capabilities = [
  {
    icon: BarChart3,
    title: "Workforce Analytics",
    desc: "Real-time dashboards showing skill gaps, learning velocity, and ROI across every team.",
  },
  {
    icon: ShieldCheck,
    title: "Compliance Training",
    desc: "Automated compliance tracks with audit trails for GDPR, HIPAA, SOC 2, and industry regulations.",
  },
  {
    icon: MapIcon,
    title: "Skills Taxonomy",
    desc: "3,000+ standardised skills mapped to roles, markets, and future-of-work frameworks.",
  },
  {
    icon: TrendingUp,
    title: "Career Pathing",
    desc: "AI-generated career ladders with promotion readiness scoring and development plans.",
  },
];

const integrations = [
  "Workday",
  "SAP SuccessFactors",
  "Salesforce",
  "ServiceNow",
  "Microsoft Teams",
  "Slack",
  "ADP",
  "Oracle HCM",
];

const metrics = [
  { value: "94%", label: "Average placement rate", desc: "within 90 days" },
  {
    value: "$4.2M",
    label: "Average annual savings",
    desc: "per enterprise client",
  },
  { value: "340+", label: "Enterprise clients", desc: "across 40 countries" },
];

export function SolutionsPage() {
  const { theme } = useUIStore();
  const isLight = theme === "light";

  const pageBg = isLight ? "bg-[#F8FAFC]" : "bg-[#070812]";
  const cardBg = isLight
    ? "bg-white border border-[#E2E8F0] shadow-sm"
    : "bg-[#0D0F1E] border border-white/[0.07]";
  const headingCls = isLight ? "text-[#0F172A]" : "text-white";
  const bodyCls = isLight ? "text-[#475569]" : "text-[#94A3B8]";
  const labelCls = isLight
    ? "text-[#6366F1] text-xs font-semibold tracking-[0.15em] uppercase"
    : "text-[#00E5A0] text-xs font-semibold tracking-[0.15em] uppercase";
  const sectionAltBg = isLight ? "bg-white" : "bg-[#0B0D1A]";

  return (
    <div className={`min-h-screen ${pageBg}`}>
      {/* Hero */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isLight
              ? "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(99,102,241,0.08) 0%, transparent 70%)"
              : "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(77,124,254,0.12) 0%, transparent 70%)",
          }}
        />
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="max-w-4xl">
            <span className={labelCls}>Solutions</span>
            <h1
              className={`mt-4 text-5xl md:text-7xl font-bold leading-[1.05] tracking-tight ${headingCls}`}
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Solutions for{" "}
              <span
                style={{
                  background:
                    "linear-gradient(135deg, #4D7CFE 0%, #8B5CF6 50%, #00E5A0 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Every Industry
              </span>
            </h1>
            <p className={`mt-6 text-xl leading-relaxed max-w-2xl ${bodyCls}`}>
              Enterprise reskilling at scale — tailored workforce transformation
              programs that adapt to your industry, compliance needs, and talent
              strategy.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="#industries"
                className="px-7 py-3.5 rounded-xl font-semibold text-white text-sm"
                style={{
                  background:
                    "linear-gradient(135deg, #4D7CFE 0%, #8B5CF6 100%)",
                  boxShadow: "0 4px 24px rgba(77,124,254,0.35)",
                }}
                data-ocid="solutions.primary_button"
              >
                Explore Solutions
              </a>
              <Link
                to="/auth"
                className={`px-7 py-3.5 rounded-xl font-semibold text-sm border transition-all hover:scale-[1.02] ${
                  isLight
                    ? "border-[#E2E8F0] text-[#0F172A] hover:border-[#4D7CFE] bg-white"
                    : "border-white/10 text-white hover:border-white/30 bg-white/5"
                }`}
                data-ocid="solutions.secondary_button"
              >
                Talk to Sales
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Industries */}
      <section id="industries" className={`py-24 ${sectionAltBg}`}>
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="text-center mb-16">
            <span className={labelCls}>Industries</span>
            <h2
              className={`mt-3 text-4xl font-bold ${headingCls}`}
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Built for Your Sector
            </h2>
            <p className={`mt-4 text-lg max-w-2xl mx-auto ${bodyCls}`}>
              Pre-configured learning programs, skills taxonomies, and
              compliance frameworks purpose-built for your industry.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {industries.map((ind, i) => (
              <Reveal key={ind.name} delay={i * 0.07}>
                <div
                  className={`group relative p-7 rounded-2xl transition-all duration-300 cursor-pointer hover:-translate-y-1 ${cardBg}`}
                  style={{
                    boxShadow: isLight
                      ? "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)"
                      : "0 4px 24px rgba(0,0,0,0.3)",
                  }}
                  data-ocid={`solutions.item.${i + 1}`}
                >
                  {/* Accent border on hover */}
                  <div
                    className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ boxShadow: `0 0 0 2px ${ind.accent}40` }}
                  />
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center mb-5"
                    style={{ background: `${ind.accent}18` }}
                  >
                    <ind.icon size={22} style={{ color: ind.accent }} />
                  </div>
                  <h3
                    className={`text-lg font-bold mb-2 ${headingCls}`}
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    {ind.name}
                  </h3>
                  <p className={`text-sm leading-relaxed mb-5 ${bodyCls}`}>
                    {ind.desc}
                  </p>
                  <div className="flex items-center justify-between">
                    <span
                      className="text-xs font-semibold"
                      style={{ color: ind.accent }}
                    >
                      {ind.companies}
                    </span>
                    <ChevronRight
                      size={16}
                      className={`opacity-40 group-hover:opacity-100 transition-opacity ${isLight ? "text-[#0F172A]" : "text-white"}`}
                    />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className={`py-24 ${pageBg}`}>
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="text-center mb-16">
            <span className={labelCls}>Platform</span>
            <h2
              className={`mt-3 text-4xl font-bold ${headingCls}`}
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Core Platform Capabilities
            </h2>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {capabilities.map((cap, i) => (
              <Reveal key={cap.title} delay={i * 0.1}>
                <div
                  className={`p-7 rounded-2xl ${cardBg}`}
                  style={{
                    boxShadow: isLight
                      ? "0 1px 3px rgba(0,0,0,0.06)"
                      : "0 4px 24px rgba(0,0,0,0.3)",
                  }}
                  data-ocid={`solutions.panel.${i + 1}`}
                >
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center mb-5"
                    style={{
                      background: isLight
                        ? "rgba(99,102,241,0.08)"
                        : "rgba(77,124,254,0.1)",
                    }}
                  >
                    <cap.icon
                      size={22}
                      style={{ color: isLight ? "#6366F1" : "#4D7CFE" }}
                    />
                  </div>
                  <h3
                    className={`text-base font-bold mb-2 ${headingCls}`}
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    {cap.title}
                  </h3>
                  <p className={`text-sm leading-relaxed ${bodyCls}`}>
                    {cap.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section
        className="py-24"
        style={{
          background: isLight
            ? "linear-gradient(135deg, #EEF2FF 0%, #E0F2FE 100%)"
            : "linear-gradient(135deg, #080E2A 0%, #0D0F1E 100%)",
        }}
      >
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="text-center mb-16">
            <span className={labelCls}>Customer Success</span>
            <h2
              className={`mt-3 text-4xl font-bold ${headingCls}`}
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Results That Speak
            </h2>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {metrics.map((m, i) => (
              <Reveal key={m.label} delay={i * 0.1} className="text-center">
                <div
                  className="text-6xl font-black mb-2"
                  style={{
                    fontFamily: "Syne, sans-serif",
                    background:
                      "linear-gradient(135deg, #4D7CFE 0%, #8B5CF6 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  {m.value}
                </div>
                <p className={`text-base font-semibold mb-1 ${headingCls}`}>
                  {m.label}
                </p>
                <p className={`text-sm ${bodyCls}`}>{m.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section className={`py-24 ${sectionAltBg}`}>
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="text-center mb-16">
            <span className={labelCls}>Ecosystem</span>
            <h2
              className={`mt-3 text-4xl font-bold ${headingCls}`}
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Integrates With Your Stack
            </h2>
            <p className={`mt-4 text-lg max-w-2xl mx-auto ${bodyCls}`}>
              Connect Reskilling OS with the tools your HR, IT, and operations
              teams already use.
            </p>
          </Reveal>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {integrations.map((name, i) => (
              <Reveal key={name} delay={i * 0.05}>
                <div
                  className={`flex items-center justify-center h-16 rounded-xl text-sm font-semibold transition-all hover:scale-[1.02] ${cardBg} ${
                    isLight ? "text-[#0F172A]" : "text-white"
                  }`}
                  style={{
                    boxShadow: isLight
                      ? "0 1px 3px rgba(0,0,0,0.06)"
                      : "0 2px 12px rgba(0,0,0,0.3)",
                  }}
                  data-ocid={`solutions.item.${i + 1}`}
                >
                  {name}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section
        className="py-24 text-center"
        style={{
          background: isLight
            ? "linear-gradient(135deg, #312E81 0%, #1E40AF 100%)"
            : "linear-gradient(135deg, #0F1035 0%, #0D1B4B 100%)",
        }}
      >
        <div className="max-w-3xl mx-auto px-6">
          <Reveal>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/20 bg-white/5 mb-8">
              <GraduationCap size={14} className="text-[#00E5A0]" />
              <span className="text-xs text-white/70 font-medium">
                Enterprise Ready
              </span>
            </div>
            <h2
              className="text-4xl md:text-5xl font-bold text-white mb-6"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Ready to Transform <br />
              Your Workforce?
            </h2>
            <p className="text-lg text-white/70 mb-10">
              Join 340+ enterprises already using Reskilling OS to future-proof
              their talent strategy.
            </p>
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-[#0F172A] text-base"
              style={{
                background: "linear-gradient(135deg, #00E5A0 0%, #4D7CFE 100%)",
                boxShadow: "0 8px 32px rgba(0,229,160,0.3)",
              }}
              data-ocid="solutions.primary_button"
            >
              Contact Sales
              <ArrowRight size={18} />
            </Link>
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}
