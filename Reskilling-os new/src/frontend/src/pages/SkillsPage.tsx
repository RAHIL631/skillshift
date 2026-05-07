import { motion } from "motion/react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useUIStore } from "../store/uiStore";
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Database,
  Globe2,
  LayoutDashboard,
  Palette,
  Search,
  Settings,
  Star,
  Terminal,
  User,
  Zap,
} from "lucide-react";

const NAV = [
  { icon: <LayoutDashboard size={18} />, label: "Dashboard", page: "/dashboard" },
  { icon: <User size={18} />, label: "Profile", page: "/profile" },
  { icon: <Terminal size={18} />, label: "Skills", page: "/skills" },
  { icon: <Zap size={18} />, label: "Assessment", page: "/assessment" },
  { icon: <Settings size={18} />, label: "Settings", page: "/settings" },
];

const SKILLS = [
  { name: "React", category: "Frontend", level: 90, icon: <Globe2 size={16} /> },
  { name: "TypeScript", category: "Language", level: 85, icon: <Code2 size={16} /> },
  { name: "Node.js", category: "Backend", level: 80, icon: <Cpu size={16} /> },
  { name: "PostgreSQL", category: "Database", level: 75, icon: <Database size={16} /> },
  { name: "UI/UX Design", category: "Design", level: 65, icon: <Palette size={16} /> },
];

export function SkillsPage() {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState(2); // Skills is index 2
  const { theme } = useUIStore();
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
    card: isLight
      ? "bg-white border border-gray-100 shadow-sm"
      : "backdrop-blur-xl bg-white/5 border border-white/10",
    cardLabel: isLight ? "text-slate-400" : "text-white/40",
    heading: isLight ? "text-slate-900" : "text-white",
    subtext: isLight ? "text-slate-500" : "text-white/50",
    muted: isLight ? "text-slate-400" : "text-white/30",
    skillCard: isLight
      ? "flex flex-col gap-4 p-5 rounded-2xl border border-gray-100 bg-white hover:border-[#4D7CFE]/30 hover:shadow-md transition-all cursor-pointer"
      : "flex flex-col gap-4 p-5 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 transition-all cursor-pointer",
  };

  return (
    <div className={`flex min-h-screen ${t.pageBg} pt-16`}>
      {/* Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 64 : 220 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className={`fixed left-0 top-16 bottom-0 z-30 flex flex-col ${t.sidebar} overflow-hidden`}
      >
        <div className={`flex items-center justify-between p-3 border-b ${isLight ? "border-gray-100" : "border-white/5"}`}>
          {!collapsed && (
            <span className={`text-xs font-syne font-bold ${t.sidebarLabel} tracking-widest uppercase pl-1`}>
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
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
        <nav className="flex flex-col gap-1 p-2 flex-1">
          {NAV.map((item, i) => (
            <motion.button
              key={item.label}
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
                  style={isLight ? {} : { boxShadow: "0 0 8px rgba(0,229,160,0.8)" }}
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

      {/* Main Content */}
      <div className="flex-1 flex flex-col transition-all" style={{ marginLeft: collapsed ? 64 : 220 }}>
        <div className={`sticky top-16 z-20 flex items-center gap-4 px-6 py-3 backdrop-blur-xl ${t.topbar}`}>
          <div className="flex items-center gap-2 flex-1 max-w-sm">
            <Search size={14} className={t.searchIcon} />
            <input type="text" placeholder="Search skills..." className={t.searchInput} />
          </div>
        </div>

        <div className="p-6 max-w-5xl mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8`}
          >
            <div>
              <h1 className={`text-3xl font-syne font-bold ${t.heading}`}>My Skills</h1>
              <p className={`text-sm font-dmSans ${t.subtext} mt-1`}>Manage and track your technical proficiencies.</p>
            </div>
            <button
              onClick={() => navigate({ to: "/assessment" })}
              className="px-5 py-2.5 rounded-xl text-sm font-syne font-bold outline-none flex items-center gap-2 bg-[#4D7CFE] text-white hover:bg-[#3b66df] transition-colors"
            >
              <Zap size={16} /> Take Skill Assessment
            </button>
          </motion.div>

          {/* Skills Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SKILLS.map((skill, index) => (
              <motion.div
                key={skill.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={t.skillCard}
                whileHover={{ y: -4 }}
              >
                <div className="flex items-center justify-between">
                  <div className={`p-2 rounded-lg ${isLight ? "bg-[#4D7CFE]/10 flex items-center justify-center text-[#4D7CFE]" : "bg-electric/10 text-electric flex items-center justify-center"}`}>
                    {skill.icon}
                  </div>
                  <span className={`text-xs font-dmSans font-medium px-2 py-1 rounded-full ${isLight ? "bg-slate-100 text-slate-600" : "bg-white/10 text-white/70"}`}>
                    {skill.category}
                  </span>
                </div>
                
                <div>
                  <h3 className={`text-lg font-syne font-bold ${t.heading} mb-1`}>{skill.name}</h3>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-sm ${t.subtext}`}>Proficiency</span>
                    <span className={`text-sm font-bold ${isLight ? "text-[#4D7CFE]" : "text-neon"}`}>{skill.level}%</span>
                  </div>
                  <div className={`h-1.5 rounded-full ${isLight ? "bg-slate-100" : "bg-white/10"} overflow-hidden`}>
                    <motion.div
                      className={`h-full ${isLight ? "bg-[#4D7CFE]" : "bg-neon"}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${skill.level}%` }}
                      transition={{ duration: 1, delay: 0.2 + index * 0.1 }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
