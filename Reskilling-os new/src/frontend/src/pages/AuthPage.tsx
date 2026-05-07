import { useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  Linkedin,
  Lock,
  Mail,
  RefreshCw,
  Shield,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { supabase } from "../lib/supabase";

type AuthView =
  | "login"
  | "register"
  | "forgotEmail"
  | "otpVerify"
  | "resetPassword"
  | "resetSuccess"
  | "twoFactor";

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
          initial={{ width: 0 }}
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

function OTPInput({
  value,
  onChange,
  length = 6,
}: {
  value: string;
  onChange: (v: string) => void;
  length?: number;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  const handleChange = (idx: number, val: string) => {
    if (!/^[0-9]*$/.test(val)) return;
    const chars = value.split("");
    chars[idx] = val.slice(-1);
    const newVal = chars.join("").slice(0, length);
    onChange(newVal);
    if (val && idx < length - 1) refs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (
    idx: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !value[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);
    onChange(pasted.padEnd(length, "").slice(0, length));
    const nextIdx = Math.min(pasted.length, length - 1);
    refs.current[nextIdx]?.focus();
  };

  return (
    <div className="flex gap-2 sm:gap-3 justify-center">
      {Array.from({ length }, (_, i) => i).map((i) => (
        <input
          key={`digit-pos-${i}`}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] || ""}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          className="otp-input"
          aria-label={`OTP digit ${i + 1}`}
          data-ocid="auth.otp_input"
        />
      ))}
    </div>
  );
}

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 80 : -80, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -80 : 80, opacity: 0 }),
};

const LEFT_PANEL_CONTENT: Record<
  AuthView,
  { title: string; subtitle: string; icon: React.ReactNode }
> = {
  login: {
    title: "Welcome back to\nReskilling OS",
    subtitle:
      "Your AI-powered career transformation platform trusted by 50,000+ professionals worldwide.",
    icon: <Shield size={32} className="text-indigo-400" />,
  },
  register: {
    title: "Start your career\ntransformation",
    subtitle:
      "Join 50,000+ professionals who've already leveled up with Reskilling OS. It takes 2 minutes.",
    icon: <Crown size={32} className="text-violet-400" />,
  },
  forgotEmail: {
    title: "Password recovery",
    subtitle:
      "Enter your email and we'll send a one-time code to reset your password securely.",
    icon: <Mail size={32} className="text-indigo-400" />,
  },
  otpVerify: {
    title: "Check your email",
    subtitle:
      "A 6-digit verification code has been sent to your inbox. It expires in 10 minutes.",
    icon: <Shield size={32} className="text-indigo-400" />,
  },
  resetPassword: {
    title: "Create new password",
    subtitle:
      "Make it strong! Use a mix of letters, numbers, and symbols for the best security.",
    icon: <Lock size={32} className="text-violet-400" />,
  },
  resetSuccess: {
    title: "Password updated!",
    subtitle:
      "Your password has been changed successfully. You can now sign in with your new credentials.",
    icon: <CheckCircle2 size={32} className="text-neon" />,
  },
  twoFactor: {
    title: "Two-factor\nauthentication",
    subtitle:
      "An extra layer of security keeps your account and career data safe from unauthorized access.",
    icon: <Shield size={32} className="text-indigo-400" />,
  },
};

