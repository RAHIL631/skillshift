import {
  AlertTriangle,
  Bell,
  CreditCard,
  Download,
  Eye,
  Link2,
  Lock,
  Plug,
  Settings,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useUIStore } from "../store/uiStore";

const TABS = [
  { id: "account", label: "Account", icon: <User size={16} /> },
  { id: "notifications", label: "Notifications", icon: <Bell size={16} /> },
  { id: "integrations", label: "Integrations", icon: <Plug size={16} /> },
  { id: "privacy", label: "Privacy", icon: <Shield size={16} /> },
  { id: "billing", label: "Billing", icon: <CreditCard size={16} /> },
];

const TIMEZONES = [
  "(UTC-8) Pacific Time",
  "(UTC-7) Mountain Time",
  "(UTC-6) Central Time",
  "(UTC-5) Eastern Time",
  "(UTC+0) GMT / UTC",
  "(UTC+1) Central European",
  "(UTC+3) Moscow Standard",
  "(UTC+5:30) India Standard",
  "(UTC+8) China Standard",
  "(UTC+9) Japan Standard",
];

const LANGUAGES = ["English", "Spanish", "French", "German", "Japanese"];

const INTEGRATIONS = [
  {
    name: "Workday",
    desc: "HR & Talent Management",
    connected: true,
    color: "#F59E0B",
    logo: "W",
  },
  {
    name: "SAP SuccessFactors",
    desc: "Human Experience Management",
    connected: true,
    color: "#4D7CFE",
    logo: "S",
  },
  {
    name: "Salesforce",
    desc: "CRM & Sales Intelligence",
    connected: false,
    color: "#00A1E0",
    logo: "SF",
  },
  {
    name: "Microsoft Teams",
    desc: "Collaboration & Communication",
    connected: true,
    color: "#5558AF",
    logo: "MT",
  },
  {
    name: "Slack",
    desc: "Team Messaging Platform",
    connected: false,
    color: "#E01E5A",
    logo: "SL",
  },
  {
    name: "Zoom",
    desc: "Video Conferencing",
    connected: false,
    color: "#2D8CFF",
    logo: "Z",
  },
];

