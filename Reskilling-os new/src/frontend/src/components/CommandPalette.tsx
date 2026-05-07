import { useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  Bell,
  BookOpen,
  Building2,
  CheckCheck,
  Command,
  FileText,
  HelpCircle,
  Home,
  Info,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  Moon,
  Settings,
  Sun,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useUIStore } from "../store/uiStore";

interface CommandItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  shortcut?: string;
  group: string;
  action: () => void;
}

export function CommandPalette() {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    toggleTheme,
    setNotificationPanelOpen,
    markAllRead,
    theme,
  } = useUIStore();
  const isLight = theme === "light";
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const close = useCallback(() => {
    setCommandPaletteOpen(false);
    setQuery("");
    setSelectedIndex(0);
  }, [setCommandPaletteOpen]);

  const nav = useCallback(
    (path: string) => {
      navigate({ to: path as string });
      close();
    },
    [navigate, close],
  );

  const commands: CommandItem[] = [
    {
      id: "home",
      label: "Home",
      icon: <Home size={16} />,
      group: "Navigate",
      action: () => nav("/"),
    },
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard size={16} />,
      group: "Navigate",
      action: () => nav("/dashboard"),
    },
    {
      id: "quiz",
      label: "Skills Quiz",
      icon: <HelpCircle size={16} />,
      group: "Navigate",
      action: () => nav("/quiz"),
    },
    {
      id: "risk",
      label: "Risk Score",
      icon: <AlertTriangle size={16} />,
      group: "Navigate",
      action: () => nav("/risk"),
    },
    {
      id: "path",
      label: "Learning Path",
      icon: <BookOpen size={16} />,
      group: "Navigate",
      action: () => nav("/path"),
    },
    {
      id: "solutions",
      label: "Solutions",
      icon: <Building2 size={16} />,
      group: "Navigate",
      action: () => nav("/solutions"),
    },
    {
      id: "enterprise",
      label: "Enterprise",
      icon: <Building2 size={16} />,
      group: "Navigate",
      action: () => nav("/enterprise"),
    },
    {
      id: "resources",
      label: "Resources & Blog",
      icon: <FileText size={16} />,
      group: "Navigate",
      action: () => nav("/resources"),
    },
    {
      id: "about",
      label: "About Us",
      icon: <Info size={16} />,
      group: "Navigate",
      action: () => nav("/about"),
    },
    {
      id: "contact",
      label: "Contact",
      icon: <Mail size={16} />,
      group: "Navigate",
      action: () => nav("/contact"),
    },
    {
      id: "profile",
      label: "Profile",
      icon: <User size={16} />,
      group: "Navigate",
      action: () => nav("/profile"),
    },
    {
      id: "settings",
      label: "Settings",
      icon: <Settings size={16} />,
      group: "Navigate",
      action: () => nav("/settings"),
    },
    {
      id: "auth",
      label: "Login / Sign Up",
      icon: <LogIn size={16} />,
      group: "Navigate",
      action: () => nav("/auth"),
    },
    {
      id: "theme",
      label: isLight ? "Switch to Dark Mode" : "Switch to Light Mode",
      icon: isLight ? <Moon size={16} /> : <Sun size={16} />,
      shortcut: "⇧T",
      group: "Actions",
      action: () => {
        toggleTheme();
        close();
      },
    },
    {
      id: "notifications",
      label: "Open Notifications",
      icon: <Bell size={16} />,
      group: "Actions",
      action: () => {
        setNotificationPanelOpen(true);
        close();
      },
    },
    {
      id: "mark-read",
      label: "Mark All Notifications Read",
      icon: <CheckCheck size={16} />,
      group: "Actions",
      action: () => {
        markAllRead();
        close();
      },
    },
    {
      id: "logout",
      label: "Logout",
      icon: <LogOut size={16} />,
      group: "Actions",
      action: () => {
        localStorage.removeItem("isLoggedIn");
        nav("/auth");
      },
    },
  ];

  const filtered = query
    ? commands.filter((c) =>
        c.label.toLowerCase().includes(query.toLowerCase()),
      )
    : commands;

  const groups = [...new Set(filtered.map((c) => c.group))];

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional reset on query change
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (commandPaletteOpen) setTimeout(() => inputRef.current?.focus(), 50);
  }, [commandPaletteOpen]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
      if (!commandPaletteOpen) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      }
      if (e.key === "Enter") {
        e.preventDefault();
        filtered[selectedIndex]?.action();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    commandPaletteOpen,
    filtered,
    selectedIndex,
    close,
    setCommandPaletteOpen,
  ]);

  const overlayBg = isLight
    ? "fixed inset-0 z-[100] bg-black/30 backdrop-blur-sm flex items-start justify-center pt-24 px-4"
    : "fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-24 px-4";

  const paletteBg = isLight
    ? "w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden"
    : "w-full max-w-lg bg-[#0D0D1F] rounded-2xl shadow-2xl border border-white/10 overflow-hidden";

  const inputCls = isLight
    ? "flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
    : "flex-1 bg-transparent text-sm text-white placeholder:text-white/30 outline-none";

  const groupLabel = isLight
    ? "text-[10px] font-mono tracking-widest text-slate-400 px-4 py-2"
    : "text-[10px] font-mono tracking-widest text-white/30 px-4 py-2";

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <motion.div
          className={overlayBg}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            className={paletteBg}
            initial={{ y: -20, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: -20, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            data-ocid="command.modal"
          >
            {/* Search Input */}
            <div
              className={`flex items-center gap-3 px-4 py-3.5 border-b ${
                isLight ? "border-gray-100" : "border-white/8"
              }`}
            >
              <Command
                size={16}
                className={isLight ? "text-slate-400" : "text-white/40"}
              />
              <input
                ref={inputRef}
                className={inputCls}
                placeholder="Type a command or search..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                data-ocid="command.search_input"
              />
              <kbd
                className={`text-xs px-1.5 py-0.5 rounded ${
                  isLight
                    ? "bg-slate-100 text-slate-500"
                    : "bg-white/8 text-white/40"
                }`}
              >
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-80 overflow-y-auto pb-2">
              {groups.map((group) => (
                <div key={group}>
                  <div className={groupLabel}>{group.toUpperCase()}</div>
                  {filtered
                    .filter((c) => c.group === group)
                    .map((cmd) => {
                      const globalIdx = filtered.indexOf(cmd);
                      return (
                        <button
                          key={cmd.id}
                          type="button"
                          onClick={cmd.action}
                          onMouseEnter={() => setSelectedIndex(globalIdx)}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors ${
                            globalIdx === selectedIndex
                              ? isLight
                                ? "bg-[#4D7CFE]/10 text-[#4D7CFE]"
                                : "bg-white/8 text-[#00E5A0]"
                              : isLight
                                ? "text-slate-700 hover:bg-slate-50"
                                : "text-white/70 hover:bg-white/5"
                          }`}
                          data-ocid="command.button"
                        >
                          <span className="opacity-60">{cmd.icon}</span>
                          <span className="flex-1">{cmd.label}</span>
                          {cmd.shortcut && (
                            <kbd
                              className={`text-xs px-1.5 py-0.5 rounded ${
                                isLight
                                  ? "bg-slate-100 text-slate-400"
                                  : "bg-white/8 text-white/30"
                              }`}
                            >
                              {cmd.shortcut}
                            </kbd>
                          )}
                        </button>
                      );
                    })}
                </div>
              ))}
              {filtered.length === 0 && (
                <div
                  className={`text-center py-8 text-sm ${isLight ? "text-slate-400" : "text-white/30"}`}
                >
                  No commands found
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
