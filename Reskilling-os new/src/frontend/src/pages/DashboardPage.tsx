import { Link, useNavigate } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  Award,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Download,
  ExternalLink,
  Flame,
  HelpCircle,
  LayoutDashboard,
  MapPin,
  Search,
  Settings,
  TrendingUp,
  User,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useUIStore } from "../store/uiStore";

const NAV = [
  {
    icon: <LayoutDashboard size={18} />,
    label: "Dashboard",
    page: "/dashboard",
  },
  { icon: <User size={18} />, label: "Profile", page: "/profile" },
  { icon: <HelpCircle size={18} />, label: "Quiz", page: "/quiz" },
  { icon: <AlertTriangle size={18} />, label: "Risk Score", page: "/risk" },
  { icon: <BookOpen size={18} />, label: "Learning Path", page: "/path" },
  {
    icon: <Briefcase size={18} />,
    label: "Job Matches",
    page: "/dashboard#job-matches",
  },
  {
    icon: <Award size={18} />,
    label: "Certificates",
    page: "/dashboard#certificates",
  },
  { icon: <Settings size={18} />, label: "Settings", page: "/settings" },
];

const RADAR_DATA = [
  { subject: "React", A: 88, fullMark: 100 },
  { subject: "Node.js", A: 70, fullMark: 100 },
  { subject: "TypeScript", A: 82, fullMark: 100 },
  { subject: "DevOps", A: 55, fullMark: 100 },
  { subject: "Design", A: 63, fullMark: 100 },
  { subject: "ML/AI", A: 40, fullMark: 100 },
];

const AREA_DATA = [
  { week: "W1", progress: 12 },
  { week: "W2", progress: 28 },
  { week: "W3", progress: 41 },
  { week: "W4", progress: 55 },
  { week: "W5", progress: 63 },
  { week: "W6", progress: 78 },
];

const JOBS = [
  {
    title: "Senior Software Engineer — AI Platform",
    company: "Microsoft",
    match: 94,
    remote: true,
    salary: "$180–220K",
    logo: "MS",
  },
  {
    title: "Staff Frontend Engineer",
    company: "Salesforce",
    match: 89,
    remote: true,
    salary: "$165–200K",
    logo: "SF",
  },
  {
    title: "Principal Engineer, Cloud",
    company: "SAP",
    match: 82,
    remote: false,
    salary: "$160–195K",
    logo: "SAP",
  },
  {
    title: "Engineering Lead — Data Platform",
    company: "Accenture",
    match: 77,
    remote: true,
    salary: "$155–185K",
    logo: "AC",
  },
];

const CERTS = [
  {
    title: "AWS Certified Solutions Architect",
    issuer: "Amazon Web Services",
    date: "Mar 2026",
    credentialId: "AWS-1234-ABCD",
  },
  {
    title: "Google Cloud Professional",
    issuer: "Google Cloud",
    date: "Feb 2026",
    credentialId: "GCP-5678-EFGH",
  },
  {
    title: "TypeScript Advanced Developer",
    issuer: "Reskilling OS",
    date: "Jan 2026",
    credentialId: "ROS-9012-IJKL",
  },
];

const RISK_SCORE = 62;

