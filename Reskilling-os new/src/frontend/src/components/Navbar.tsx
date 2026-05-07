import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Brain,
  ChevronDown,
  Crown,
  LogOut,
  Menu,
  Settings,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useUIStore } from "../store/uiStore";

interface NavLink {
  label: string;
  href?: string;
  to?: string;
  dropdown?: { label: string; desc: string; to?: string }[];
}

const navLinks: NavLink[] = [
  {
    label: "Features",
    href: "#features",
    dropdown: [
      {
        label: "AI Skills Analysis",
        desc: "Map your current skills instantly",
      },
      { label: "Learning Paths", desc: "Personalized roadmaps" },
      { label: "Progress Tracking", desc: "Real-time dashboards" },
    ],
  },
  {
    label: "Solutions",
    to: "/solutions",
    dropdown: [
      {
        label: "For Enterprises",
        desc: "Team reskilling at scale",
        to: "/solutions",
      },
      {
        label: "For Individuals",
        desc: "Career transition tools",
        to: "/solutions",
      },
      {
        label: "For HR Teams",
        desc: "ROI-driven workforce planning",
        to: "/solutions",
      },
    ],
  },
  { label: "Resources", to: "/resources" },
  { label: "About", to: "/about" },
  { label: "Enterprise", to: "/enterprise" },
  { label: "Contact", to: "/contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const navigate = useNavigate();
  const { theme } = useUIStore();

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    setUserDropdownOpen(false);
    navigate({ to: "/auth" });
  };
  const isLoggedIn =
    typeof window !== "undefined" &&
    localStorage.getItem("isLoggedIn") === "true";
  const isLight = theme === "light";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const prevPathnameRef = useRef(pathname);
  if (prevPathnameRef.current !== pathname) {
    prevPathnameRef.current = pathname;
    setMobileOpen(false);
  }

  const scrolledBg = isLight
    ? "bg-white/95 backdrop-blur-2xl border-b border-gray-100 shadow-sm"
    : "bg-[#070812]/90 backdrop-blur-2xl border-b border-white/[0.06] shadow-[0_8px_32px_rgba(0,0,0,0.4)]";

  const navLinkCls = isLight
    ? "flex items-center gap-1 px-3 py-2 text-sm text-slate-600 hover:text-slate-900 transition-colors duration-200 rounded-lg hover:bg-slate-100"
    : "flex items-center gap-1 px-3 py-2 text-sm text-white/70 hover:text-white transition-colors duration-200 rounded-lg hover:bg-white/5";

  const dropdownBg = isLight
    ? "absolute top-full left-0 mt-1 w-56 rounded-xl border border-gray-100 bg-white shadow-lg p-2"
    : "absolute top-full left-0 mt-1 w-56 rounded-xl border border-white/10 bg-[#0D0D1F]/95 backdrop-blur-2xl shadow-2xl p-2";

  const dropdownItemCls = isLight
    ? "flex flex-col gap-0.5 px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors group"
    : "flex flex-col gap-0.5 px-3 py-2.5 rounded-lg hover:bg-white/5 transition-colors group";

  const dropdownTitle = isLight
    ? "text-sm text-slate-800 font-medium group-hover:text-[#4D7CFE] transition-colors"
    : "text-sm text-white font-medium group-hover:text-[#00E5A0] transition-colors";

  const dropdownDesc = isLight
    ? "text-xs text-slate-400"
    : "text-xs text-white/40";

  const mobileBg = isLight
    ? "lg:hidden overflow-hidden bg-white/98 backdrop-blur-2xl border-b border-gray-100 shadow-sm"
    : "lg:hidden overflow-hidden bg-[#070812]/98 backdrop-blur-2xl border-b border-white/[0.06]";

  const mobileLinkCls = isLight
    ? "block px-4 py-3 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors"
    : "block px-4 py-3 text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors";

  const logoText = isLight ? "text-slate-900" : "text-white";

  function resolveHref(href: string) {
    if (href.startsWith("#")) {
      return pathname === "/" ? href : `/${href}`;
    }
    return href;
  }

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? scrolledBg : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group"
            data-ocid="nav.link"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-[#00E5A0] rounded-lg blur-md opacity-40 group-hover:opacity-70 transition-opacity" />
              <div className="relative w-8 h-8 bg-gradient-to-br from-[#00E5A0] to-[#4D7CFE] rounded-lg flex items-center justify-center">
                <Brain className="text-[#070812]" size={18} />
              </div>
            </div>
            <div className="flex flex-col">
              <span
                className={`font-bold text-base leading-none tracking-tight ${logoText}`}
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                Reskilling OS
              </span>
              <span className="text-[10px] text-[#00E5A0]/70 font-mono tracking-widest">
                AI-POWERED
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {navLinks.map((link) => (
              <div
                key={link.label}
                className="relative"
                onMouseEnter={() =>
                  link.dropdown && setActiveDropdown(link.label)
                }
                onMouseLeave={() => setActiveDropdown(null)}
              >
                {link.to ? (
                  <Link
                    to={link.to}
                    className={navLinkCls}
                    data-ocid="nav.link"
                  >
                    {link.label}
                    {link.dropdown && (
                      <ChevronDown
                        size={14}
                        className={`transition-transform duration-200 ${
                          activeDropdown === link.label ? "rotate-180" : ""
                        }`}
                      />
                    )}
                  </Link>
                ) : (
                  <a
                    href={resolveHref(link.href ?? "")}
                    className={navLinkCls}
                    data-ocid="nav.link"
                  >
                    {link.label}
                    {link.dropdown && (
                      <ChevronDown
                        size={14}
                        className={`transition-transform duration-200 ${
                          activeDropdown === link.label ? "rotate-180" : ""
                        }`}
                      />
                    )}
                  </a>
                )}

                <AnimatePresence>
                  {link.dropdown && activeDropdown === link.label && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className={dropdownBg}
                    >
                      {link.dropdown.map((item) =>
                        item.to ? (
                          <Link
                            key={item.label}
                            to={item.to}
                            className={dropdownItemCls}
                          >
                            <span className={dropdownTitle}>{item.label}</span>
                            <span className={dropdownDesc}>{item.desc}</span>
                          </Link>
                        ) : (
                          <a
                            key={item.label}
                            href={link.href ? resolveHref(link.href) : "#"}
                            className={dropdownItemCls}
                          >
                            <span className={dropdownTitle}>{item.label}</span>
                            <span className={dropdownDesc}>{item.desc}</span>
                          </a>
                        ),
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden lg:flex items-center gap-3">
            {isLoggedIn && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 group"
                  data-ocid="nav.button"
                >
                  <div
                    className="relative w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                    style={{
                      background: "linear-gradient(135deg, #00E5A0, #4D7CFE)",
                      color: "#080810",
                    }}
                  >
                    A
                    <Crown
                      size={10}
                      className="absolute -top-1 -right-1 text-yellow-400"
                    />
                  </div>
                  <ChevronDown
                    size={14}
                    className={`transition-all ${isLight ? "text-slate-500" : "text-white/50"} ${
                      userDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {userDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className={`absolute right-0 top-full mt-2 w-48 rounded-xl p-2 z-50 ${
                        isLight
                          ? "bg-white border border-gray-100 shadow-lg"
                          : "bg-[#0D0D1F]/95 backdrop-blur-2xl border border-white/10 shadow-2xl"
                      }`}
                    >
                      {[
                        {
                          label: "Dashboard",
                          to: "/dashboard",
                          icon: <User size={14} />,
                        },
                        {
                          label: "Profile",
                          to: "/profile",
                          icon: <User size={14} />,
                        },
                        {
                          label: "Settings",
                          to: "/settings",
                          icon: <Settings size={14} />,
                        },
                      ].map((item) => (
                        <Link
                          key={item.label}
                          to={item.to}
                          onClick={() => setUserDropdownOpen(false)}
                          className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                            isLight
                              ? "text-slate-700 hover:bg-slate-50"
                              : "text-white/70 hover:bg-white/5 hover:text-white"
                          }`}
                          data-ocid="nav.link"
                        >
                          {item.icon} {item.label}
                        </Link>
                      ))}
                      <div
                        className={`my-1 border-t ${isLight ? "border-gray-100" : "border-white/8"}`}
                      />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm w-full text-left transition-colors ${
                          isLight
                            ? "text-red-500 hover:bg-red-50"
                            : "text-[#FF6B6B] hover:bg-[#FF6B6B]/10"
                        }`}
                        data-ocid="nav.button"
                      >
                        <LogOut size={14} /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {!isLoggedIn && (
              <>
                <Link
                  to="/auth"
                  className={`px-4 py-2 text-sm rounded-lg transition-all ${
                    isLight
                      ? "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                      : "text-white/80 hover:text-white hover:bg-white/5"
                  }`}
                  data-ocid="nav.link"
                >
                  Sign In
                </Link>
                <Link
                  to="/auth"
                  className="px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                  style={{
                    background: "linear-gradient(135deg, #00E5A0, #4D7CFE)",
                    color: "#080810",
                  }}
                  data-ocid="nav.primary_button"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className={`lg:hidden p-2 rounded-lg transition-colors ${
              isLight
                ? "text-slate-600 hover:bg-slate-100"
                : "text-white/70 hover:bg-white/5"
            }`}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={mobileBg}
          >
            <div className="max-w-7xl mx-auto px-4 pb-4 pt-2 flex flex-col gap-1">
              {navLinks.map((link) =>
                link.to ? (
                  <Link
                    key={link.label}
                    to={link.to}
                    className={mobileLinkCls}
                    data-ocid="nav.link"
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a
                    key={link.label}
                    href={resolveHref(link.href ?? "")}
                    className={mobileLinkCls}
                    data-ocid="nav.link"
                  >
                    {link.label}
                  </a>
                ),
              )}
              <div
                className={`my-2 border-t ${isLight ? "border-gray-100" : "border-white/8"}`}
              />
              {isLoggedIn ? (
                <>
                  <Link
                    to="/dashboard"
                    className={mobileLinkCls}
                    data-ocid="nav.link"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    className={mobileLinkCls}
                    data-ocid="nav.link"
                  >
                    Profile
                  </Link>
                  <Link
                    to="/settings"
                    className={mobileLinkCls}
                    data-ocid="nav.link"
                  >
                    Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className={`flex items-center gap-2 px-4 py-3 rounded-lg text-left w-full ${
                      isLight
                        ? "text-red-500 hover:bg-red-50"
                        : "text-[#FF6B6B] hover:bg-[#FF6B6B]/10"
                    }`}
                    data-ocid="nav.button"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/auth"
                  className="block text-center px-4 py-3 rounded-xl font-semibold text-sm"
                  style={{
                    background: "linear-gradient(135deg, #00E5A0, #4D7CFE)",
                    color: "#080810",
                  }}
                  data-ocid="nav.primary_button"
                >
                  Get Started
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