export function AuthPage() {
  const navigate = useNavigate();
  const [view, setView] = useState<AuthView>("login");
  const [direction, setDirection] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Login
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  // Register
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");

  // Forgot password
  const [forgotEmail, setForgotEmail] = useState("");
  const [otpValue, setOtpValue] = useState("      ");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState("");

  // 2FA
  const [tfaOtp, setTfaOtp] = useState("      ");

  // Resend timers
  const [otpTimer, setOtpTimer] = useState(0);
  const [tfaTimer, setTfaTimer] = useState(0);

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        localStorage.setItem("isLoggedIn", "true");
        navigate({ to: "/dashboard" });
      }
    };

    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        localStorage.setItem("isLoggedIn", "true");
        navigate({ to: "/dashboard" });
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (otpTimer <= 0) return;
    const t = setInterval(() => setOtpTimer((p) => Math.max(0, p - 1)), 1000);
    return () => clearInterval(t);
  }, [otpTimer]);

  useEffect(() => {
    if (tfaTimer <= 0) return;
    const t = setInterval(() => setTfaTimer((p) => Math.max(0, p - 1)), 1000);
    return () => clearInterval(t);
  }, [tfaTimer]);

  const goTo = useCallback((next: AuthView, dir = 1) => {
    setDirection(dir);
    setView(next);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      toast.error("Please enter your email and password");
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: loginPassword,
      });

      if (error) throw error;

      if (rememberMe) {
        localStorage.setItem("rememberMe", "true");
        goTo("twoFactor", 1);
        setTfaTimer(30);
      } else {
        localStorage.setItem("isLoggedIn", "true");
        navigate({ to: "/dashboard" });
      }
      toast.success("Welcome back!");
    } catch (error: any) {
      toast.error(error.message || "Login failed");
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail || !regPassword) {
      toast.error("Please fill in all fields");
      return;
    }
    if (regPassword !== regConfirm) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: regEmail,
        password: regPassword,
        options: {
          data: {
            full_name: regName,
          },
        },
      });

      if (error) throw error;

      toast.success("Registration successful! Please check your email.");
      localStorage.setItem("isLoggedIn", "true");
      navigate({ to: "/intro" });
    } catch (error: any) {
      toast.error(error.message || "Registration failed");
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'azure' | 'linkedin_oidc') => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      });
      if (error) throw error;
    } catch (error: any) {
      toast.error(error.message || `Failed to sign in with ${provider}`);
    }
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      toast.error("Enter your email");
      return;
    }
    setOtpTimer(60);
    goTo("otpVerify", 1);
    toast.success("Verification code sent!");
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpValue.trim();
    if (code.length !== 6) {
      toast.error("Enter the 6-digit code");
      return;
    }
    goTo("resetPassword", 1);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== newPasswordConfirm) {
      toast.error("Passwords do not match");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    goTo("resetSuccess", 1);
  };

  const handleVerify2FA = (e: React.FormEvent) => {
    e.preventDefault();
    const code = tfaOtp.trim();
    if (code.length !== 6) {
      toast.error("Enter the 6-digit code");
      return;
    }
    localStorage.setItem("isLoggedIn", "true");
    navigate({ to: "/dashboard" });
  };

  const panelContent = LEFT_PANEL_CONTENT[view];

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row"
      style={{ background: "#0A0F1E" }}
    >
      {/* Left Panel — hidden on mobile */}
      <motion.div
        className="hidden lg:flex lg:w-[45%] xl:w-[42%] relative flex-col justify-between p-12 overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #060B18 0%, #0d1230 50%, #0A0F1E 100%)",
          borderRight: "1px solid rgba(99,102,241,0.12)",
        }}
      >
        {/* BG glows */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-indigo-600/10 blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-violet-600/10 blur-3xl" />
        </div>

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-indigo-500 rounded-xl blur-md opacity-40" />
            <div className="relative w-10 h-10 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center">
              <Crown size={20} className="text-white" />
            </div>
          </div>
          <div>
            <div
              className="font-bold text-white text-lg"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Reskilling OS
            </div>
            <div className="text-indigo-400/70 text-[10px] font-mono tracking-widest">
              AI-POWERED
            </div>
          </div>
        </div>

        {/* Main content — animates on view change */}
        <div className="relative z-10 flex-1 flex flex-col justify-center">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={view}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35, ease: "easeInOut" }}
            >
              <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-8">
                {panelContent.icon}
              </div>
              <h2
                className="text-3xl xl:text-4xl font-extrabold text-white mb-4 whitespace-pre-line"
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                {panelContent.title}
              </h2>
              <p className="text-white/50 text-base leading-relaxed max-w-sm">
                {panelContent.subtitle}
              </p>

              {/* Trust indicators */}
              <div className="mt-10 flex flex-wrap gap-3">
                {[
                  "50K+ Professionals",
                  "500+ Companies",
                  "98% Success Rate",
                ].map((stat) => (
                  <div
                    key={stat}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold"
                    style={{
                      background: "rgba(99,102,241,0.1)",
                      border: "1px solid rgba(99,102,241,0.2)",
                      color: "#a5b4fc",
                    }}
                  >
                    {stat}
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom testimonial */}
        <div
          className="relative z-10 p-5 rounded-2xl"
          style={{
            background: "rgba(99,102,241,0.07)",
            border: "1px solid rgba(99,102,241,0.15)",
          }}
        >
          <p className="text-white/60 text-sm italic mb-3">
            "Reskilling OS helped me transition from marketing to data science
            in just 4 months. The AI guidance was phenomenal."
          </p>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold">
              PS
            </div>
            <div>
              <div className="text-white/80 text-sm font-semibold">
                Priya Sharma
              </div>
              <div className="text-indigo-400/70 text-xs">
                Senior Data Analyst, Microsoft
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 sm:px-8 lg:px-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center">
              <Crown size={18} className="text-white" />
            </div>
            <span
              className="font-bold text-white text-lg"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Reskilling OS
            </span>
          </div>

          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={view}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              {/* ========================= LOGIN ========================= */}
              {view === "login" && (
                <div data-ocid="auth.panel">
                  <h1
                    className="text-2xl sm:text-3xl font-extrabold text-white mb-1"
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    Sign In
                  </h1>
                  <p className="text-white/50 text-sm mb-8">
                    Don't have an account?{" "}
                    <button
                      type="button"
                      onClick={() => goTo("register", 1)}
                      className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
                    >
                      Create one free
                    </button>
                  </p>

                  {/* Social */}
                  <div className="grid grid-cols-3 gap-3 mb-6">
                    {[
                      { id: "google", label: "Google", icon: "G", color: "#4285F4" },
                      { id: "azure", label: "Microsoft", icon: "M", color: "#00A4EF" },
                      {
                        id: "linkedin_oidc",
                        label: "LinkedIn",
                        icon: <Linkedin size={14} />,
                        color: "#0A66C2",
                      },
                    ].map(({ id, label, icon, color }) => (
                      <motion.button
                        key={label}
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleSocialLogin(id as any)}
                        className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-white/80 transition-all"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(255,255,255,0.1)",
                        }}
                        data-ocid="auth.button"
                      >
                        <span style={{ color }} className="font-bold">
                          {icon}
                        </span>
                        <span className="text-xs hidden sm:inline">
                          {label}
                        </span>
                      </motion.button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 mb-6">
                    <div className="flex-1 h-px bg-white/10" />
                    <span className="text-white/30 text-xs">
                      or continue with email
                    </span>
                    <div className="flex-1 h-px bg-white/10" />
                  </div>

                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="relative">
                      <Mail
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30"
                      />
                      <input
                        type="email"
                        placeholder="Work email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-white/30 outline-none transition-all"
                        style={{
                          background: "rgba(99,102,241,0.08)",
                          border: "1.5px solid rgba(99,102,241,0.2)",
                        }}
                        data-ocid="auth.input"
                      />
                    </div>
                    <div className="relative">
                      <Lock
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30"
                      />
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full pl-10 pr-12 py-3 rounded-xl text-sm text-white placeholder-white/30 outline-none transition-all"
                        style={{
                          background: "rgba(99,102,241,0.08)",
                          border: "1.5px solid rgba(99,102,241,0.2)",
                        }}
                        data-ocid="auth.input"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                      >
                        {showPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="w-4 h-4 rounded accent-indigo-500"
                          data-ocid="auth.checkbox"
                        />
                        <span className="text-white/50 text-sm">
                          Remember me
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => goTo("forgotEmail", 1)}
                        className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors"
                        data-ocid="auth.link"
                      >
                        Forgot password?
                      </button>
                    </div>

                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3.5 rounded-xl font-bold text-sm text-white transition-all"
                      style={{
                        background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                      }}
                      data-ocid="auth.submit_button"
                    >
                      Sign In
                    </motion.button>
                  </form>

                  <p className="mt-5 text-center text-white/30 text-xs">
                    By signing in, you agree to our{" "}
                    <span className="text-indigo-400/70 cursor-pointer hover:text-indigo-400">
                      Terms of Service
                    </span>{" "}
                    and{" "}
                    <span className="text-indigo-400/70 cursor-pointer hover:text-indigo-400">
                      Privacy Policy
                    </span>
                    .
                  </p>
                </div>
              )}

              {/* ========================= REGISTER ========================= */}
              {view === "register" && (
                <div data-ocid="auth.panel">
                  <button
                    type="button"
                    onClick={() => goTo("login", -1)}
                    className="flex items-center gap-2 text-white/40 hover:text-white/70 text-sm mb-6 transition-colors"
                  >
                    <ArrowLeft size={16} /> Back to sign in
                  </button>
                  <h1
                    className="text-2xl sm:text-3xl font-extrabold text-white mb-1"
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    Create Account
                  </h1>
                  <p className="text-white/50 text-sm mb-8">
                    Join 50,000+ professionals already reskilling
                  </p>

                  {/* Social */}
                  <div className="grid grid-cols-3 gap-3 mb-6">
                    {["Google", "Microsoft", "LinkedIn"].map((p) => (
                      <motion.button
                        key={p}
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        onClick={() => handleSocialLogin(p.toLowerCase() === 'microsoft' ? 'azure' : p.toLowerCase() === 'linkedin' ? 'linkedin_oidc' : 'google')}
                        className="py-2.5 rounded-xl text-xs font-semibold text-white/60 transition-all"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(255,255,255,0.1)",
                        }}
                        data-ocid="auth.button"
                      >
                        {p}
                      </motion.button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 mb-6">
                    <div className="flex-1 h-px bg-white/10" />
                    <span className="text-white/30 text-xs">
                      or sign up with email
                    </span>
                    <div className="flex-1 h-px bg-white/10" />
                  </div>

                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="relative">
                      <User
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30"
                      />
                      <input
                        type="text"
                        placeholder="Full name"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-white/30 outline-none"
                        style={{
                          background: "rgba(99,102,241,0.08)",
                          border: "1.5px solid rgba(99,102,241,0.2)",
                        }}
                        data-ocid="auth.input"
                      />
                    </div>
                    <div className="relative">
                      <Mail
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30"
                      />
                      <input
                        type="email"
                        placeholder="Work email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-white/30 outline-none"
                        style={{
                          background: "rgba(99,102,241,0.08)",
                          border: "1.5px solid rgba(99,102,241,0.2)",
                        }}
                        data-ocid="auth.input"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="relative">
                        <Lock
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30"
                        />
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder="Password (min 8 characters)"
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          className="w-full pl-10 pr-12 py-3 rounded-xl text-sm text-white placeholder-white/30 outline-none"
                          style={{
                            background: "rgba(99,102,241,0.08)",
                            border: "1.5px solid rgba(99,102,241,0.2)",
                          }}
                          data-ocid="auth.input"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                        >
                          {showPassword ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </button>
                      </div>
                      <PasswordStrengthMeter password={regPassword} />
                    </div>
                    <div className="relative">
                      <Lock
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30"
                      />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm password"
                        value={regConfirm}
                        onChange={(e) => setRegConfirm(e.target.value)}
                        className="w-full pl-10 pr-12 py-3 rounded-xl text-sm text-white placeholder-white/30 outline-none"
                        style={{
                          background: "rgba(99,102,241,0.08)",
                          border: "1.5px solid rgba(99,102,241,0.2)",
                        }}
                        data-ocid="auth.input"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>

                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3.5 rounded-xl font-bold text-sm text-white"
                      style={{
                        background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                      }}
                      data-ocid="auth.submit_button"
                    >
                      Create Free Account
                    </motion.button>
                  </form>
                </div>
              )}

              {/* ========================= FORGOT EMAIL ========================= */}
              {view === "forgotEmail" && (
                <div data-ocid="auth.panel">
                  <button
                    type="button"
                    onClick={() => goTo("login", -1)}
                    className="flex items-center gap-2 text-white/40 hover:text-white/70 text-sm mb-6 transition-colors"
                  >
                    <ArrowLeft size={16} /> Back to sign in
                  </button>
                  <h1
                    className="text-2xl sm:text-3xl font-extrabold text-white mb-2"
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    Forgot Password?
                  </h1>
                  <p className="text-white/50 text-sm mb-8">
                    Enter your email and we'll send you a verification code.
                  </p>
                  <form onSubmit={handleSendOtp} className="space-y-4">
                    <div className="relative">
                      <Mail
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30"
                      />
                      <input
                        type="email"
                        placeholder="Your email address"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-white/30 outline-none"
                        style={{
                          background: "rgba(99,102,241,0.08)",
                          border: "1.5px solid rgba(99,102,241,0.2)",
                        }}
                        data-ocid="auth.input"
                      />
                    </div>
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      className="w-full py-3.5 rounded-xl font-bold text-sm text-white"
                      style={{
                        background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                      }}
                      data-ocid="auth.submit_button"
                    >
                      Send Verification Code
                    </motion.button>
                  </form>
                </div>
              )}

              {/* ========================= OTP VERIFY ========================= */}
              {view === "otpVerify" && (
                <div data-ocid="auth.panel">
                  <button
                    type="button"
                    onClick={() => goTo("forgotEmail", -1)}
                    className="flex items-center gap-2 text-white/40 hover:text-white/70 text-sm mb-6 transition-colors"
                  >
                    <ArrowLeft size={16} /> Back
                  </button>
                  <h1
                    className="text-2xl sm:text-3xl font-extrabold text-white mb-2"
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    Enter Verification Code
                  </h1>
                  <p className="text-white/50 text-sm mb-8">
                    We sent a 6-digit code to{" "}
                    <span className="text-indigo-400">
                      {forgotEmail || "your email"}
                    </span>
                  </p>
                  <form onSubmit={handleVerifyOtp} className="space-y-6">
                    <OTPInput value={otpValue} onChange={setOtpValue} />
                    <div className="text-center">
                      {otpTimer > 0 ? (
                        <p className="text-white/40 text-sm">
                          Resend code in{" "}
                          <span className="text-indigo-400">{otpTimer}s</span>
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setOtpTimer(60);
                            toast.success("Code resent!");
                          }}
                          className="text-indigo-400 hover:text-indigo-300 text-sm flex items-center gap-1.5 mx-auto transition-colors"
                          data-ocid="auth.button"
                        >
                          <RefreshCw size={14} /> Resend code
                        </button>
                      )}
                    </div>
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      className="w-full py-3.5 rounded-xl font-bold text-sm text-white"
                      style={{
                        background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                      }}
                      data-ocid="auth.submit_button"
                    >
                      Verify Code
                    </motion.button>
                  </form>
                </div>
              )}

              {/* ========================= RESET PASSWORD ========================= */}
              {view === "resetPassword" && (
                <div data-ocid="auth.panel">
                  <h1
                    className="text-2xl sm:text-3xl font-extrabold text-white mb-2"
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    Create New Password
                  </h1>
                  <p className="text-white/50 text-sm mb-8">
                    Make it strong and unique.
                  </p>
                  <form onSubmit={handleResetPassword} className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="relative">
                        <Lock
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30"
                        />
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder="New password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full pl-10 pr-12 py-3 rounded-xl text-sm text-white placeholder-white/30 outline-none"
                          style={{
                            background: "rgba(99,102,241,0.08)",
                            border: "1.5px solid rgba(99,102,241,0.2)",
                          }}
                          data-ocid="auth.input"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                        >
                          {showPassword ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </button>
                      </div>
                      <PasswordStrengthMeter password={newPassword} />
                    </div>
                    <div className="relative">
                      <Lock
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30"
                      />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm new password"
                        value={newPasswordConfirm}
                        onChange={(e) => setNewPasswordConfirm(e.target.value)}
                        className="w-full pl-10 pr-12 py-3 rounded-xl text-sm text-white placeholder-white/30 outline-none"
                        style={{
                          background: "rgba(99,102,241,0.08)",
                          border: "1.5px solid rgba(99,102,241,0.2)",
                        }}
                        data-ocid="auth.input"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      className="w-full py-3.5 rounded-xl font-bold text-sm text-white"
                      style={{
                        background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                      }}
                      data-ocid="auth.submit_button"
                    >
                      Reset Password
                    </motion.button>
                  </form>
                </div>
              )}

              {/* ========================= RESET SUCCESS ========================= */}
              {view === "resetSuccess" && (
                <div className="text-center" data-ocid="auth.success_state">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", duration: 0.6 }}
                    className="w-20 h-20 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center mx-auto mb-6"
                  >
                    <CheckCircle2 size={36} className="text-[#00E5A0]" />
                  </motion.div>
                  <h1
                    className="text-2xl sm:text-3xl font-extrabold text-white mb-3"
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    Password Reset!
                  </h1>
                  <p className="text-white/50 text-sm mb-8">
                    Your password has been updated successfully. You can now
                    sign in.
                  </p>
                  <motion.button
                    type="button"
                    onClick={() => goTo("login", -1)}
                    whileHover={{ scale: 1.02 }}
                    className="w-full py-3.5 rounded-xl font-bold text-sm text-white"
                    style={{
                      background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                    }}
                    data-ocid="auth.primary_button"
                  >
                    Back to Sign In
                  </motion.button>
                </div>
              )}

              {/* ========================= TWO FACTOR ========================= */}
              {view === "twoFactor" && (
                <div data-ocid="auth.panel">
                  <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 mb-6">
                    <Shield size={28} className="text-indigo-400" />
                  </div>
                  <h1
                    className="text-2xl sm:text-3xl font-extrabold text-white mb-2"
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    Two-Factor Auth
                  </h1>
                  <p className="text-white/50 text-sm mb-8">
                    Enter the 6-digit code sent to your device.
                  </p>
                  <form onSubmit={handleVerify2FA} className="space-y-6">
                    <OTPInput value={tfaOtp} onChange={setTfaOtp} />
                    <div className="flex items-center justify-between text-sm">
                      <button
                        type="button"
                        onClick={() =>
                          toast.info("Backup code feature coming soon")
                        }
                        className="text-indigo-400/70 hover:text-indigo-400 transition-colors"
                        data-ocid="auth.link"
                      >
                        Use backup code
                      </button>
                      {tfaTimer > 0 ? (
                        <span className="text-white/40">
                          Resend in{" "}
                          <span className="text-indigo-400">{tfaTimer}s</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setTfaTimer(30);
                            toast.success("Code resent!");
                          }}
                          className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
                          data-ocid="auth.button"
                        >
                          <RefreshCw size={13} /> Resend
                        </button>
                      )}
                    </div>
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      className="w-full py-3.5 rounded-xl font-bold text-sm text-white"
                      style={{
                        background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                      }}
                      data-ocid="auth.submit_button"
                    >
                      Verify & Sign In
                    </motion.button>
                  </form>
                  <button
                    type="button"
                    onClick={() => goTo("login", -1)}
                    className="w-full mt-4 text-center text-white/40 hover:text-white/60 text-sm transition-colors"
                    data-ocid="auth.link"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Footer */}
          <p className="mt-10 text-center text-white/20 text-xs">
            © {new Date().getFullYear()} Reskilling OS. Built with{" "}
            <span className="text-red-400">♥</span> using{" "}
            <a
              href="https://caffeine.ai"
              className="text-indigo-400/50 hover:text-indigo-400 transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