function riskColor(s: number) {
  if (s < 40) return "#00E5A0";
  if (s < 65) return "#F59E0B";
  return "#FF6B6B";
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState(0);
  const { notifications, setNotificationPanelOpen, theme } = useUIStore();
  const notifCount = notifications.filter((n) => !n.read).length;
  const isLight = theme === "light";

  const t = {
    pageBg: isLight ? "bg-slate-50" : "bg-[#080810]",
    sidebar: isLight
      ? "bg-white border-r border-gray-100 shadow-sm"
      : "bg-[#0D0D1F] border-r border-white/5",
    sidebarLabel: isLight ? "text-slate-400" : "text-white/40",
    sidebarNavActive: isLight
      ? "bg-[#4D7CFE]/10 text-[#4D7CFE]"
      : "bg-neon/10 text-neon",
    sidebarNavInactive: isLight
      ? "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
      : "text-white/40 hover:text-white hover:bg-white/5",
    sidebarActiveLine: isLight ? "bg-[#4D7CFE]" : "bg-neon",
    topbar: isLight
      ? "bg-white/95 border-b border-gray-100 shadow-sm"
      : "bg-[#080810]/80 border-b border-white/5",
    searchIcon: isLight ? "text-slate-400" : "text-white/30",
    searchInput: isLight
      ? "flex-1 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 outline-none"
      : "flex-1 bg-transparent text-sm text-white placeholder:text-white/20 outline-none font-dmSans",
    notifBtn: isLight
      ? "relative p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-all"
      : "relative p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-all",
    card: isLight
      ? "bg-white border border-gray-100 shadow-sm"
      : "backdrop-blur-xl bg-white/5 border border-white/10",
    cardLabel: isLight ? "text-slate-400" : "text-white/40",
    heading: isLight ? "text-slate-900" : "text-white",
    subtext: isLight ? "text-slate-500" : "text-white/50",
    muted: isLight ? "text-slate-400" : "text-white/30",
    jobCard: isLight
      ? "flex items-center gap-4 p-3 rounded-xl border border-gray-100 hover:border-[#4D7CFE]/30 hover:shadow-md transition-all cursor-pointer bg-white"
      : "flex items-center gap-4 p-3 rounded-xl border border-white/5 transition-all cursor-pointer",
    jobLogo: isLight
      ? "bg-[#4D7CFE]/10 text-[#4D7CFE]"
      : "bg-electric/10 text-electric",
    applyBtn: isLight
      ? "px-3 py-1.5 rounded-lg text-xs font-syne border border-[#4D7CFE]/30 text-[#4D7CFE] hover:bg-[#4D7CFE]/10 transition-all"
      : "px-3 py-1.5 rounded-lg text-xs font-syne border border-electric/30 text-electric hover:bg-electric/10 transition-all",
    certCard: isLight
      ? "p-4 rounded-xl border border-[#8B5CF6]/20 bg-[#8B5CF6]/5 transition-all"
      : "p-4 rounded-xl border border-violet/20 bg-violet/5 transition-all",
    radarGrid: isLight ? "rgba(0,0,0,0.07)" : "rgba(255,255,255,0.08)",
    radarTick: isLight ? "#64748b" : "rgba(255,255,255,0.4)",
    tooltipStyle: isLight
      ? {
          background: "#fff",
          border: "1px solid rgba(0,0,0,0.08)",
          borderRadius: 8,
          color: "#0f172a",
        }
      : {
          background: "#16162A",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 8,
          color: "#fff",
        },
    xAxisTick: isLight
      ? { fill: "#94a3b8", fontSize: 10 }
      : { fill: "rgba(255,255,255,0.3)", fontSize: 10 },
  };

  const color = riskColor(RISK_SCORE);
  const size = 140;
  const cx = size / 2;
  const cy = size / 2 + 10;
  const r = 52;
  const startAngle = -150;
  const endAngle = 150;
  const totalArc = endAngle - startAngle;
  const targetAngle = startAngle + (RISK_SCORE / 100) * totalArc;

  const polarToXY = (angle: number) => {
    const rad = ((angle - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const describeArc = (s: number, e: number) => {
    const sp = polarToXY(s);
    const ep = polarToXY(e);
    const lg = e - s > 180 ? 1 : 0;
    return `M ${sp.x} ${sp.y} A ${r} ${r} 0 ${lg} 1 ${ep.x} ${ep.y}`;
  };

  return (
    <div className={`flex min-h-screen ${t.pageBg} pt-16`}>
      {/* Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 64 : 220 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className={`fixed left-0 top-16 bottom-0 z-30 flex flex-col ${t.sidebar} overflow-hidden`}
      >
        <div
          className={`flex items-center justify-between p-3 border-b ${isLight ? "border-gray-100" : "border-white/5"}`}
        >
          {!collapsed && (
            <span
              className={`text-xs font-syne font-bold ${t.sidebarLabel} tracking-widest uppercase pl-1`}
            >
              Reskilling OS
            </span>
          )}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className={`p-1.5 rounded-lg transition-all ml-auto ${
              isLight
                ? "text-slate-400 hover:text-[#4D7CFE] hover:bg-[#4D7CFE]/10"
                : "text-white/30 hover:text-neon hover:bg-neon/10"
            }`}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
        <nav className="flex flex-col gap-1 p-2 flex-1">
          {NAV.map((item, i) => (
            <motion.button
              key={item.label}
              type="button"
              whileHover={{ x: 2 }}
              onClick={() => {
                setActiveNav(i);
                navigate({ to: item.page });
              }}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all relative ${
                activeNav === i ? t.sidebarNavActive : t.sidebarNavInactive
              }`}
            >
              {activeNav === i && (
                <motion.div
                  layoutId="activeNav"
                  className={`absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 ${t.sidebarActiveLine} rounded-full`}
                  style={
                    isLight ? {} : { boxShadow: "0 0 8px rgba(0,229,160,0.8)" }
                  }
                />
              )}
              <span className="shrink-0">{item.icon}</span>
              {!collapsed && (
                <motion.span
                  initial={false}
                  animate={{ opacity: collapsed ? 0 : 1 }}
                  className="text-xs font-syne tracking-wider whitespace-nowrap"
                >
                  {item.label}
                </motion.span>
              )}
            </motion.button>
          ))}
        </nav>
      </motion.aside>

      {/* Main */}
      <div
        className="flex-1 flex flex-col transition-all"
        style={{ marginLeft: collapsed ? 64 : 220 }}
      >
        {/* Topbar */}
        <div
          className={`sticky top-16 z-20 flex items-center gap-4 px-6 py-3 backdrop-blur-xl ${t.topbar}`}
        >
          <div className="flex items-center gap-2 flex-1 max-w-sm">
            <Search size={14} className={t.searchIcon} />
            <input
              type="text"
              placeholder="Search Reskilling OS..."
              className={t.searchInput}
              aria-label="Search"
            />
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              className={t.notifBtn}
              aria-label="Notifications"
              onClick={() => setNotificationPanelOpen(true)}
            >
              <Bell size={16} />
              {notifCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-plasma text-white text-[10px] font-bold flex items-center justify-center">
                  {notifCount}
                </span>
              )}
            </button>
            <Link
              to="/profile"
              className="flex items-center gap-2 group cursor-pointer"
              data-ocid="dashboard.link"
            >
              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-xs">
                  PS
                </div>
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="text-xs font-semibold text-white/80 group-hover:text-white transition-colors leading-none">
                  Priya Sharma
                </span>
                <div className="flex items-center gap-1 mt-0.5">
                  <Crown size={9} className="text-violet-400" />
                  <span
                    className="text-[10px] font-bold"
                    style={{
                      background: "linear-gradient(90deg,#8B5CF6,#6366F1)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    Ultra Pro
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* Grid */}
        <div className="p-6 grid grid-cols-3 gap-5">
          {/* Welcome card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`col-span-3 ${t.card} rounded-2xl p-6 flex items-center justify-between`}
          >
            <div>
              <p className={`${t.cardLabel} font-dmSans text-sm`}>
                Good morning,
              </p>
              <h2 className={`font-syne font-bold text-2xl ${t.heading} mt-1`}>
                Priya Sharma
              </h2>
              <p className={`${t.subtext} font-dmSans text-sm mt-2 max-w-lg`}>
                Your reskilling risk score improved 4 points this week. You're
                on track — keep the momentum going.
              </p>
            </div>
            <div className="flex gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                onClick={() => navigate({ to: "/quiz" })}
                className={`px-4 py-2 rounded-xl text-xs font-syne border transition-all ${
                  isLight
                    ? "border-[#4D7CFE]/30 text-[#4D7CFE] bg-[#4D7CFE]/5 hover:bg-[#4D7CFE]/10"
                    : "border-neon/30 text-neon bg-neon/5 hover:bg-neon/10"
                }`}
              >
                Retake Quiz
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                onClick={() => navigate({ to: "/path" })}
                className="px-4 py-2 rounded-xl text-xs font-syne text-black"
                style={{
                  background: "linear-gradient(135deg, #00E5A0, #4D7CFE)",
                }}
              >
                Continue Reskilling
              </motion.button>
            </div>
          </motion.div>

          {/* Risk Gauge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            whileHover={{ boxShadow: `0 0 30px ${color}20` }}
            className={`${t.card} rounded-2xl p-5 flex flex-col items-center cursor-pointer transition-all`}
            onClick={() => navigate({ to: "/risk" })}
          >
            <div className="flex items-center justify-between w-full mb-2">
              <span
                className={`text-xs font-syne ${t.cardLabel} tracking-widest uppercase`}
              >
                Reskilling Risk Score
              </span>
              <ExternalLink size={12} className={t.muted} />
            </div>
            <svg
              width={size}
              height={size * 0.75}
              viewBox={`0 0 ${size} ${size * 0.75}`}
              aria-hidden="true"
            >
              <path
                d={describeArc(startAngle, endAngle)}
                fill="none"
                stroke={isLight ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.05)"}
                strokeWidth="6"
                strokeLinecap="round"
              />
              {[
                { s: startAngle, e: startAngle + totalArc * 0.4, c: "#00E5A0" },
                {
                  s: startAngle + totalArc * 0.4,
                  e: startAngle + totalArc * 0.7,
                  c: "#F59E0B",
                },
                { s: startAngle + totalArc * 0.7, e: endAngle, c: "#FF6B6B" },
              ].map((z) => (
                <path
                  key={z.c}
                  d={describeArc(z.s, z.e)}
                  fill="none"
                  stroke={z.c}
                  strokeWidth="6"
                  strokeLinecap="round"
                  style={{ filter: `drop-shadow(0 0 4px ${z.c}60)` }}
                />
              ))}
              <motion.line
                x1={cx}
                y1={cy}
                x2={
                  cx + (r - 10) * Math.cos(((targetAngle - 90) * Math.PI) / 180)
                }
                y2={
                  cy + (r - 10) * Math.sin(((targetAngle - 90) * Math.PI) / 180)
                }
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                animate={{
                  x2:
                    cx +
                    (r - 10) * Math.cos(((targetAngle - 90) * Math.PI) / 180),
                  y2:
                    cy +
                    (r - 10) * Math.sin(((targetAngle - 90) * Math.PI) / 180),
                }}
                transition={{
                  type: "spring",
                  stiffness: 60,
                  damping: 12,
                  delay: 0.5,
                }}
                style={{ filter: `drop-shadow(0 0 6px ${color})` }}
              />
              <circle cx={cx} cy={cy} r="4" fill={color} />
            </svg>
            <div className="font-syne font-bold text-3xl" style={{ color }}>
              {RISK_SCORE}
            </div>
            <div className={`${t.muted} font-dmSans text-xs mt-0.5`}>
              Moderate Risk
            </div>
          </motion.div>

          {/* Radar chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`${t.card} rounded-2xl p-5`}
          >
            <span
              className={`text-xs font-syne ${t.cardLabel} tracking-widest uppercase block mb-3`}
            >
              Reskilling Skills Radar
            </span>
            <ResponsiveContainer width="100%" height={180}>
              <RadarChart data={RADAR_DATA}>
                <PolarGrid stroke={t.radarGrid} />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{
                    fill: t.radarTick,
                    fontSize: 10,
                    fontFamily: "DM Sans",
                  }}
                />
                <Radar
                  name="Skills"
                  dataKey="A"
                  stroke="#4D7CFE"
                  fill="#4D7CFE"
                  fillOpacity={0.15}
                  strokeWidth={1.5}
                />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Learning Progress */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className={`${t.card} rounded-2xl p-5`}
          >
            <div className="flex items-center justify-between mb-1">
              <span
                className={`text-xs font-syne ${t.cardLabel} tracking-widest uppercase`}
              >
                Reskilling Progress
              </span>
              <span
                className={`font-syne font-bold text-sm ${isLight ? "text-[#00C48C]" : "text-neon"}`}
              >
                78%
              </span>
            </div>
            <p className={`${t.muted} font-dmSans text-xs mb-3`}>
              TypeScript Advanced • Week 6
            </p>
            <ResponsiveContainer width="100%" height={100}>
              <AreaChart data={AREA_DATA}>
                <defs>
                  <linearGradient id="neonGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00E5A0" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#00E5A0" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="week"
                  tick={t.xAxisTick}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Tooltip contentStyle={t.tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="progress"
                  stroke="#00E5A0"
                  strokeWidth={2}
                  fill="url(#neonGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
            <div
              className={`h-1.5 rounded-full mt-3 ${isLight ? "bg-slate-100" : "bg-white/5"}`}
            >
              <motion.div
                className="h-full rounded-full bg-neon"
                initial={{ width: 0 }}
                animate={{ width: "78%" }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                style={{ boxShadow: "0 0 8px rgba(0,229,160,0.5)" }}
              />
            </div>
          </motion.div>

          {/* Job Matches */}
          <motion.div
            id="job-matches"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className={`col-span-2 ${t.card} rounded-2xl p-5`}
          >
            <div className="flex items-center justify-between mb-4">
              <span
                className={`text-xs font-syne ${t.cardLabel} tracking-widest uppercase`}
              >
                Reskilling Job Matches
              </span>
              <span
                className={`text-xs font-dmSans ${isLight ? "text-[#4D7CFE]" : "text-electric"}`}
              >
                4 new this week
              </span>
            </div>
            <div className="flex flex-col gap-3">
              {JOBS.map((job, i) => (
                <motion.div
                  key={job.title}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.08 }}
                  whileHover={{ x: 3 }}
                  className={t.jobCard}
                >
                  <div
                    className={`w-10 h-10 rounded-xl ${t.jobLogo} flex items-center justify-center font-syne font-bold text-xs`}
                  >
                    {job.logo}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-syne text-sm ${t.heading} truncate`}>
                      {job.title}
                    </p>
                    <p
                      className={`text-xs ${t.subtext} font-dmSans flex items-center gap-1 mt-0.5`}
                    >
                      <Building2 size={10} />
                      {job.company}
                      <span className="mx-1">·</span>
                      <MapPin size={10} />
                      {job.remote ? "Remote" : "On-site"}
                      <span className="mx-1">·</span>
                      {job.salary}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`font-syne font-bold text-lg ${isLight ? "text-[#00C48C]" : "text-neon"}`}
                    >
                      {job.match}%
                    </div>
                    <div className={`text-xs ${t.muted} font-dmSans`}>
                      match
                    </div>
                  </div>
                  <button type="button" className={t.applyBtn}>
                    Apply
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Certificates */}
          <motion.div
            id="certificates"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className={`${t.card} rounded-2xl p-5`}
          >
            <div className="flex items-center justify-between mb-4">
              <span
                className={`text-xs font-syne ${t.cardLabel} tracking-widest uppercase`}
              >
                Reskilling Certificates
              </span>
              <TrendingUp
                size={14}
                className={isLight ? "text-[#00C48C]" : "text-neon"}
              />
            </div>
            <div className="flex flex-col gap-3">
              {CERTS.map((cert) => (
                <motion.div
                  key={cert.title}
                  whileHover={{
                    y: -1,
                    boxShadow: "0 0 20px rgba(139,92,246,0.15)",
                  }}
                  className={t.certCard}
                >
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1 pr-2">
                      <p className={`font-syne text-sm ${t.heading} truncate`}>
                        {cert.title}
                      </p>
                      <p className={`text-xs ${t.subtext} font-dmSans mt-0.5`}>
                        {cert.issuer} · {cert.date}
                      </p>
                      <p className={`text-[10px] font-mono ${t.muted} mt-0.5`}>
                        {cert.credentialId}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="p-1.5 rounded-lg bg-violet/10 text-violet hover:bg-violet/20 transition-all flex-shrink-0"
                      aria-label="Download certificate"
                    >
                      <Download size={12} />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center gap-1">
                    <Award size={12} className="text-violet" />
                    <span className="text-xs text-violet/70 font-dmSans">
                      Verified credential
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Learning Streak Widget */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className={`${t.card} rounded-2xl p-5`}
          >
            <div className="flex items-center justify-between mb-4">
              <span
                className={`text-xs font-syne ${t.cardLabel} tracking-widest uppercase`}
              >
                Learning Streak
              </span>
              <Flame size={16} className="text-orange-400" />
            </div>
            <div className="flex items-center gap-6">
              <div className="flex flex-col items-center">
                <motion.div
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.7 }}
                  className="relative"
                >
                  <span
                    className="text-5xl font-bold"
                    style={{
                      fontFamily: "Syne, sans-serif",
                      background: "linear-gradient(135deg, #F97316, #EF4444)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    14
                  </span>
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{
                      duration: 2,
                      repeat: Number.POSITIVE_INFINITY,
                    }}
                    className="absolute -top-1 -right-4"
                  >
                    🔥
                  </motion.div>
                </motion.div>
                <span className={`text-xs ${t.muted} mt-1`}>day streak</span>
              </div>
              <div
                className={`w-px h-12 ${isLight ? "bg-gray-200" : "bg-white/10"}`}
              />
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Zap size={12} style={{ color: "#F59E0B" }} />
                  <span className={`text-xs ${t.subtext}`}>
                    Longest: <strong className={t.heading}>31 days</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp size={12} style={{ color: "#00E5A0" }} />
                  <span className={`text-xs ${t.subtext}`}>
                    This week: <strong className={t.heading}>5/7 days</strong>
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-1 mt-4">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                (day, di) => (
                  <div
                    key={day}
                    className="flex flex-col items-center gap-1 flex-1"
                  >
                    <div
                      className="w-full h-6 rounded"
                      style={{
                        background: [0, 1, 2, 3, 4].includes(di)
                          ? "linear-gradient(180deg, #F97316, #EF4444)"
                          : isLight
                            ? "#F1F5F9"
                            : "rgba(255,255,255,0.08)",
                      }}
                    />
                    <span className={`text-[9px] ${t.muted}`}>
                      {day.charAt(0)}
                    </span>
                  </div>
                ),
              )}
            </div>
          </motion.div>

          {/* Upcoming Deadlines */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className={`${t.card} rounded-2xl p-5`}
          >
            <div className="flex items-center justify-between mb-4">
              <span
                className={`text-xs font-syne ${t.cardLabel} tracking-widest uppercase`}
              >
                Upcoming Deadlines
              </span>
              <Clock
                size={14}
                className={isLight ? "text-slate-400" : "text-white/40"}
              />
            </div>
            <div className="flex flex-col gap-3">
              {[
                {
                  course: "Kubernetes for Production Engineers",
                  due: "Mar 28",
                  progress: 72,
                  color: "#4D7CFE",
                },
                {
                  course: "Data Engineering with Apache Spark",
                  due: "Apr 5",
                  progress: 45,
                  color: "#F59E0B",
                },
                {
                  course: "Advanced TypeScript Patterns",
                  due: "Apr 12",
                  progress: 88,
                  color: "#00E5A0",
                },
              ].map((item, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static array
                <div key={`dl-${i}`} className="flex flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`text-xs font-medium ${t.heading} leading-tight line-clamp-1`}
                    >
                      {item.course}
                    </span>
                    <span
                      className={`text-[10px] font-mono ${t.muted} whitespace-nowrap`}
                    >
                      {item.due}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex-1 h-1.5 rounded-full ${isLight ? "bg-gray-100" : "bg-white/8"}`}
                    >
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${item.progress}%`,
                          background: item.color,
                        }}
                      />
                    </div>
                    <span
                      className="text-[10px] font-mono"
                      style={{ color: item.color }}
                    >
                      {item.progress}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Recent Activity Feed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className={`col-span-2 ${t.card} rounded-2xl p-5`}
          >
            <div className="flex items-center justify-between mb-4">
              <span
                className={`text-xs font-syne ${t.cardLabel} tracking-widest uppercase`}
              >
                Recent Activity
              </span>
              <Activity
                size={14}
                className={isLight ? "text-slate-400" : "text-white/40"}
              />
            </div>
            <div className="flex flex-col gap-1">
              {[
                {
                  icon: <BookOpen size={13} />,
                  color: "#00E5A0",
                  text: "Completed Module 4 of Kubernetes for Production",
                  time: "2h ago",
                },
                {
                  icon: <Briefcase size={13} />,
                  color: "#4D7CFE",
                  text: "Applied to Senior AI Engineer at Microsoft",
                  time: "4h ago",
                },
                {
                  icon: <Award size={13} />,
                  color: "#8B5CF6",
                  text: "Earned AWS Solutions Architect Certificate",
                  time: "Yesterday",
                },
                {
                  icon: <TrendingUp size={13} />,
                  color: "#F59E0B",
                  text: "Risk Score improved from 68 to 62 this week",
                  time: "2d ago",
                },
                {
                  icon: <User size={13} />,
                  color: "#06B6D4",
                  text: "Updated skills profile with Python and Spark",
                  time: "3d ago",
                },
                {
                  icon: <ExternalLink size={13} />,
                  color: "#FF6B6B",
                  text: "Shared Learning Path with team cohort",
                  time: "4d ago",
                },
              ].map((item) => (
                <motion.div
                  key={item.text}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.85 }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${isLight ? "hover:bg-slate-50" : "hover:bg-white/4"}`}
                >
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: `${item.color}20`, color: item.color }}
                  >
                    {item.icon}
                  </div>
                  <span className={`text-xs flex-1 ${t.subtext}`}>
                    {item.text}
                  </span>
                  <span
                    className={`text-[10px] font-mono ${t.muted} whitespace-nowrap`}
                  >
                    {item.time}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