export function SettingsPage() {
  const { theme } = useUIStore();
  const isLight = theme === "light";
  const bg = isLight ? "bg-[#F8FAFC]" : "bg-[#080810]";
  const heading = isLight ? "text-slate-900" : "text-white";
  const sub = isLight ? "text-slate-500" : "text-white/50";
  const card = isLight
    ? "bg-white border border-gray-100 shadow-sm rounded-2xl"
    : "backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl";
  const inputCls = isLight
    ? "w-full px-4 py-3 rounded-xl bg-slate-50 border border-gray-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#4D7CFE]/30 focus:border-[#4D7CFE] transition-all"
    : "w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#00E5A0]/30 focus:border-[#00E5A0]/50 transition-all";
  const labelCls = `block text-sm font-medium mb-2 ${isLight ? "text-slate-700" : "text-white/70"}`;

  const [activeTab, setActiveTab] = useState("account");
  const [displayName, setDisplayName] = useState("Alex Rivera");
  const [jobTitle, setJobTitle] = useState("Senior Product Manager");
  const [timezone, setTimezone] = useState(TIMEZONES[3]);
  const [language, setLanguage] = useState("English");
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const [notifs, setNotifs] = useState({
    emailDigest: true,
    pushNotifications: true,
    courseReminders: true,
    jobAlerts: true,
    teamUpdates: false,
    weeklyReport: true,
  });

  const [integrations, setIntegrations] = useState(INTEGRATIONS);

  const [privacy, setPrivacy] = useState({
    shareUsageData: true,
    shareProgressWithTeam: true,
    marketingEmails: false,
  });

  function toggleIntegration(name: string) {
    setIntegrations((prev) =>
      prev.map((i) =>
        i.name === name ? { ...i, connected: !i.connected } : i,
      ),
    );
    const target = integrations.find((i) => i.name === name);
    if (target) {
      toast.success(
        target.connected ? `${name} disconnected` : `${name} connected`,
      );
    }
  }

  function saveAccount() {
    toast.success("Account settings saved");
  }

  return (
    <div className={`${bg} min-h-screen pt-20`}>
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Settings size={24} style={{ color: "#4D7CFE" }} />
            <h1
              className={`text-3xl font-bold ${heading}`}
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Settings
            </h1>
          </div>
          <p className={`${sub} text-sm`}>
            Manage your account preferences, integrations, and privacy.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Nav */}
          <aside className={`${card} p-3 h-fit lg:w-56 flex-shrink-0`}>
            <nav className="flex flex-row lg:flex-col gap-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all w-full text-left ${
                    activeTab === tab.id
                      ? isLight
                        ? "bg-[#4D7CFE]/10 text-[#4D7CFE]"
                        : "bg-[#00E5A0]/10 text-[#00E5A0]"
                      : isLight
                        ? "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                        : "text-white/40 hover:text-white hover:bg-white/5"
                  }`}
                  data-ocid="settings.tab"
                >
                  {tab.icon}
                  <span className="hidden lg:inline">{tab.label}</span>
                  <span className="lg:hidden text-xs">{tab.label}</span>
                </button>
              ))}
            </nav>
          </aside>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              {activeTab === "account" && (
                <motion.div
                  key="account"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25 }}
                  className={`${card} p-6 flex flex-col gap-6`}
                >
                  <h2
                    className={`text-xl font-bold ${heading}`}
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    Account Settings
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="s-display-name" className={labelCls}>
                        Display Name
                      </label>
                      <input
                        id="s-display-name"
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className={inputCls}
                        data-ocid="settings.input"
                      />
                    </div>
                    <div>
                      <label htmlFor="s-job-title" className={labelCls}>
                        Job Title
                      </label>
                      <input
                        id="s-job-title"
                        type="text"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        className={inputCls}
                        data-ocid="settings.input"
                      />
                    </div>
                    <div>
                      <label htmlFor="s-timezone" className={labelCls}>
                        Timezone
                      </label>
                      <select
                        id="s-timezone"
                        value={timezone}
                        onChange={(e) => setTimezone(e.target.value)}
                        className={inputCls}
                        data-ocid="settings.select"
                      >
                        {TIMEZONES.map((tz) => (
                          <option key={tz} value={tz}>
                            {tz}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="s-language" className={labelCls}>
                        Language
                      </label>
                      <select
                        id="s-language"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className={inputCls}
                        data-ocid="settings.select"
                      >
                        {LANGUAGES.map((l) => (
                          <option key={l} value={l}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={saveAccount}
                      className="px-6 py-2.5 rounded-xl font-semibold text-sm transition-all"
                      style={{
                        background: "linear-gradient(135deg, #00E5A0, #4D7CFE)",
                        color: "#080810",
                      }}
                      data-ocid="settings.save_button"
                    >
                      Save Changes
                    </button>
                  </div>
                </motion.div>
              )}

              {activeTab === "notifications" && (
                <motion.div
                  key="notifications"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25 }}
                  className={`${card} p-6 flex flex-col gap-6`}
                >
                  <h2
                    className={`text-xl font-bold ${heading}`}
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    Notification Preferences
                  </h2>
                  <div className="flex flex-col gap-4">
                    {(
                      [
                        {
                          key: "emailDigest",
                          label: "Email Digest",
                          desc: "Daily summary of your learning activity",
                        },
                        {
                          key: "pushNotifications",
                          label: "Push Notifications",
                          desc: "Real-time alerts in your browser",
                        },
                        {
                          key: "courseReminders",
                          label: "Course Reminders",
                          desc: "Reminders for courses you're enrolled in",
                        },
                        {
                          key: "jobAlerts",
                          label: "Job Alerts",
                          desc: "New job matches based on your skill profile",
                        },
                        {
                          key: "teamUpdates",
                          label: "Team Updates",
                          desc: "Activity from colleagues in your organization",
                        },
                        {
                          key: "weeklyReport",
                          label: "Weekly Report",
                          desc: "Weekly progress and skills summary",
                        },
                      ] as const
                    ).map((item) => (
                      <div
                        key={item.key}
                        className={`flex items-center justify-between gap-4 p-4 rounded-xl ${
                          isLight ? "bg-slate-50" : "bg-white/3"
                        }`}
                      >
                        <div>
                          <div className={`font-medium text-sm ${heading}`}>
                            {item.label}
                          </div>
                          <div className={`text-xs mt-0.5 ${sub}`}>
                            {item.desc}
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={notifs[item.key]}
                          onClick={() =>
                            setNotifs((prev) => ({
                              ...prev,
                              [item.key]: !prev[item.key],
                            }))
                          }
                          className={`relative w-11 h-6 rounded-full transition-all flex-shrink-0 ${
                            notifs[item.key]
                              ? "bg-[#00E5A0]"
                              : isLight
                                ? "bg-gray-200"
                                : "bg-white/20"
                          }`}
                          data-ocid="settings.switch"
                        >
                          <span
                            className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                              notifs[item.key]
                                ? "translate-x-5"
                                : "translate-x-0.5"
                            }`}
                          />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === "integrations" && (
                <motion.div
                  key="integrations"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25 }}
                  className={`${card} p-6 flex flex-col gap-4`}
                >
                  <h2
                    className={`text-xl font-bold ${heading}`}
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    Integrations
                  </h2>
                  <p className={`text-sm ${sub}`}>
                    Connect your enterprise tools to sync learning data.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {integrations.map((intg) => (
                      <div
                        key={intg.name}
                        className={`p-4 rounded-xl border flex items-center gap-3 ${
                          isLight
                            ? "border-gray-100 bg-slate-50"
                            : "border-white/8 bg-white/3"
                        }`}
                      >
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0"
                          style={{
                            background: `${intg.color}25`,
                            color: intg.color,
                          }}
                        >
                          {intg.logo}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div
                            className={`font-semibold text-sm truncate ${heading}`}
                          >
                            {intg.name}
                          </div>
                          <div className={`text-xs ${sub} truncate`}>
                            {intg.desc}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1.5">
                          <span
                            className="text-xs px-2 py-0.5 rounded-full"
                            style={{
                              background: intg.connected
                                ? "rgba(0,229,160,0.15)"
                                : "rgba(255,255,255,0.06)",
                              color: intg.connected
                                ? "#00E5A0"
                                : isLight
                                  ? "#94A3B8"
                                  : "rgba(255,255,255,0.4)",
                            }}
                          >
                            {intg.connected ? "Connected" : "Not connected"}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleIntegration(intg.name)}
                            className="text-xs px-2.5 py-1 rounded-lg font-medium transition-all"
                            style={{
                              background: intg.connected
                                ? "rgba(255,107,107,0.15)"
                                : "linear-gradient(135deg, #00E5A0, #4D7CFE)",
                              color: intg.connected ? "#FF6B6B" : "#080810",
                            }}
                            data-ocid="settings.button"
                          >
                            {intg.connected ? (
                              <>
                                <Link2 size={10} className="inline mr-1" />
                                Disconnect
                              </>
                            ) : (
                              <>
                                <Plug size={10} className="inline mr-1" />
                                Connect
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === "privacy" && (
                <motion.div
                  key="privacy"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col gap-4"
                >
                  <div className={`${card} p-6 flex flex-col gap-4`}>
                    <h2
                      className={`text-xl font-bold ${heading}`}
                      style={{ fontFamily: "Syne, sans-serif" }}
                    >
                      Privacy Settings
                    </h2>
                    {(
                      [
                        {
                          key: "shareUsageData",
                          label: "Share Usage Data",
                          desc: "Help us improve Reskilling OS with anonymous usage analytics",
                        },
                        {
                          key: "shareProgressWithTeam",
                          label: "Share Progress with Team",
                          desc: "Allow your manager to view your learning progress",
                        },
                        {
                          key: "marketingEmails",
                          label: "Marketing Emails",
                          desc: "Receive product updates and promotional offers",
                        },
                      ] as const
                    ).map((item) => (
                      <div
                        key={item.key}
                        className={`flex items-center justify-between gap-4 p-4 rounded-xl ${
                          isLight ? "bg-slate-50" : "bg-white/3"
                        }`}
                      >
                        <div>
                          <div className={`font-medium text-sm ${heading}`}>
                            {item.label}
                          </div>
                          <div className={`text-xs mt-0.5 ${sub}`}>
                            {item.desc}
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={privacy[item.key]}
                          onClick={() =>
                            setPrivacy((prev) => ({
                              ...prev,
                              [item.key]: !prev[item.key],
                            }))
                          }
                          className={`relative w-11 h-6 rounded-full transition-all flex-shrink-0 ${
                            privacy[item.key]
                              ? "bg-[#4D7CFE]"
                              : isLight
                                ? "bg-gray-200"
                                : "bg-white/20"
                          }`}
                          data-ocid="settings.switch"
                        >
                          <span
                            className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                              privacy[item.key]
                                ? "translate-x-5"
                                : "translate-x-0.5"
                            }`}
                          />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        toast.info(
                          "Your data export will be emailed to you shortly.",
                        )
                      }
                      className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium self-start transition-all ${
                        isLight
                          ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          : "bg-white/8 text-white/70 hover:bg-white/12"
                      }`}
                      data-ocid="settings.button"
                    >
                      <Download size={14} /> Download My Data
                    </button>
                  </div>

                  {/* Danger Zone */}
                  <div
                    className={`${card} p-6 flex flex-col gap-4`}
                    style={{ borderColor: "rgba(255,107,107,0.3)" }}
                  >
                    <div className="flex items-center gap-2">
                      <AlertTriangle size={18} color="#FF6B6B" />
                      <h3
                        className="font-bold text-[#FF6B6B]"
                        style={{ fontFamily: "Syne, sans-serif" }}
                      >
                        Danger Zone
                      </h3>
                    </div>
                    <p className={`text-sm ${sub}`}>
                      Permanently delete your account and all associated data.
                      This action cannot be undone.
                    </p>
                    {!deleteConfirm ? (
                      <button
                        type="button"
                        onClick={() => setDeleteConfirm(true)}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium self-start"
                        style={{
                          background: "rgba(255,107,107,0.15)",
                          color: "#FF6B6B",
                        }}
                        data-ocid="settings.delete_button"
                      >
                        <Trash2 size={14} /> Delete Account
                      </button>
                    ) : (
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteConfirm(false);
                            toast.error("Account deletion cancelled.");
                          }}
                          className={`px-5 py-2.5 rounded-xl text-sm font-medium ${
                            isLight
                              ? "bg-slate-100 text-slate-700"
                              : "bg-white/8 text-white/70"
                          }`}
                          data-ocid="settings.cancel_button"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            toast.error(
                              "Account deletion is disabled in this demo.",
                            )
                          }
                          className="px-5 py-2.5 rounded-xl text-sm font-bold"
                          style={{ background: "#FF6B6B", color: "white" }}
                          data-ocid="settings.confirm_button"
                        >
                          Yes, Delete Everything
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === "billing" && (
                <motion.div
                  key="billing"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col gap-4"
                >
                  {/* Current Plan */}
                  <div
                    className={`${card} p-6`}
                    style={{
                      background: isLight
                        ? "linear-gradient(135deg, #EEF2FF, #F0FDF4)"
                        : "linear-gradient(135deg, rgba(77,124,254,0.12), rgba(0,229,160,0.08))",
                    }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span
                            className="px-3 py-1 rounded-full text-xs font-bold"
                            style={{
                              background:
                                "linear-gradient(135deg, #F59E0B, #FF6B6B)",
                              color: "white",
                            }}
                          >
                            👑 Ultra Pro
                          </span>
                        </div>
                        <h2
                          className={`text-2xl font-bold ${heading}`}
                          style={{ fontFamily: "Syne, sans-serif" }}
                        >
                          $299
                          <span className={`text-base font-normal ${sub}`}>
                            /month
                          </span>
                        </h2>
                        <p className={`text-sm mt-1 ${sub}`}>
                          Next billing: April 1, 2026
                        </p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            toast.info("Contact sales to discuss plan changes.")
                          }
                          className={`px-4 py-2 rounded-lg text-sm font-medium ${
                            isLight
                              ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                              : "bg-white/8 text-white/70 hover:bg-white/12"
                          }`}
                          data-ocid="settings.button"
                        >
                          Change Plan
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div className={`${card} p-6 flex flex-col gap-4`}>
                    <h3
                      className={`font-bold ${heading}`}
                      style={{ fontFamily: "Syne, sans-serif" }}
                    >
                      Payment Method
                    </h3>
                    <div
                      className={`flex items-center gap-4 p-4 rounded-xl ${
                        isLight ? "bg-slate-50" : "bg-white/3"
                      }`}
                    >
                      <div
                        className="w-12 h-8 rounded-lg flex items-center justify-center font-bold text-xs"
                        style={{
                          background:
                            "linear-gradient(135deg, #1A1F71, #003087)",
                          color: "white",
                        }}
                      >
                        VISA
                      </div>
                      <div>
                        <div className={`font-medium text-sm ${heading}`}>
                          Visa ending in 4242
                        </div>
                        <div className={`text-xs ${sub}`}>Expires 09/2027</div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          toast.info("Payment method update coming soon.")
                        }
                        className={`ml-auto text-xs px-3 py-1.5 rounded-lg ${
                          isLight
                            ? "bg-slate-100 text-slate-600"
                            : "bg-white/8 text-white/50"
                        }`}
                        data-ocid="settings.button"
                      >
                        Update
                      </button>
                    </div>
                  </div>

                  {/* Usage */}
                  <div className={`${card} p-6 flex flex-col gap-3`}>
                    <h3
                      className={`font-bold ${heading}`}
                      style={{ fontFamily: "Syne, sans-serif" }}
                    >
                      Plan Usage
                    </h3>
                    {[
                      { label: "Active Users", used: 42, limit: 100 },
                      { label: "Courses Completed", used: 87, limit: 200 },
                      {
                        label: "API Calls (this month)",
                        used: 3420,
                        limit: 10000,
                      },
                    ].map((item) => (
                      <div key={item.label}>
                        <div
                          className={`flex justify-between text-xs mb-1.5 ${sub}`}
                        >
                          <span>{item.label}</span>
                          <span>
                            {item.used.toLocaleString()} /{" "}
                            {item.limit.toLocaleString()}
                          </span>
                        </div>
                        <div
                          className={`h-2 rounded-full ${isLight ? "bg-gray-100" : "bg-white/10"}`}
                        >
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${(item.used / item.limit) * 100}%`,
                              background:
                                "linear-gradient(90deg, #00E5A0, #4D7CFE)",
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
