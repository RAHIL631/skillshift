import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@tanstack/react-router";
import {
  Bell,
  Camera,
  Check,
  ChevronDown,
  Crown,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Shield,
  Trash2,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useUIStore } from "../store/uiStore";

function getPasswordStrength(pw: string): {
  score: number;
  label: string;
  color: string;
} {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { score, label: "Weak", color: "#FF6B6B" };
  if (score === 2) return { score, label: "Fair", color: "#f59e0b" };
  if (score === 3) return { score, label: "Good", color: "#3B82F6" };
  return { score, label: "Strong", color: "#00E5A0" };
}

function PasswordStrengthMeter({ password }: { password: string }) {
  const strength = getPasswordStrength(password);
  const width =
    password.length === 0 ? 0 : Math.min(100, (strength.score / 4) * 100);
  return (
    <div className="space-y-1">
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: strength.color }}
          animate={{ width: `${width}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      {password.length > 0 && (
        <p className="text-xs" style={{ color: strength.color }}>
          {strength.label} password
        </p>
      )}
    </div>
  );
}

const INITIAL_SKILLS = [
  "React",
  "TypeScript",
  "Python",
  "Machine Learning",
  "Data Analysis",
  "SQL",
];

export function ProfilePage() {
  const [name, setName] = useState("Priya Sharma");
  const [jobTitle, setJobTitle] = useState("Senior Data Analyst");
  const [company, setCompany] = useState("Microsoft");
  const [bio, setBio] = useState(
    "Passionate about leveraging AI and data to drive business decisions. 5+ years in analytics, currently transitioning into ML engineering.",
  );
  const [skills, setSkills] = useState<string[]>(INITIAL_SKILLS);
  const [skillInput, setSkillInput] = useState("");
  const [securityOpen, setSecurityOpen] = useState(false);
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { theme } = useUIStore();
  const isLight = theme === "light";

  // Notifications
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [inAppNotifs, setInAppNotifs] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [marketing, setMarketing] = useState(false);

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setSkillInput("");
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const handleSavePersonal = () => toast.success("Personal info saved!");
  const handleSaveSkills = () => toast.success("Skills updated!");
  const handleSavePassword = () => {
    if (!oldPass || !newPass || !confirmPass) {
      toast.error("Please fill all password fields");
      return;
    }
    if (newPass !== confirmPass) {
      toast.error("Passwords do not match");
      return;
    }
    toast.success("Password changed successfully!");
    setOldPass("");
    setNewPass("");
    setConfirmPass("");
    setSecurityOpen(false);
  };
  const handleSaveNotifications = () =>
    toast.success("Notification preferences saved!");
  const handleDeleteAccount = () => {
    setDeleteDialogOpen(false);
    toast.error(
      "Account deletion requested. You will receive a confirmation email.",
    );
  };

  const cardCls = isLight
    ? "p-6 rounded-2xl border border-gray-200 mb-6 bg-white shadow-sm"
    : "p-6 rounded-2xl border border-white/10 mb-6";
  const cardStyle = isLight
    ? {}
    : { background: "rgba(17,24,39,0.8)", backdropFilter: "blur(20px)" };
  const inputCls = isLight
    ? "w-full px-4 py-3 rounded-xl text-sm text-slate-800 placeholder-slate-400 outline-none transition-all"
    : "w-full px-4 py-3 rounded-xl text-sm text-white placeholder-white/30 outline-none transition-all";
  const inputStyle = isLight
    ? { background: "#F8FAFC", border: "1.5px solid #E2E8F0" }
    : {
        background: "rgba(99,102,241,0.08)",
        border: "1.5px solid rgba(99,102,241,0.2)",
      };
  const pageBg = isLight ? "#F8FAFC" : "#0A0F1E";
  const breadcrumbCls = isLight ? "text-slate-400" : "text-white/40";

  const headingCls = isLight ? "text-slate-900" : "text-white";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen pt-24 pb-16 px-4 sm:px-6"
      style={{ background: pageBg }}
      data-ocid="profile.page"
    >
      <div className="max-w-3xl mx-auto">
        {/* Breadcrumb */}
        <div
          className={`flex items-center gap-2 text-sm ${breadcrumbCls} mb-8`}
        >
          <Link
            to="/dashboard"
            className={`hover:${isLight ? "text-slate-700" : "text-white/70"} transition-colors`}
          >
            Dashboard
          </Link>
          <span>/</span>
          <span className={isLight ? "text-slate-700" : "text-white/70"}>
            Profile Settings
          </span>
        </div>

        {/* ===================== PROFILE HEADER ===================== */}
        <div className={cardCls} style={cardStyle}>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div
                className="w-24 h-24 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-2xl font-bold overflow-hidden"
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  "PS"
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setAvatarUrl(URL.createObjectURL(file));
                }}
              />
              <motion.button
                type="button"
                whileHover={{ scale: 1.1 }}
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center text-white"
                style={{
                  background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                }}
                data-ocid="profile.upload_button"
              >
                <Camera size={14} />
              </motion.button>
            </div>

            {/* Info */}
            <div className="flex-1 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-3 flex-wrap mb-2">
                <h1
                  className={`text-2xl font-extrabold ${headingCls}`}
                  style={{ fontFamily: "Syne, sans-serif" }}
                >
                  {name}
                </h1>
                {/* Ultra Pro Badge */}
                <motion.div
                  animate={{
                    boxShadow: [
                      "0 0 8px rgba(139,92,246,0.4)",
                      "0 0 20px rgba(99,102,241,0.7)",
                      "0 0 8px rgba(139,92,246,0.4)",
                    ],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "easeInOut",
                  }}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white"
                  style={{
                    background:
                      "linear-gradient(135deg, #7c3aed, #6366F1, #f59e0b)",
                  }}
                  data-ocid="profile.card"
                >
                  <Crown size={12} /> Ultra Pro
                </motion.div>
              </div>
              <p className="text-white/50 text-sm mb-1">
                {jobTitle} · {company}
              </p>
              <p className="text-indigo-400/70 text-xs">
                Member since January 2024
              </p>
            </div>
          </div>
        </div>

        {/* ===================== PERSONAL INFO ===================== */}
        <div className={cardCls} style={cardStyle}>
          <div className="flex items-center gap-2 mb-6">
            <User size={18} className="text-indigo-400" />
            <h2
              className="text-lg font-bold text-white"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Personal Information
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label
                htmlFor="p-name"
                className="block text-xs text-white/40 mb-1.5 uppercase tracking-wide"
              >
                Full Name
              </label>
              <input
                id="p-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputCls}
                style={inputStyle}
                data-ocid="profile.input"
              />
            </div>
            <div>
              <label
                htmlFor="p-email"
                className="block text-xs text-white/40 mb-1.5 uppercase tracking-wide"
              >
                Email (read-only)
              </label>
              <input
                id="p-email"
                value="priya.sharma@microsoft.com"
                readOnly
                className={`${inputCls} opacity-50 cursor-not-allowed`}
                style={inputStyle}
                data-ocid="profile.input"
              />
            </div>
            <div>
              <label
                htmlFor="p-jobtitle"
                className="block text-xs text-white/40 mb-1.5 uppercase tracking-wide"
              >
                Job Title
              </label>
              <input
                id="p-jobtitle"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className={inputCls}
                style={inputStyle}
                data-ocid="profile.input"
              />
            </div>
            <div>
              <label
                htmlFor="p-company"
                className="block text-xs text-white/40 mb-1.5 uppercase tracking-wide"
              >
                Company
              </label>
              <input
                id="p-company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className={inputCls}
                style={inputStyle}
                data-ocid="profile.input"
              />
            </div>
          </div>
          <div className="mb-6">
            <label
              htmlFor="p-bio"
              className="block text-xs text-white/40 mb-1.5 uppercase tracking-wide"
            >
              Bio
            </label>
            <Textarea
              id="p-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full rounded-xl text-sm text-white placeholder-white/30 outline-none resize-none"
              style={{
                ...inputStyle,
                background: "rgba(99,102,241,0.08)",
                color: "white",
              }}
              data-ocid="profile.textarea"
            />
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            onClick={handleSavePersonal}
            className="px-6 py-2.5 rounded-xl font-semibold text-sm text-white"
            style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}
            data-ocid="profile.save_button"
          >
            <Check size={14} className="inline mr-1.5" />
            Save Changes
          </motion.button>
        </div>

        {/* ===================== SKILLS ===================== */}
        <div className={cardCls} style={cardStyle}>
          <div className="flex items-center gap-2 mb-6">
            <Shield size={18} className="text-violet-400" />
            <h2
              className="text-lg font-bold text-white"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Skills
            </h2>
          </div>
          <div className="flex flex-wrap gap-2 mb-4">
            <AnimatePresence>
              {skills.map((skill) => (
                <motion.div
                  key={skill}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white"
                  style={{
                    background: "rgba(99,102,241,0.15)",
                    border: "1px solid rgba(99,102,241,0.3)",
                  }}
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="text-white/40 hover:text-white/80"
                    data-ocid="profile.button"
                  >
                    <X size={12} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="flex gap-2 mb-4">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill();
                }
              }}
              placeholder="Add a skill..."
              className={`${inputCls} flex-1`}
              style={inputStyle}
              data-ocid="profile.input"
            />
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              onClick={addSkill}
              className="px-4 py-2.5 rounded-xl text-white"
              style={{
                background: "rgba(99,102,241,0.2)",
                border: "1px solid rgba(99,102,241,0.3)",
              }}
              data-ocid="profile.button"
            >
              <Plus size={16} />
            </motion.button>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            onClick={handleSaveSkills}
            className="px-6 py-2.5 rounded-xl font-semibold text-sm text-white"
            style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}
            data-ocid="profile.save_button"
          >
            <Check size={14} className="inline mr-1.5" />
            Save Skills
          </motion.button>
        </div>

        {/* ===================== SECURITY ===================== */}
        <div className={cardCls} style={cardStyle}>
          <button
            type="button"
            onClick={() => setSecurityOpen(!securityOpen)}
            className="w-full flex items-center justify-between"
            data-ocid="profile.toggle"
          >
            <div className="flex items-center gap-2">
              <Lock size={18} className="text-indigo-400" />
              <h2
                className="text-lg font-bold text-white"
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                Security
              </h2>
            </div>
            <ChevronDown
              size={18}
              className={`text-white/40 transition-transform duration-300 ${securityOpen ? "rotate-180" : ""}`}
            />
          </button>

          <AnimatePresence>
            {securityOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="pt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="p-oldpass"
                      className="block text-xs text-white/40 mb-1.5 uppercase tracking-wide"
                    >
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        id="p-oldpass"
                        type={showOld ? "text" : "password"}
                        value={oldPass}
                        onChange={(e) => setOldPass(e.target.value)}
                        placeholder="Enter current password"
                        className={`${inputCls} pr-12`}
                        style={inputStyle}
                        data-ocid="profile.input"
                      />
                      <button
                        type="button"
                        onClick={() => setShowOld(!showOld)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                      >
                        {showOld ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="p-newpass"
                      className="block text-xs text-white/40 uppercase tracking-wide"
                    >
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        id="p-newpass"
                        type={showNew ? "text" : "password"}
                        value={newPass}
                        onChange={(e) => setNewPass(e.target.value)}
                        placeholder="Enter new password"
                        className={`${inputCls} pr-12`}
                        style={inputStyle}
                        data-ocid="profile.input"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNew(!showNew)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                      >
                        {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    <PasswordStrengthMeter password={newPass} />
                  </div>
                  <div>
                    <label
                      htmlFor="p-confirmpass"
                      className="block text-xs text-white/40 mb-1.5 uppercase tracking-wide"
                    >
                      Confirm New Password
                    </label>
                    <input
                      id="p-confirmpass"
                      type="password"
                      value={confirmPass}
                      onChange={(e) => setConfirmPass(e.target.value)}
                      placeholder="Confirm new password"
                      className={inputCls}
                      style={inputStyle}
                      data-ocid="profile.input"
                    />
                  </div>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    onClick={handleSavePassword}
                    className="px-6 py-2.5 rounded-xl font-semibold text-sm text-white"
                    style={{
                      background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                    }}
                    data-ocid="profile.save_button"
                  >
                    Update Password
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ===================== NOTIFICATIONS ===================== */}
        <div className={cardCls} style={cardStyle}>
          <div className="flex items-center gap-2 mb-6">
            <Bell size={18} className="text-indigo-400" />
            <h2
              className="text-lg font-bold text-white"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Notifications
            </h2>
          </div>
          <div className="space-y-4 mb-6">
            {[
              {
                id: "emailAlerts",
                label: "Email alerts",
                desc: "Receive updates via email",
                val: emailAlerts,
                set: setEmailAlerts,
              },
              {
                id: "inAppNotifs",
                label: "In-app notifications",
                desc: "Real-time notifications in the app",
                val: inAppNotifs,
                set: setInAppNotifs,
              },
              {
                id: "weeklyDigest",
                label: "Weekly digest",
                desc: "A weekly summary of your progress",
                val: weeklyDigest,
                set: setWeeklyDigest,
              },
              {
                id: "marketing",
                label: "Marketing emails",
                desc: "Tips, offers, and product news",
                val: marketing,
                set: setMarketing,
              },
            ].map(({ id, label, desc, val, set }) => (
              <div key={id} className="flex items-center justify-between py-2">
                <div>
                  <Label
                    htmlFor={id}
                    className="text-white/80 text-sm font-semibold cursor-pointer"
                  >
                    {label}
                  </Label>
                  <p className="text-white/40 text-xs mt-0.5">{desc}</p>
                </div>
                <Switch
                  id={id}
                  checked={val}
                  onCheckedChange={set}
                  data-ocid="profile.switch"
                />
              </div>
            ))}
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            onClick={handleSaveNotifications}
            className="px-6 py-2.5 rounded-xl font-semibold text-sm text-white"
            style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)" }}
            data-ocid="profile.save_button"
          >
            <Check size={14} className="inline mr-1.5" />
            Save Preferences
          </motion.button>
        </div>

        {/* ===================== DANGER ZONE ===================== */}
        <div
          className="p-6 rounded-2xl border border-red-500/20 mb-6"
          style={{ background: "rgba(255,107,107,0.04)" }}
        >
          <h2
            className="text-lg font-bold text-red-400 mb-2"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Danger Zone
          </h2>
          <p className="text-white/40 text-sm mb-4">
            Once you delete your account, all your data will be permanently
            removed.
          </p>
          <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <DialogTrigger asChild>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-red-400 border border-red-500/30 hover:bg-red-500/10 transition-colors"
                data-ocid="profile.delete_button"
              >
                <Trash2 size={15} /> Delete Account
              </motion.button>
            </DialogTrigger>
            <DialogContent
              className="sm:max-w-md"
              style={{
                background: "#111827",
                border: "1px solid rgba(255,107,107,0.2)",
              }}
              data-ocid="profile.dialog"
            >
              <DialogHeader>
                <DialogTitle className="text-white">
                  Delete Account?
                </DialogTitle>
                <DialogDescription className="text-white/50">
                  This action is irreversible. All your learning history,
                  certificates, and progress will be permanently deleted.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="gap-2">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setDeleteDialogOpen(false)}
                  className="flex-1 py-2.5 rounded-xl font-semibold text-sm text-white/60 border border-white/15 hover:bg-white/5"
                  data-ocid="profile.cancel_button"
                >
                  Cancel
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  onClick={handleDeleteAccount}
                  className="flex-1 py-2.5 rounded-xl font-semibold text-sm text-white bg-red-500/80 hover:bg-red-500"
                  data-ocid="profile.confirm_button"
                >
                  Yes, Delete
                </motion.button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Footer */}
        <p className="text-center text-white/20 text-xs pt-4">
          © {new Date().getFullYear()} Reskilling OS. Built with ♥ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            className="text-indigo-400/50 hover:text-indigo-400 transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </motion.div>
  );
}
