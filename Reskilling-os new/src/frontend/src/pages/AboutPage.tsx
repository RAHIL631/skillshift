import {
  Award,
  Globe2,
  Heart,
  Lightbulb,
  Rocket,
  Shield,
  Target,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useUIStore } from "../store/uiStore";

const STATS = [
  { value: "50K+", label: "Active Learners" },
  { value: "200+", label: "Enterprise Clients" },
  { value: "95%", label: "Placement Rate" },
  { value: "40+", label: "Countries" },
];

const VALUES = [
  {
    icon: <Rocket size={24} />,
    title: "Innovation First",
    desc: "We push boundaries with AI-driven learning science to reshape how professionals grow.",
    color: "#00E5A0",
  },
  {
    icon: <Users size={24} />,
    title: "People-Centered",
    desc: "Every feature is designed around human potential, not just skill gaps.",
    color: "#4D7CFE",
  },
  {
    icon: <Shield size={24} />,
    title: "Enterprise Trust",
    desc: "SOC 2 certified, GDPR compliant, and built for the standards global enterprises demand.",
    color: "#8B5CF6",
  },
  {
    icon: <Heart size={24} />,
    title: "Radical Inclusion",
    desc: "Reskilling must be accessible to every worker, regardless of background or geography.",
    color: "#FF6B6B",
  },
];

const TEAM = [
  {
    name: "Arjun Mehta",
    title: "Chief Executive Officer",
    bio: "Former VP of Learning at Infosys. Built reskilling programs for 80K+ engineers.",
    initials: "AM",
    color: "#00E5A0",
  },
  {
    name: "Sarah Chen",
    title: "Chief Product Officer",
    bio: "Ex-Workday product lead. Drove growth of the talent intelligence suite to 3M users.",
    initials: "SC",
    color: "#4D7CFE",
  },
  {
    name: "Marcus Williams",
    title: "Chief Technology Officer",
    bio: "MIT AI Lab alumnus. Architected ML pipelines serving Fortune 100 HR departments.",
    initials: "MW",
    color: "#8B5CF6",
  },
  {
    name: "Priya Patel",
    title: "VP of Enterprise Sales",
    bio: "20 years in enterprise SaaS. Closed landmark deals with SAP, Siemens, and HSBC.",
    initials: "PP",
    color: "#FF6B6B",
  },
  {
    name: "Diego Reyes",
    title: "Head of AI Research",
    bio: "PhD in Cognitive Science. Published 30+ papers on adaptive learning systems.",
    initials: "DR",
    color: "#F59E0B",
  },
  {
    name: "Emma Larsson",
    title: "VP of Customer Success",
    bio: "Leads a global team ensuring 200+ enterprise clients hit measurable reskilling ROI.",
    initials: "EL",
    color: "#06B6D4",
  },
];

const MILESTONES = [
  {
    year: "2020",
    title: "Founded in San Francisco",
    desc: "Three engineers and one mission: make reskilling work at enterprise scale.",
    icon: <Lightbulb size={16} />,
  },
  {
    year: "2021",
    title: "Seed Round & First 100 Clients",
    desc: "$8M seed led by Sequoia. First 100 enterprise clients onboarded within 6 months.",
    icon: <Rocket size={16} />,
  },
  {
    year: "2022",
    title: "Series A & Global Expansion",
    desc: "$42M Series A. Offices opened in London and Singapore. Reached 10K learners.",
    icon: <Globe2 size={16} />,
  },
  {
    year: "2023",
    title: "AI Skills Graph Launch",
    desc: "Launched proprietary AI Skills Graph powering real-time job fit analysis.",
    icon: <Zap size={16} />,
  },
  {
    year: "2024",
    title: "50K Learners, 200 Enterprises",
    desc: "Series B close at $120M. Named Gartner Cool Vendor in Learning Technologies.",
    icon: <Award size={16} />,
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.6,
      ease: "easeOut",
    },
  }),
} as any;

