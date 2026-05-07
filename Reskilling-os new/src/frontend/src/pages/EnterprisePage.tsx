import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart2,
  CheckCircle2,
  ChevronRight,
  Cloud,
  Database,
  FileText,
  Globe2,
  Key,
  Lock,
  Server,
  ShieldCheck,
  Star,
  UserCheck,
  Users,
} from "lucide-react";
import { motion, useInView } from "motion/react";
import { useRef, useState } from "react";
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

const trustBadges = ["SOC 2 Type II", "GDPR", "ISO 27001", "HIPAA"];

const securityFeatures = [
  {
    icon: ShieldCheck,
    title: "SOC 2 Type II Certified",
    desc: "Annual third-party audits verifying security, availability, and confidentiality controls.",
  },
  {
    icon: Globe2,
    title: "GDPR & CCPA Compliant",
    desc: "Full data subject rights management, DPA agreements, and privacy-by-design architecture.",
  },
  {
    icon: Key,
    title: "SSO & SCIM Provisioning",
    desc: "SAML 2.0/OIDC SSO with Okta, Azure AD, and Google Workspace. Automated user lifecycle.",
  },
  {
    icon: Lock,
    title: "End-to-End Encryption",
    desc: "AES-256 encryption at rest, TLS 1.3 in transit, and hardware security modules for keys.",
  },
  {
    icon: Star,
    title: "99.99% Uptime SLA",
    desc: "Contractual uptime guarantee backed by multi-region active-active infrastructure.",
  },
  {
    icon: UserCheck,
    title: "Role-Based Access Control",
    desc: "Granular RBAC with custom roles, least-privilege access, and attribute-based policies.",
  },
  {
    icon: FileText,
    title: "Audit Logs & Reports",
    desc: "Immutable, tamper-evident audit logs with SIEM integrations and compliance reporting.",
  },
  {
    icon: Database,
    title: "Data Residency Options",
    desc: "Choose EU, US, APAC, or bring-your-own cloud region to meet data sovereignty requirements.",
  },
];

const enterpriseFeatures = [
  {
    title: "Admin Control Center",
    subtitle: "Manage at enterprise scale",
    desc: "A unified command center to manage thousands of learners across departments, geographies, and org hierarchies. Bulk enrollment, automated onboarding, and org-chart-aware reporting built in.",
    points: [
      "Bulk enrollment & auto-assignment rules",
      "Multi-level org hierarchy management",
      "Custom learning catalogs per department",
      "Real-time learner activity monitoring",
    ],
    accentColor: "#4D7CFE",
    icon: Users,
  },
  {
    title: "Advanced Analytics & ROI",
    subtitle: "Executive-grade intelligence",
    desc: "Board-ready executive dashboards with cost savings calculators, skill gap heatmaps, and predictive attrition modeling. Quantify and communicate the ROI of your reskilling investment.",
    points: [
      "Cost savings & productivity ROI calculator",
      "Skill gap heatmaps by team / role",
      "Predictive attrition & retention signals",
      "Custom KPI dashboards & scheduled reports",
    ],
    accentColor: "#00E5A0",
    icon: BarChart2,
  },
  {
    title: "Dedicated Customer Success",
    subtitle: "A partner, not just software",
    desc: "Every enterprise client receives a named Customer Success Manager, structured onboarding, and quarterly business reviews to align the platform with your evolving workforce strategy.",
    points: [
      "Named Customer Success Manager",
      "Structured 90-day onboarding program",
      "Quarterly Business Reviews (QBR)",
      "24/7 priority support with 1-hour SLA",
    ],
    accentColor: "#8B5CF6",
    icon: Star,
  },
];

