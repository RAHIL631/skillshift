import { motion } from "motion/react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useUIStore } from "../store/uiStore";
import {
  Activity,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Search,
  Settings,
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

export function AssessmentPage() {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState(3); // Assessment is index 3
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
            <input type="text" placeholder="Search assessments..." className={t.searchInput} />
          </div>
        </div>

        <div className="p-6 max-w-4xl mx-auto w-full mt-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center ${isLight ? "bg-[#4D7CFE]/10 text-[#4D7CFE]" : "bg-electric/10 text-electric"}`}>
              <Zap size={32} />
            </div>
            <h1 className={`text-4xl font-syne font-bold ${t.heading} mb-3`}>Skill Assessment</h1>
            <p className={`text-lg font-dmSans ${t.subtext} max-w-2xl mx-auto`}>
              Take an AI-powered assessment to evaluate your current skills and generate personalized learning paths and job matches.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className={`${t.card} rounded-3xl p-8 flex flex-col items-center text-center`}
            >
              <div className={`w-12 h-12 rounded-xl mb-4 flex items-center justify-center ${isLight ? "bg-[#00C48C]/10 text-[#00C48C]" : "bg-neon/10 text-neon"}`}>
                <Activity size={24} />
              </div>
              <h3 className={`text-xl font-syne font-bold ${t.heading} mb-2`}>Technical Quiz</h3>
              <p className={`text-sm ${t.subtext} mb-6`}>Test your knowledge on React, Node.js, and Cloud architectures.</p>
              <button
                onClick={() => navigate({ to: "/quiz" })}
                className={`w-full py-3 rounded-xl font-syne font-bold border transition-all ${
                  isLight ? "border-[#00C48C]/30 text-[#00C48C] hover:bg-[#00C48C]/10" : "border-neon/30 text-neon hover:bg-neon/10"
                }`}
              >
                Start Quiz
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className={`${t.card} rounded-3xl p-8 flex flex-col items-center text-center`}
            >
              <div className={`w-12 h-12 rounded-xl mb-4 flex items-center justify-center ${isLight ? "bg-orange-500/10 text-orange-500" : "bg-orange-500/10 text-orange-400"}`}>
                <AlertTriangle size={24} />
              </div>
              <h3 className={`text-xl font-syne font-bold ${t.heading} mb-2`}>AI Risk Analysis</h3>
              <p className={`text-sm ${t.subtext} mb-6`}>Evaluate the automation risk of your current role using AI.</p>
              <button
                onClick={() => navigate({ to: "/risk" })}
                className={`w-full py-3 rounded-xl font-syne font-bold border transition-all ${
                  isLight ? "border-orange-500/30 text-orange-500 hover:bg-orange-500/10" : "border-orange-400/30 text-orange-400 hover:bg-orange-400/10"
                }`}
              >
                Analyze Risk
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