export function AboutPage() {
  const { theme } = useUIStore();
  const isLight = theme === "light";
  const bg = isLight ? "bg-[#F8FAFC]" : "bg-[#080810]";
  const heading = isLight ? "text-slate-900" : "text-white";
  const sub = isLight ? "text-slate-500" : "text-white/50";
  const card = isLight
    ? "bg-white border border-gray-100 shadow-sm rounded-2xl p-6"
    : "backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6";

  return (
    <div className={`${bg} min-h-screen`}>
      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-24 px-4">
        {/* Background particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {(
            [
              "p0",
              "p1",
              "p2",
              "p3",
              "p4",
              "p5",
              "p6",
              "p7",
              "p8",
              "p9",
              "p10",
              "p11",
              "p12",
              "p13",
              "p14",
              "p15",
              "p16",
              "p17",
              "p18",
              "p19",
            ] as const
          ).map((pid, i) => (
            <motion.div
              key={pid}
              className="absolute rounded-full"
              style={{
                width: Math.random() * 4 + 2,
                height: Math.random() * 4 + 2,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                background: ["#00E5A0", "#4D7CFE", "#8B5CF6"][i % 3],
                opacity: 0.4,
              }}
              animate={{
                y: [0, -30, 0],
                opacity: [0.4, 0.8, 0.4],
              }}
              transition={{
                duration: 3 + (i % 4),
                repeat: Number.POSITIVE_INFINITY,
                delay: i * 0.3,
              }}
            />
          ))}
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#4D7CFE]/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#00E5A0]/8 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <motion.div
            initial="hidden"
            animate="visible"
            custom={0}
            variants={fadeUp}
          >
            <span
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono tracking-widest mb-6"
              style={{
                background: isLight
                  ? "rgba(77,124,254,0.1)"
                  : "rgba(77,124,254,0.15)",
                color: "#4D7CFE",
                border: "1px solid rgba(77,124,254,0.3)",
              }}
            >
              <Target size={12} /> OUR STORY
            </span>
          </motion.div>
          <motion.h1
            initial="hidden"
            animate="visible"
            custom={1}
            variants={fadeUp}
            className={`text-5xl md:text-7xl font-bold mb-6 leading-tight ${heading}`}
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Reskilling the{" "}
            <span className="bg-gradient-to-r from-[#00E5A0] to-[#4D7CFE] bg-clip-text text-transparent">
              World's Workforce
            </span>
          </motion.h1>
          <motion.p
            initial="hidden"
            animate="visible"
            custom={2}
            variants={fadeUp}
            className={`text-xl md:text-2xl ${sub} max-w-2xl mx-auto leading-relaxed`}
          >
            We exist to make professional reinvention possible for everyone —
            from frontline workers to Fortune 500 executives.
          </motion.p>
        </div>
      </section>

      {/* Stats Banner */}
      <section
        className={`${isLight ? "bg-white border-y border-gray-100" : "border-y border-white/5"} py-12 px-4`}
      >
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={i}
              variants={fadeUp}
              className="text-center"
            >
              <div
                className="text-4xl md:text-5xl font-bold mb-1"
                style={{
                  fontFamily: "Syne, sans-serif",
                  background: "linear-gradient(135deg, #00E5A0, #4D7CFE)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {s.value}
              </div>
              <div className={`text-sm ${sub}`}>{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Mission + Values */}
      <section className="max-w-6xl mx-auto px-4 py-24">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="text-center mb-16"
        >
          <h2
            className={`text-4xl font-bold mb-4 ${heading}`}
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Our Core Values
          </h2>
          <p className={`text-lg ${sub} max-w-xl mx-auto`}>
            Everything we build flows from four uncompromising principles.
          </p>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {VALUES.map((v, i) => (
            <motion.div
              key={v.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={i}
              variants={fadeUp}
              whileHover={{ y: -6 }}
              className={`${card} flex flex-col gap-4`}
              data-ocid="about.card"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ background: `${v.color}20`, color: v.color }}
              >
                {v.icon}
              </div>
              <h3 className={`font-bold text-lg ${heading}`}>{v.title}</h3>
              <p className={`text-sm leading-relaxed ${sub}`}>{v.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Leadership Team */}
      <section className={`${isLight ? "bg-white py-24" : "py-24"} px-4`}>
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-center mb-16"
          >
            <h2
              className={`text-4xl font-bold mb-4 ${heading}`}
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Leadership Team
            </h2>
            <p className={`text-lg ${sub}`}>The minds behind the mission.</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TEAM.map((member, i) => (
              <motion.div
                key={member.name}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
                whileHover={{ y: -4 }}
                className={`${card} flex flex-col gap-4`}
                data-ocid={`about.item.${i + 1}`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-bold flex-shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${member.color}40, ${member.color}20)`,
                      color: member.color,
                      border: `1px solid ${member.color}30`,
                    }}
                  >
                    {member.initials}
                  </div>
                  <div>
                    <div className={`font-bold ${heading}`}>{member.name}</div>
                    <div className={`text-xs ${sub}`}>{member.title}</div>
                  </div>
                </div>
                <p className={`text-sm leading-relaxed ${sub}`}>{member.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="max-w-4xl mx-auto px-4 py-24">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="text-center mb-16"
        >
          <h2
            className={`text-4xl font-bold mb-4 ${heading}`}
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Our Journey
          </h2>
        </motion.div>
        <div className="relative">
          {/* vertical line */}
          <div
            className={`absolute left-6 top-0 bottom-0 w-px ${isLight ? "bg-gray-200" : "bg-white/10"}`}
          />
          <div className="flex flex-col gap-10">
            {MILESTONES.map((m, i) => (
              <motion.div
                key={m.year}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
                className="relative pl-16"
                data-ocid={`about.item.${i + 1}`}
              >
                <div
                  className="absolute left-0 w-12 h-12 rounded-xl flex items-center justify-center text-xs font-bold"
                  style={{
                    background: "linear-gradient(135deg, #00E5A080, #4D7CFE40)",
                    color: "#00E5A0",
                    border: "1px solid rgba(0,229,160,0.3)",
                  }}
                >
                  {m.icon}
                </div>
                <div className={`${card} flex flex-col gap-2`}>
                  <div className="flex items-center gap-3">
                    <span
                      className="text-xs font-mono px-2 py-0.5 rounded"
                      style={{
                        background: "rgba(0,229,160,0.15)",
                        color: "#00E5A0",
                      }}
                    >
                      {m.year}
                    </span>
                    <h3 className={`font-bold ${heading}`}>{m.title}</h3>
                  </div>
                  <p className={`text-sm ${sub}`}>{m.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer space */}
      <div className="h-16" />
    </div>
  );
}
