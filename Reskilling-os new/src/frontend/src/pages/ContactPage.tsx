import {
  CheckCircle2,
  Clock,
  Globe2,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useUIStore } from "../store/uiStore";

const OFFICES = [
  {
    city: "New York",
    address: "432 Park Avenue, 28th Floor\nNew York, NY 10022",
    phone: "+1 (212) 555-0198",
    icon: <MapPin size={18} />,
    color: "#4D7CFE",
  },
  {
    city: "London",
    address: "1 Canada Square, Canary Wharf\nLondon, E14 5AB, UK",
    phone: "+44 20 7946 0321",
    icon: <MapPin size={18} />,
    color: "#00E5A0",
  },
  {
    city: "Singapore",
    address: "1 Raffles Place, #24-01\nSingapore 048616",
    phone: "+65 6908 5500",
    icon: <MapPin size={18} />,
    color: "#8B5CF6",
  },
];

const CHANNELS = [
  {
    icon: <Mail size={20} />,
    label: "Email Support",
    value: "support@reskillingos.ai",
    status: "online",
    color: "#4D7CFE",
  },
  {
    icon: <Phone size={20} />,
    label: "Phone Support",
    value: "Mon–Fri 9am–6pm EST",
    status: "online",
    color: "#00E5A0",
  },
  {
    icon: <MessageSquare size={20} />,
    label: "Live Chat",
    value: "Available on all plans",
    status: "online",
    color: "#8B5CF6",
  },
];

const SUBJECTS = [
  "Sales Inquiry",
  "Technical Support",
  "Partnership",
  "Press & Media",
  "Other",
];

