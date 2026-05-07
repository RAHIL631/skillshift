import { Link } from "@tanstack/react-router";
import { Github, Linkedin, MessageCircle, Send, Twitter } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useUIStore } from "../store/uiStore";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const { theme } = useUIStore();
  const isLight = theme === "light";

  const handleSubscribe = () => {
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
    }
  };

  const year = new Date().getFullYear();
  const utmLink = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`;

  const wrapperCls = isLight
    ? "border-t border-gray-200 bg-white"
    : "glass border-t border-white/10";
  const headingCls = isLight
    ? "font-syne text-xs font-bold tracking-[0.15em] text-slate-800 uppercase"
    : "font-syne text-xs font-bold tracking-[0.15em] text-white uppercase";
  const linkCls = isLight
    ? "text-sm text-slate-500 hover:text-[#4D7CFE] transition-colors font-dmSans"
    : "text-sm text-[#A9B3CC] hover:text-neon transition-colors font-dmSans";
  const brandCls = isLight
    ? "font-syne font-bold text-lg tracking-[0.2em] text-slate-900"
    : "font-syne font-bold text-lg tracking-[0.2em] text-white";
  const descCls = isLight
    ? "text-slate-500 text-sm font-dmSans leading-relaxed"
    : "text-[#A9B3CC] text-sm font-dmSans leading-relaxed";
  const socialCls = isLight
    ? "p-2 rounded-lg bg-slate-100 text-slate-500 hover:text-[#4D7CFE] border border-slate-200 hover:border-[#4D7CFE]/30 transition-colors"
    : "p-2 rounded-lg bg-white/5 text-[#A9B3CC] hover:text-neon border border-white/5 hover:border-neon/30 transition-colors";
  const inputCls = isLight
    ? "flex-1 text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#4D7CFE]/40 transition-colors"
    : "flex-1 text-xs bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-white/20 focus:outline-none focus:border-neon/40 transition-colors font-dmSans";
  const bottomBorder = isLight
    ? "mt-10 pt-6 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4"
    : "mt-10 pt-6 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4";
  const bottomText = isLight
    ? "text-xs text-slate-400 font-dmSans"
    : "text-xs text-[#A9B3CC]/60 font-dmSans";
  const bottomMono = isLight
    ? "text-xs text-slate-300 font-mono"
    : "text-xs text-[#A9B3CC]/40 font-mono";

  return (
    <footer className="relative mt-20 z-10">
      <div
        className={wrapperCls}
        style={isLight ? {} : { boxShadow: "0 -1px 0 0 rgba(77,124,254,0.15)" }}
      >
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            {/* Col 1: Brand */}
            <div className="space-y-4">
              <div
                className={brandCls}
                style={
                  isLight ? {} : { textShadow: "0 0 10px rgba(0,229,160,0.3)" }
                }
              >
                RESKILLING OS
              </div>
              <p className={descCls}>
                The AI-powered operating system for workforce reskilling and
                career transformation.
              </p>
              <div className="flex gap-3">
                {[
                  { icon: Github, label: "GitHub" },
                  { icon: Twitter, label: "Twitter" },
                  { icon: MessageCircle, label: "Discord" },
                  { icon: Linkedin, label: "LinkedIn" },
                ].map(({ icon: Icon, label }) => (
                  <motion.button
                    key={label}
                    type="button"
                    data-cursor="button"
                    aria-label={label}
                    className={socialCls}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Icon size={14} />
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Col 2: Product */}
            <div className="space-y-4">
              <h4 className={headingCls}>Product</h4>
              <ul className="space-y-2">
                {["Features", "Pricing", "Docs", "API"].map((item) => (
                  <li key={item}>
                    <button
                      type="button"
                      data-cursor="text"
                      className={linkCls}
                    >
                      {item}
                    </button>
                  </li>
                ))}
                <li>
                  <Link
                    to="/solutions"
                    className={linkCls}
                    data-ocid="footer.link"
                  >
                    Solutions
                  </Link>
                </li>
                <li>
                  <Link
                    to="/enterprise"
                    className={linkCls}
                    data-ocid="footer.link"
                  >
                    Enterprise
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Company */}
            <div className="space-y-4">
              <h4 className={headingCls}>Company</h4>
              <ul className="space-y-2">
                {["About", "Blog", "Careers", "Press"].map((item) => (
                  <li key={item}>
                    <button
                      type="button"
                      data-cursor="text"
                      className={linkCls}
                    >
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4: Newsletter */}
            <div className="space-y-4">
              <h4 className={headingCls}>Stay Updated</h4>
              <p
                className={`text-sm ${isLight ? "text-slate-500" : "text-[#A9B3CC]"} font-dmSans`}
              >
                Get the latest reskilling insights delivered to your inbox.
              </p>
              {subscribed ? (
                <p
                  className="text-[#00E5A0] text-sm font-dmSans"
                  data-ocid="footer.success_state"
                >
                  ✓ You are subscribed!
                </p>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    data-ocid="footer.input"
                    onKeyDown={(e) => e.key === "Enter" && handleSubscribe()}
                    className={inputCls}
                  />
                  <motion.button
                    type="button"
                    onClick={handleSubscribe}
                    data-cursor="button"
                    data-ocid="footer.submit_button"
                    className="px-3 py-2 rounded-lg bg-neon text-ink font-syne text-xs font-bold tracking-wider hover:bg-neon/90 transition-colors"
                    style={
                      isLight
                        ? {}
                        : { boxShadow: "0 0 8px rgba(0,229,160,0.5)" }
                    }
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Send size={12} />
                  </motion.button>
                </div>
              )}
            </div>
          </div>

          {/* Bottom bar */}
          <div className={bottomBorder}>
            <p className={bottomText}>
              © {year} Reskilling OS. Built with ❤️ using{" "}
              <a
                href={utmLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-neon/70 hover:text-neon transition-colors"
              >
                caffeine.ai
              </a>
            </p>
            <p className={bottomMono}>
              Built on ICP · Powered by Reskilling Intelligence
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
