import {
  Award,
  Bell,
  Briefcase,
  CheckCheck,
  CheckCircle2,
  Info,
  Trash2,
  Users,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { NotificationCategory } from "../store/uiStore";
import { useUIStore } from "../store/uiStore";

const CATEGORY_TABS: { id: string; label: string }[] = [
  { id: "all", label: "All" },
  { id: "course", label: "Courses" },
  { id: "job", label: "Jobs" },
  { id: "cert", label: "Certs" },
  { id: "system", label: "System" },
];

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(diff / 3600000);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(diff / 86400000);
  if (days === 1) return "Yesterday";
  return `${days}d ago`;
}

const CATEGORY_ICON: Record<NotificationCategory, React.ReactNode> = {
  course: <CheckCircle2 size={16} />,
  job: <Briefcase size={16} />,
  cert: <Award size={16} />,
  team: <Users size={16} />,
  system: <Zap size={16} />,
};

const CATEGORY_COLOR: Record<NotificationCategory, string> = {
  course: "#00E5A0",
  job: "#4D7CFE",
  cert: "#8B5CF6",
  team: "#F59E0B",
  system: "#FF6B6B",
};

export function NotificationCenter() {
  const {
    notificationPanelOpen,
    setNotificationPanelOpen,
    notifications,
    markAllRead,
    clearNotifications,
    theme,
  } = useUIStore();
  const isLight = theme === "light";
  const [activeFilter, setActiveFilter] = useState("all");

  const filtered = notifications.filter(
    (n) => activeFilter === "all" || n.category === activeFilter,
  );
  const unreadCount = notifications.filter((n) => !n.read).length;

  const panelCls = isLight
    ? "fixed top-0 right-0 bottom-0 z-[81] w-80 md:w-96 bg-white border-l border-gray-100 shadow-2xl flex flex-col"
    : "fixed top-0 right-0 bottom-0 z-[81] w-80 md:w-96 bg-[#0D0D1F] border-l border-white/10 flex flex-col";

  return (
    <AnimatePresence>
      {notificationPanelOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-[80]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setNotificationPanelOpen(false)}
          />
          <motion.aside
            className={panelCls}
            initial={{ x: 420 }}
            animate={{ x: 0 }}
            exit={{ x: 420 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            data-ocid="notifications.panel"
          >
            {/* Header */}
            <div
              className={`flex items-center justify-between px-5 py-4 border-b ${
                isLight ? "border-gray-100" : "border-white/8"
              }`}
            >
              <div className="flex items-center gap-2">
                <Bell size={16} style={{ color: "#4D7CFE" }} />
                <span
                  className={`font-bold text-sm tracking-wider ${
                    isLight ? "text-slate-900" : "text-white"
                  }`}
                  style={{ fontFamily: "Syne, sans-serif" }}
                >
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <span
                    className="px-1.5 py-0.5 rounded-full text-xs font-bold"
                    style={{ background: "#4D7CFE", color: "white" }}
                  >
                    {unreadCount}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setNotificationPanelOpen(false)}
                className={`p-1.5 rounded-lg transition-colors ${
                  isLight
                    ? "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                    : "text-white/50 hover:text-white hover:bg-white/5"
                }`}
                data-ocid="notifications.close_button"
              >
                <X size={16} />
              </button>
            </div>

            {/* Actions */}
            <div
              className={`flex items-center gap-4 px-5 py-2.5 border-b text-xs ${
                isLight ? "border-gray-50" : "border-white/5"
              }`}
            >
              <button
                type="button"
                onClick={markAllRead}
                className={`flex items-center gap-1.5 transition-colors py-1 ${
                  isLight
                    ? "text-slate-400 hover:text-[#4D7CFE]"
                    : "text-white/50 hover:text-[#00E5A0]"
                }`}
                data-ocid="notifications.button"
              >
                <CheckCheck size={13} /> Mark all read
              </button>
              <span className={isLight ? "text-gray-200" : "text-white/20"}>
                ·
              </span>
              <button
                type="button"
                onClick={clearNotifications}
                className={`flex items-center gap-1.5 transition-colors py-1 ${
                  isLight
                    ? "text-slate-400 hover:text-red-500"
                    : "text-white/50 hover:text-[#FF6B6B]"
                }`}
                data-ocid="notifications.delete_button"
              >
                <Trash2 size={13} /> Clear all
              </button>
            </div>

            {/* Category Filter Tabs */}
            <div
              className={`flex gap-1 px-4 py-3 border-b overflow-x-auto ${
                isLight ? "border-gray-50" : "border-white/5"
              }`}
            >
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all flex-shrink-0"
                  style={{
                    background:
                      activeFilter === tab.id
                        ? "linear-gradient(135deg, #4D7CFE, #00E5A0)"
                        : isLight
                          ? "#F1F5F9"
                          : "rgba(255,255,255,0.05)",
                    color:
                      activeFilter === tab.id
                        ? "#080810"
                        : isLight
                          ? "#64748B"
                          : "rgba(255,255,255,0.5)",
                  }}
                  data-ocid="notifications.tab"
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Notification List */}
            <div className="flex-1 overflow-y-auto">
              <AnimatePresence initial={false}>
                {filtered.length === 0 ? (
                  <div
                    className={`flex flex-col items-center justify-center py-16 gap-3 ${
                      isLight ? "text-slate-400" : "text-white/30"
                    }`}
                    data-ocid="notifications.empty_state"
                  >
                    <Info size={32} />
                    <span className="text-sm">No notifications</span>
                  </div>
                ) : (
                  filtered.map((notif, i) => (
                    <motion.div
                      key={notif.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className={`flex gap-3 px-4 py-4 border-b transition-colors cursor-pointer ${
                        isLight
                          ? `border-gray-50 ${
                              notif.read ? "" : "bg-blue-50/50"
                            } hover:bg-slate-50`
                          : `border-white/4 ${
                              notif.read ? "" : "bg-white/3"
                            } hover:bg-white/4`
                      }`}
                      data-ocid={`notifications.item.${i + 1}`}
                    >
                      {/* Icon */}
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{
                          background: `${CATEGORY_COLOR[notif.category]}20`,
                          color: CATEGORY_COLOR[notif.category],
                        }}
                      >
                        {CATEGORY_ICON[notif.category]}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={`text-xs font-semibold leading-tight line-clamp-1 ${
                              isLight ? "text-slate-900" : "text-white"
                            } ${notif.read ? "opacity-70" : ""}`}
                          >
                            {notif.title}
                          </p>
                          {!notif.read && (
                            <div
                              className="w-2 h-2 rounded-full flex-shrink-0 mt-0.5"
                              style={{
                                background: CATEGORY_COLOR[notif.category],
                              }}
                            />
                          )}
                        </div>
                        <p
                          className={`text-xs mt-1 leading-relaxed line-clamp-2 ${
                            isLight ? "text-slate-500" : "text-white/50"
                          }`}
                        >
                          {notif.message}
                        </p>
                        <p
                          className={`text-[10px] mt-1.5 font-mono ${
                            isLight ? "text-slate-400" : "text-white/30"
                          }`}
                        >
                          {timeAgo(notif.timestamp)}
                        </p>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