interface FormState {
  name: string;
  email: string;
  company: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
  subject?: string;
}

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function ContactPage() {
  const { theme } = useUIStore();
  const isLight = theme === "light";
  const bg = isLight ? "bg-[#F8FAFC]" : "bg-[#080810]";
  const heading = isLight ? "text-slate-900" : "text-white";
  const sub = isLight ? "text-slate-500" : "text-white/50";
  const card = isLight
    ? "bg-white border border-gray-100 shadow-sm rounded-2xl"
    : "backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl";
  const inputCls = isLight
    ? "w-full px-4 py-3 rounded-xl bg-slate-50 border border-gray-200 text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#4D7CFE]/30 focus:border-[#4D7CFE] transition-all"
    : "w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 text-sm focus:outline-none focus:ring-2 focus:ring-[#00E5A0]/30 focus:border-[#00E5A0]/50 transition-all";
  const labelCls = `block text-sm font-medium mb-2 ${
    isLight ? "text-slate-700" : "text-white/70"
  }`;

  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    company: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function validate() {
    const errs: FormErrors = {};
    if (!form.name.trim()) errs.name = "Full name is required.";
    if (!form.email.trim()) errs.email = "Work email is required.";
    else if (!validateEmail(form.email))
      errs.email = "Enter a valid email address.";
    if (!form.subject) errs.subject = "Please select a subject.";
    if (!form.message.trim()) errs.message = "Message is required.";
    else if (form.message.trim().length < 20)
      errs.message = "Message must be at least 20 characters.";
    return errs;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1800);
  }

  function update(field: keyof FormState, val: string) {
    setForm((prev) => ({ ...prev, [field]: val }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  return (
    <div className={`${bg} min-h-screen`}>
      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-16 px-4">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#4D7CFE]/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/4 w-64 h-64 bg-[#00E5A0]/8 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono tracking-widest mb-6"
              style={{
                background: "rgba(77,124,254,0.12)",
                color: "#4D7CFE",
                border: "1px solid rgba(77,124,254,0.3)",
              }}
            >
              <Globe2 size={12} /> GET IN TOUCH
            </span>
            <h1
              className={`text-5xl md:text-6xl font-bold mb-6 ${heading}`}
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Let's Talk
            </h1>
            <p className={`text-lg ${sub} max-w-xl mx-auto`}>
              Have a question, want to see a demo, or looking for a partnership?
              Our team responds within 24 hours.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-6xl mx-auto px-4 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Form - Left */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className={`lg:col-span-3 ${card} p-8`}
          >
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-16 gap-6 text-center"
                  data-ocid="contact.success_state"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                    className="w-20 h-20 rounded-full flex items-center justify-center"
                    style={{ background: "rgba(0,229,160,0.15)" }}
                  >
                    <CheckCircle2 size={40} color="#00E5A0" />
                  </motion.div>
                  <div>
                    <h3
                      className={`text-2xl font-bold mb-2 ${heading}`}
                      style={{ fontFamily: "Syne, sans-serif" }}
                    >
                      Message Sent!
                    </h3>
                    <p className={sub}>
                      We'll get back to you within 24 hours.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm({
                        name: "",
                        email: "",
                        company: "",
                        subject: "",
                        message: "",
                      });
                    }}
                    className="text-sm underline opacity-60 hover:opacity-100 transition-opacity"
                    data-ocid="contact.secondary_button"
                  >
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onSubmit={handleSubmit}
                  className="flex flex-col gap-5"
                  data-ocid="contact.dialog"
                  noValidate
                >
                  <h2
                    className={`text-xl font-bold mb-2 ${heading}`}
                    style={{ fontFamily: "Syne, sans-serif" }}
                  >
                    Send us a message
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="c-name" className={labelCls}>
                        Full Name *
                      </label>
                      <input
                        id="c-name"
                        type="text"
                        placeholder="Jane Smith"
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        className={inputCls}
                        data-ocid="contact.input"
                      />
                      {errors.name && (
                        <p
                          className="text-xs text-[#FF6B6B] mt-1"
                          data-ocid="contact.error_state"
                        >
                          {errors.name}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="c-email" className={labelCls}>
                        Work Email *
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        placeholder="jane@company.com"
                        value={form.email}
                        onChange={(e) => update("email", e.target.value)}
                        className={inputCls}
                        data-ocid="contact.input"
                      />
                      {errors.email && (
                        <p
                          className="text-xs text-[#FF6B6B] mt-1"
                          data-ocid="contact.error_state"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="c-company" className={labelCls}>
                        Company
                      </label>
                      <input
                        id="c-company"
                        type="text"
                        placeholder="Acme Corp"
                        value={form.company}
                        onChange={(e) => update("company", e.target.value)}
                        className={inputCls}
                        data-ocid="contact.input"
                      />
                    </div>
                    <div>
                      <label htmlFor="c-subject" className={labelCls}>
                        Subject *
                      </label>
                      <select
                        id="c-subject"
                        value={form.subject}
                        onChange={(e) => update("subject", e.target.value)}
                        className={inputCls}
                        data-ocid="contact.select"
                      >
                        <option value="">Select subject...</option>
                        {SUBJECTS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      {errors.subject && (
                        <p
                          className="text-xs text-[#FF6B6B] mt-1"
                          data-ocid="contact.error_state"
                        >
                          {errors.subject}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="c-message" className={labelCls}>
                      Message *
                    </label>
                    <textarea
                      id="c-message"
                      rows={5}
                      placeholder="Tell us more about your needs..."
                      value={form.message}
                      onChange={(e) => update("message", e.target.value)}
                      className={`${inputCls} resize-none`}
                      data-ocid="contact.textarea"
                    />
                    {errors.message && (
                      <p
                        className="text-xs text-[#FF6B6B] mt-1"
                        data-ocid="contact.error_state"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all"
                    style={{
                      background: loading
                        ? "rgba(0,229,160,0.4)"
                        : "linear-gradient(135deg, #00E5A0, #4D7CFE)",
                      color: "#080810",
                    }}
                    data-ocid="contact.submit_button"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Sending...
                      </>
                    ) : (
                      "Send Message"
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Right Info */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-2 flex flex-col gap-6"
          >
            {/* Office Locations */}
            <div className={`${card} p-6`}>
              <h3
                className={`font-bold text-lg mb-5 ${heading}`}
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                Our Offices
              </h3>
              <div className="flex flex-col gap-5">
                {OFFICES.map((o) => (
                  <div key={o.city} className="flex gap-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ background: `${o.color}20`, color: o.color }}
                    >
                      {o.icon}
                    </div>
                    <div>
                      <div className={`font-semibold text-sm ${heading}`}>
                        {o.city}
                      </div>
                      <div
                        className={`text-xs mt-0.5 whitespace-pre-line ${sub}`}
                      >
                        {o.address}
                      </div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <Phone size={11} style={{ color: o.color }} />
                        <span className="text-xs" style={{ color: o.color }}>
                          {o.phone}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Support Channels */}
            <div className={`${card} p-6`}>
              <h3
                className={`font-bold text-lg mb-5 ${heading}`}
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                Support Channels
              </h3>
              <div className="flex flex-col gap-4">
                {CHANNELS.map((c) => (
                  <div key={c.label} className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${c.color}20`, color: c.color }}
                    >
                      {c.icon}
                    </div>
                    <div className="flex-1">
                      <div className={`font-medium text-sm ${heading}`}>
                        {c.label}
                      </div>
                      <div className={`text-xs ${sub}`}>{c.value}</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-[#00E5A0] animate-pulse" />
                      <span className="text-xs text-[#00E5A0]">Online</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Response Time */}
            <div
              className={`${card} p-6 flex items-center gap-4`}
              style={{
                background: isLight
                  ? "linear-gradient(135deg, #EEF2FF, #F0FDF4)"
                  : "linear-gradient(135deg, rgba(77,124,254,0.1), rgba(0,229,160,0.08))",
              }}
            >
              <Clock size={28} style={{ color: "#4D7CFE" }} />
              <div>
                <div className={`font-bold ${heading}`}>Avg. Response Time</div>
                <div className={`text-sm ${sub}`}>
                  Under 4 hours for Enterprise plans
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