const deploymentOptions = [
  {
    icon: Cloud,
    title: "Cloud SaaS",
    desc: "Fully managed multi-tenant cloud. Zero infrastructure overhead.",
    features: [
      "Instant provisioning",
      "Automatic updates",
      "99.99% uptime SLA",
      "Scales automatically",
    ],
    highlight: true,
  },
  {
    icon: Server,
    title: "Private Cloud",
    desc: "Dedicated single-tenant cloud in your preferred region.",
    features: [
      "Isolated environment",
      "Custom data residency",
      "VPC peering",
      "Enhanced compliance",
    ],
    highlight: false,
  },
  {
    icon: Database,
    title: "On-Premises",
    desc: "Deploy within your own data centres for maximum control.",
    features: [
      "Full data ownership",
      "Air-gapped option",
      "Custom integrations",
      "Dedicated support",
    ],
    highlight: false,
  },
];

const enterpriseLogos = [
  "Deloitte",
  "McKinsey",
  "Accenture",
  "IBM",
  "SAP",
  "Microsoft",
  "Workday",
  "Oracle",
];

function ROICalculator({ isLight }: { isLight: boolean }) {
  const [employees, setEmployees] = useState(500);
  const [salary, setSalary] = useState(80000);
  const savings = employees * 0.08 * salary;
  const formatted =
    savings >= 1_000_000
      ? `$${(savings / 1_000_000).toFixed(1)}M`
      : `$${(savings / 1_000).toFixed(0)}K`;

  const cardBg = isLight
    ? "bg-white border border-[#E2E8F0] shadow-md"
    : "bg-[#0D0F1E] border border-white/[0.07]";
  const headingCls = isLight ? "text-[#0F172A]" : "text-white";
  const bodyCls = isLight ? "text-[#475569]" : "text-[#94A3B8]";
  const trackCls = isLight ? "accent-indigo-500" : "accent-[#4D7CFE]";

  return (
    <div className={`p-8 rounded-2xl ${cardBg}`} data-ocid="enterprise.panel">
      <h3
        className={`text-xl font-bold mb-2 ${headingCls}`}
        style={{ fontFamily: "Syne, sans-serif" }}
      >
        ROI Calculator
      </h3>
      <p className={`text-sm mb-8 ${bodyCls}`}>
        Estimate your annual savings with Reskilling OS
      </p>

      <div className="space-y-8">
        <div>
          <div className="flex justify-between mb-2">
            <label
              htmlFor="emp-range"
              className={`text-sm font-medium ${headingCls}`}
            >
              Number of Employees
            </label>
            <span
              className="text-sm font-bold"
              style={{ color: isLight ? "#6366F1" : "#4D7CFE" }}
            >
              {employees.toLocaleString()}
            </span>
          </div>
          <input
            type="range"
            min={50}
            max={5000}
            step={50}
            value={employees}
            onChange={(e) => setEmployees(Number(e.target.value))}
            id="emp-range"
            className={`w-full h-2 rounded-full cursor-pointer ${trackCls}`}
            data-ocid="enterprise.input"
            style={{ accentColor: isLight ? "#6366F1" : "#4D7CFE" }}
          />
          <div className={`flex justify-between text-xs mt-1 ${bodyCls}`}>
            <span>50</span>
            <span>5,000</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between mb-2">
            <label
              htmlFor="salary-range"
              className={`text-sm font-medium ${headingCls}`}
            >
              Average Annual Salary
            </label>
            <span
              className="text-sm font-bold"
              style={{ color: isLight ? "#6366F1" : "#4D7CFE" }}
            >
              ${(salary / 1000).toFixed(0)}K
            </span>
          </div>
          <input
            type="range"
            min={30000}
            max={200000}
            step={5000}
            value={salary}
            onChange={(e) => setSalary(Number(e.target.value))}
            id="salary-range"
            className="w-full h-2 rounded-full cursor-pointer"
            data-ocid="enterprise.input"
            style={{ accentColor: isLight ? "#6366F1" : "#4D7CFE" }}
          />
          <div className={`flex justify-between text-xs mt-1 ${bodyCls}`}>
            <span>$30K</span>
            <span>$200K</span>
          </div>
        </div>
      </div>

      <div
        className="mt-8 p-6 rounded-xl text-center"
        style={{
          background: isLight
            ? "linear-gradient(135deg, #EEF2FF 0%, #E0F2FE 100%)"
            : "linear-gradient(135deg, rgba(77,124,254,0.12) 0%, rgba(139,92,246,0.08) 100%)",
        }}
      >
        <p className={`text-sm mb-2 ${bodyCls}`}>Estimated Annual Savings</p>
        <div
          className="text-5xl font-black"
          style={{
            fontFamily: "Syne, sans-serif",
            background: "linear-gradient(135deg, #4D7CFE 0%, #8B5CF6 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
          data-ocid="enterprise.success_state"
        >
          {formatted}
        </div>
        <p className={`text-xs mt-2 ${bodyCls}`}>
          Based on 8% productivity lift × avg. salary
        </p>
      </div>
    </div>
  );
}

export function EnterprisePage() {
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
              ? "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(99,102,241,0.1) 0%, transparent 70%)"
              : "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(77,124,254,0.14) 0%, transparent 70%)",
          }}
        />
        <div className="max-w-7xl mx-auto px-6">
          {/* Trust badges */}
          <Reveal>
            <div className="flex flex-wrap gap-3 mb-8">
              {trustBadges.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border"
                  style={{
                    background: isLight
                      ? "rgba(99,102,241,0.07)"
                      : "rgba(77,124,254,0.1)",
                    borderColor: isLight
                      ? "rgba(99,102,241,0.2)"
                      : "rgba(77,124,254,0.25)",
                    color: isLight ? "#4F46E5" : "#818CF8",
                  }}
                >
                  <ShieldCheck size={11} />
                  {badge}
                </span>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1} className="max-w-4xl">
            <span className={labelCls}>Enterprise</span>
            <h1
              className={`mt-4 text-5xl md:text-7xl font-bold leading-[1.05] tracking-tight ${headingCls}`}
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Enterprise-Grade{" "}
              <span
                style={{
                  background:
                    "linear-gradient(135deg, #4D7CFE 0%, #8B5CF6 50%, #00E5A0 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Reskilling
              </span>
              <br />
              Infrastructure
            </h1>
            <p className={`mt-6 text-xl leading-relaxed max-w-2xl ${bodyCls}`}>
              Security, scale, and compliance built into every layer. Trusted by
              global enterprises to transform their most important asset — their
              people.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/auth"
                className="px-7 py-3.5 rounded-xl font-semibold text-white text-sm"
                style={{
                  background:
                    "linear-gradient(135deg, #4D7CFE 0%, #8B5CF6 100%)",
                  boxShadow: "0 4px 24px rgba(77,124,254,0.35)",
                }}
                data-ocid="enterprise.primary_button"
              >
                Request Demo
              </Link>
              <a
                href="/#pricing"
                className={`px-7 py-3.5 rounded-xl font-semibold text-sm border transition-all hover:scale-[1.02] ${
                  isLight
                    ? "border-[#E2E8F0] text-[#0F172A] hover:border-[#4D7CFE] bg-white"
                    : "border-white/10 text-white hover:border-white/30 bg-white/5"
                }`}
                data-ocid="enterprise.secondary_button"
              >
                View Pricing
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Security & Compliance */}
      <section className={`py-24 ${sectionAltBg}`}>
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="text-center mb-16">
            <span className={labelCls}>Security & Compliance</span>
            <h2
              className={`mt-3 text-4xl font-bold ${headingCls}`}
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Security Built to Enterprise Standards
            </h2>
            <p className={`mt-4 text-lg max-w-2xl mx-auto ${bodyCls}`}>
              Every control, certification, and compliance framework your
              security team requires.
            </p>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {securityFeatures.map((feat, i) => (
              <Reveal key={feat.title} delay={i * 0.06}>
                <div
                  className={`p-6 rounded-2xl h-full ${cardBg}`}
                  style={{
                    boxShadow: isLight
                      ? "0 1px 3px rgba(0,0,0,0.06)"
                      : "0 4px 24px rgba(0,0,0,0.3)",
                  }}
                  data-ocid={`enterprise.item.${i + 1}`}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                    style={{
                      background: isLight
                        ? "rgba(99,102,241,0.08)"
                        : "rgba(77,124,254,0.1)",
                    }}
                  >
                    <feat.icon
                      size={18}
                      style={{ color: isLight ? "#6366F1" : "#4D7CFE" }}
                    />
                  </div>
                  <h3
                    className={`text-sm font-bold mb-2 ${headingCls}`}
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    {feat.title}
                  </h3>
                  <p className={`text-xs leading-relaxed ${bodyCls}`}>
                    {feat.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Enterprise Feature Splits */}
      <section className={`py-24 ${pageBg}`}>
        <div className="max-w-7xl mx-auto px-6 space-y-28">
          {enterpriseFeatures.map((feat, i) => (
            <Reveal key={feat.title}>
              <div
                className={`grid grid-cols-1 lg:grid-cols-2 gap-16 items-center ${
                  i % 2 === 1 ? "lg:flex-row-reverse" : ""
                }`}
              >
                {/* Visual side */}
                <div className={i % 2 === 1 ? "lg:order-2" : ""}>
                  <div
                    className={`relative rounded-3xl p-10 h-72 flex items-center justify-center overflow-hidden ${cardBg}`}
                    style={{
                      boxShadow: isLight
                        ? "0 8px 40px rgba(0,0,0,0.08)"
                        : "0 8px 40px rgba(0,0,0,0.5)",
                    }}
                  >
                    <div
                      className="absolute inset-0 opacity-20"
                      style={{
                        background: `radial-gradient(ellipse 80% 60% at 50% 50%, ${feat.accentColor}40 0%, transparent 70%)`,
                      }}
                    />
                    <feat.icon
                      size={96}
                      style={{ color: feat.accentColor, opacity: 0.3 }}
                    />
                    <div className="absolute bottom-6 left-6 right-6 grid grid-cols-2 gap-3">
                      {feat.points.slice(0, 2).map((p) => (
                        <div
                          key={p}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg"
                          style={{
                            background: isLight
                              ? "rgba(255,255,255,0.8)"
                              : "rgba(255,255,255,0.06)",
                          }}
                        >
                          <CheckCircle2
                            size={12}
                            style={{ color: feat.accentColor, flexShrink: 0 }}
                          />
                          <span
                            className={`text-[10px] font-medium ${headingCls}`}
                          >
                            {p}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Content side */}
                <div className={i % 2 === 1 ? "lg:order-1" : ""}>
                  <span
                    className="text-xs font-semibold tracking-[0.15em] uppercase"
                    style={{ color: feat.accentColor }}
                  >
                    {feat.subtitle}
                  </span>
                  <h3
                    className={`mt-3 text-3xl md:text-4xl font-bold mb-4 ${headingCls}`}
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    {feat.title}
                  </h3>
                  <p className={`text-base leading-relaxed mb-8 ${bodyCls}`}>
                    {feat.desc}
                  </p>
                  <ul className="space-y-3">
                    {feat.points.map((point) => (
                      <li key={point} className="flex items-start gap-3">
                        <CheckCircle2
                          size={18}
                          className="mt-0.5 flex-shrink-0"
                          style={{ color: feat.accentColor }}
                        />
                        <span className={`text-sm ${bodyCls}`}>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/auth"
                    className="inline-flex items-center gap-2 mt-8 text-sm font-semibold transition-colors"
                    style={{ color: feat.accentColor }}
                    data-ocid="enterprise.link"
                  >
                    Learn more <ChevronRight size={16} />
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Deployment Options */}
      <section className={`py-24 ${sectionAltBg}`}>
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="text-center mb-16">
            <span className={labelCls}>Deployment</span>
            <h2
              className={`mt-3 text-4xl font-bold ${headingCls}`}
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Deploy Your Way
            </h2>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {deploymentOptions.map((opt, i) => (
              <Reveal key={opt.title} delay={i * 0.1}>
                <div
                  className={`relative p-8 rounded-2xl h-full ${
                    opt.highlight
                      ? isLight
                        ? "bg-gradient-to-b from-[#EEF2FF] to-[#E0F2FE] border-2 border-[#6366F1]/30"
                        : "bg-gradient-to-b from-[#0F1535] to-[#0D0F1E] border-2 border-[#4D7CFE]/30"
                      : cardBg
                  }`}
                  style={{
                    boxShadow: opt.highlight
                      ? isLight
                        ? "0 8px 32px rgba(99,102,241,0.15)"
                        : "0 8px 32px rgba(77,124,254,0.2)"
                      : isLight
                        ? "0 1px 3px rgba(0,0,0,0.06)"
                        : "0 4px 24px rgba(0,0,0,0.3)",
                  }}
                  data-ocid={`enterprise.item.${i + 1}`}
                >
                  {opt.highlight && (
                    <div
                      className="absolute top-4 right-4 px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                      style={{
                        background:
                          "linear-gradient(135deg, #4D7CFE 0%, #8B5CF6 100%)",
                      }}
                    >
                      POPULAR
                    </div>
                  )}
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-6"
                    style={{
                      background: isLight
                        ? "rgba(99,102,241,0.1)"
                        : "rgba(77,124,254,0.12)",
                    }}
                  >
                    <opt.icon
                      size={24}
                      style={{ color: isLight ? "#6366F1" : "#4D7CFE" }}
                    />
                  </div>
                  <h3
                    className={`text-xl font-bold mb-2 ${headingCls}`}
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    {opt.title}
                  </h3>
                  <p className={`text-sm mb-6 ${bodyCls}`}>{opt.desc}</p>
                  <ul className="space-y-2.5">
                    {opt.features.map((f) => (
                      <li key={f} className="flex items-center gap-2.5">
                        <CheckCircle2
                          size={15}
                          style={{ color: isLight ? "#6366F1" : "#4D7CFE" }}
                        />
                        <span className={`text-sm ${bodyCls}`}>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ROI Calculator */}
      <section className={`py-24 ${pageBg}`}>
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <Reveal>
              <span className={labelCls}>ROI Calculator</span>
              <h2
                className={`mt-3 text-4xl font-bold mb-6 ${headingCls}`}
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                Calculate Your{" "}
                <span
                  style={{
                    background:
                      "linear-gradient(135deg, #4D7CFE 0%, #8B5CF6 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  Savings
                </span>
              </h2>
              <p className={`text-base leading-relaxed mb-6 ${bodyCls}`}>
                Reskilling internal talent is 6x more cost-effective than
                external hiring. See how much your organisation could save by
                investing in continuous upskilling.
              </p>
              <ul className="space-y-3">
                {[
                  "Reduce external hiring costs by up to 60%",
                  "Improve retention — reskilled employees stay 2x longer",
                  "Accelerate time-to-productivity by 40%",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <CheckCircle2
                      size={17}
                      className="mt-0.5 flex-shrink-0"
                      style={{ color: isLight ? "#6366F1" : "#00E5A0" }}
                    />
                    <span className={`text-sm ${bodyCls}`}>{point}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.2}>
              <ROICalculator isLight={isLight} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Enterprise Logos */}
      <section
        className="py-16"
        style={{
          background: isLight
            ? "linear-gradient(135deg, #EEF2FF 0%, #E0F2FE 100%)"
            : "linear-gradient(135deg, #080E2A 0%, #0D0F1E 100%)",
        }}
      >
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="text-center mb-12">
            <p
              className={`text-sm font-semibold tracking-[0.15em] uppercase ${isLight ? "text-[#6366F1]" : "text-[#818CF8]"}`}
            >
              Trusted by world-class enterprises
            </p>
          </Reveal>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-6">
            {enterpriseLogos.map((logo, i) => (
              <Reveal
                key={logo}
                delay={i * 0.04}
                className="flex justify-center"
              >
                <div
                  className={`px-3 py-2 rounded-lg text-sm font-bold tracking-wide ${
                    isLight
                      ? "text-slate-400 hover:text-[#4F46E5]"
                      : "text-white/30 hover:text-white/70"
                  } transition-colors cursor-default`}
                  style={{ fontFamily: "Syne, sans-serif" }}
                  data-ocid={`enterprise.item.${i + 1}`}
                >
                  {logo}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form CTA */}
      <section
        className="py-24"
        style={{
          background: isLight
            ? "linear-gradient(135deg, #312E81 0%, #1E40AF 100%)"
            : "linear-gradient(135deg, #0F1035 0%, #0D1B4B 100%)",
        }}
      >
        <div className="max-w-3xl mx-auto px-6">
          <Reveal className="text-center mb-12">
            <h2
              className={`text-4xl font-bold ${headingCls} mb-4`}
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Talk to Our Enterprise Team
            </h2>
            <p className={`text-lg ${bodyCls}`}>
              Get a personalised demo and ROI assessment for your organisation.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div
              className="rounded-2xl p-8"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.12)",
                backdropFilter: "blur(20px)",
              }}
              data-ocid="enterprise.modal"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label
                    htmlFor="ent-name"
                    className={`block text-xs font-medium ${bodyCls} mb-1.5`}
                  >
                    Full Name
                  </label>
                  <input
                    id="ent-name"
                    type="text"
                    placeholder="Sarah Chen"
                    className={`w-full px-4 py-3 rounded-xl text-sm border focus:outline-none focus:border-[#4D7CFE]/60 transition-colors ${isLight ? "text-slate-800 placeholder:text-slate-400 border-gray-200 bg-white" : "text-white placeholder:text-white/30 border-white/10"}`}
                    style={{ background: "rgba(255,255,255,0.05)" }}
                    data-ocid="enterprise.input"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ent-email"
                    className={`block text-xs font-medium ${bodyCls} mb-1.5`}
                  >
                    Work Email
                  </label>
                  <input
                    id="ent-email"
                    type="email"
                    placeholder="sarah@company.com"
                    className={`w-full px-4 py-3 rounded-xl text-sm border focus:outline-none focus:border-[#4D7CFE]/60 transition-colors ${isLight ? "text-slate-800 placeholder:text-slate-400 border-gray-200 bg-white" : "text-white placeholder:text-white/30 border-white/10"}`}
                    style={{ background: "rgba(255,255,255,0.05)" }}
                    data-ocid="enterprise.input"
                  />
                </div>
              </div>
              <div className="mb-6">
                <label
                  htmlFor="ent-company"
                  className={`block text-xs font-medium ${bodyCls} mb-1.5`}
                >
                  Company Name
                </label>
                <input
                  id="ent-company"
                  type="text"
                  placeholder="Acme Corporation"
                  className={`w-full px-4 py-3 rounded-xl text-sm border focus:outline-none focus:border-[#4D7CFE]/60 transition-colors ${isLight ? "text-slate-800 placeholder:text-slate-400 border-gray-200 bg-white" : "text-white placeholder:text-white/30 border-white/10"}`}
                  style={{ background: "rgba(255,255,255,0.05)" }}
                  data-ocid="enterprise.input"
                />
              </div>
              <button
                type="button"
                className="w-full py-4 rounded-xl font-bold text-[#0F172A] text-sm flex items-center justify-center gap-2"
                style={{
                  background:
                    "linear-gradient(135deg, #00E5A0 0%, #4D7CFE 100%)",
                  boxShadow: "0 8px 32px rgba(0,229,160,0.25)",
                }}
                data-ocid="enterprise.submit_button"
              >
                Request Demo
                <ArrowRight size={18} />
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}
