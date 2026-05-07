import {
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  Tag,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useUIStore } from "../store/uiStore";

const CATEGORIES = [
  "All",
  "AI & Skills",
  "Enterprise",
  "Case Studies",
  "Product Updates",
];

const ARTICLES = [
  {
    id: 1,
    category: "AI & Skills",
    title: "How Generative AI Is Reshaping the Skills Economy in 2025",
    summary:
      "A deep analysis of 1.2 million job postings reveals which skills are accelerating and which are declining — and what it means for L&D leaders.",
    author: "Sarah Chen",
    initials: "SC",
    authorColor: "#4D7CFE",
    readTime: "8 min read",
    date: "Mar 18, 2026",
    featured: true,
    gradient: "linear-gradient(135deg, #0A0F1E 0%, #1a1a3e 50%, #0d1f2d 100%)",
  },
  {
    id: 2,
    category: "Enterprise",
    title: "Why 73% of Fortune 500 CHROs Are Doubling Their Reskilling Budgets",
    summary:
      "Exclusive survey data from 200 enterprise HR leaders shows the business case for workforce transformation has never been stronger.",
    author: "Marcus Williams",
    initials: "MW",
    authorColor: "#8B5CF6",
    readTime: "6 min read",
    date: "Mar 12, 2026",
    featured: false,
    gradient: "",
  },
  {
    id: 3,
    category: "Case Studies",
    title: "How SAP Reskilled 12,000 Engineers in 18 Months",
    summary:
      "A behind-the-scenes look at the largest enterprise reskilling initiative of 2024 — and the Reskilling OS features that made it possible.",
    author: "Priya Patel",
    initials: "PP",
    authorColor: "#FF6B6B",
    readTime: "10 min read",
    date: "Mar 5, 2026",
    featured: false,
    gradient: "",
  },
  {
    id: 4,
    category: "AI & Skills",
    title: "The Hidden Cost of Skill Stagnation: A $2.4 Trillion Problem",
    summary:
      "New McKinsey data quantifies what happens when organizations delay workforce transformation — and the competitive window that's closing fast.",
    author: "Diego Reyes",
    initials: "DR",
    authorColor: "#F59E0B",
    readTime: "7 min read",
    date: "Feb 28, 2026",
    featured: false,
    gradient: "",
  },
  {
    id: 5,
    category: "Product Updates",
    title: "Introducing AI Skills Graph 2.0: Real-Time Skill Mapping",
    summary:
      "Our most powerful update yet — the AI Skills Graph now processes 500M+ data points to deliver hyper-accurate skill adjacency predictions.",
    author: "Emma Larsson",
    initials: "EL",
    authorColor: "#06B6D4",
    readTime: "4 min read",
    date: "Feb 20, 2026",
    featured: false,
    gradient: "",
  },
  {
    id: 6,
    category: "Enterprise",
    title: "Building a Learning Culture That Actually Sticks",
    summary:
      "Organizational psychologists studied 50 enterprise learning programs to find what separates lasting behavioral change from a training that's forgotten in 2 weeks.",
    author: "Arjun Mehta",
    initials: "AM",
    authorColor: "#00E5A0",
    readTime: "9 min read",
    date: "Feb 15, 2026",
    featured: false,
    gradient: "",
  },
  {
    id: 7,
    category: "Case Studies",
    title: "Accenture's Cloud Transition: 5,000 Engineers Reskilled in 90 Days",
    summary:
      "When Accenture needed to migrate an entire practice to cloud-native development, they turned to Reskilling OS for a sprint-style upskilling program.",
    author: "Priya Patel",
    initials: "PP",
    authorColor: "#FF6B6B",
    readTime: "11 min read",
    date: "Feb 8, 2026",
    featured: false,
    gradient: "",
  },
  {
    id: 8,
    category: "AI & Skills",
    title: "Prompting, Fine-Tuning, and RAG: The New AI Literacy Stack",
    summary:
      "Beyond ChatGPT basics — here's the technical literacy framework that enterprise teams need to actually work with AI systems, not just use them.",
    author: "Diego Reyes",
    initials: "DR",
    authorColor: "#F59E0B",
    readTime: "12 min read",
    date: "Jan 30, 2026",
    featured: false,
    gradient: "",
  },
  {
    id: 9,
    category: "Product Updates",
    title: "New: Cohort Learning & Team Leaderboards",
    summary:
      "Social learning drives 40% better retention. Our new cohort features let enterprises build team-based learning sprints with friendly competition built in.",
    author: "Emma Larsson",
    initials: "EL",
    authorColor: "#06B6D4",
    readTime: "3 min read",
    date: "Jan 22, 2026",
    featured: false,
    gradient: "",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, duration: 0.5 },
  }),
} as any;

const CATEGORY_COLORS: Record<string, string> = {
  "AI & Skills": "#00E5A0",
  Enterprise: "#4D7CFE",
  "Case Studies": "#8B5CF6",
  "Product Updates": "#F59E0B",
};

export function ResourcesPage() {
  const { theme } = useUIStore();
  const isLight = theme === "light";
  const bg = isLight ? "bg-[#F8FAFC]" : "bg-[#080810]";
  const heading = isLight ? "text-slate-900" : "text-white";
  const sub = isLight ? "text-slate-500" : "text-white/50";
  const card = isLight
    ? "bg-white border border-gray-100 shadow-sm rounded-2xl overflow-hidden"
    : "backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl overflow-hidden";

  const [activeCategory, setActiveCategory] = useState("All");

  const featured = ARTICLES[0];
  const filtered = ARTICLES.slice(1).filter(
    (a) => activeCategory === "All" || a.category === activeCategory,
  );

  function openArticle() {
    toast.info("Full article coming soon", {
      description: "We're building our full content hub. Stay tuned!",
    });
  }

  return (
    <div className={`${bg} min-h-screen`}>
      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-16 px-4">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/3 w-96 h-96 bg-[#8B5CF6]/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/3 w-64 h-64 bg-[#4D7CFE]/8 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono tracking-widest mb-6"
              style={{
                background: "rgba(139,92,246,0.12)",
                color: "#8B5CF6",
                border: "1px solid rgba(139,92,246,0.3)",
              }}
            >
              <BookOpen size={12} /> KNOWLEDGE HUB
            </span>
            <h1
              className={`text-5xl md:text-6xl font-bold mb-4 ${heading}`}
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              Insights & Resources
            </h1>
            <p className={`text-lg ${sub} max-w-xl mx-auto`}>
              Research, case studies, and expert analysis on workforce
              transformation and the future of enterprise learning.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Featured Article */}
      <section className="max-w-6xl mx-auto px-4 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          whileHover={{ y: -4 }}
          className="relative rounded-3xl overflow-hidden cursor-pointer group"
          style={{
            background: isLight
              ? "linear-gradient(135deg, #0A0F1E, #1a1a3e)"
              : "linear-gradient(135deg, #0A0F1E, #1a1a3e)",
            minHeight: 320,
          }}
          onClick={openArticle}
          data-ocid="resources.card"
        >
          {/* Gradient overlay */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(135deg, rgba(77,124,254,0.3), rgba(0,229,160,0.15))",
            }}
          />
          <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12">
            <div className="flex items-center gap-3 mb-4">
              <span
                className="text-xs font-mono px-3 py-1 rounded-full"
                style={{
                  background: `${CATEGORY_COLORS[featured.category]}25`,
                  color: CATEGORY_COLORS[featured.category],
                  border: `1px solid ${CATEGORY_COLORS[featured.category]}40`,
                }}
              >
                {featured.category}
              </span>
              <span className="text-white/40 text-xs flex items-center gap-1">
                <Clock size={11} /> {featured.readTime}
              </span>
              <span className="text-white/40 text-xs flex items-center gap-1">
                <Calendar size={11} /> {featured.date}
              </span>
              <span
                className="ml-auto text-xs font-bold px-2 py-0.5 rounded"
                style={{ background: "rgba(0,229,160,0.2)", color: "#00E5A0" }}
              >
                FEATURED
              </span>
            </div>
            <h2
              className="text-2xl md:text-4xl font-bold text-white mb-3 max-w-3xl group-hover:text-[#00E5A0] transition-colors"
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              {featured.title}
            </h2>
            <p className="text-white/60 max-w-2xl text-sm md:text-base leading-relaxed mb-4">
              {featured.summary}
            </p>
            <div className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                style={{
                  background: `${featured.authorColor}30`,
                  color: featured.authorColor,
                }}
              >
                {featured.initials}
              </div>
              <span className="text-white/70 text-sm">{featured.author}</span>
              <ExternalLink
                size={14}
                className="ml-auto text-white/40 group-hover:text-[#00E5A0] transition-colors"
              />
            </div>
          </div>
        </motion.div>
      </section>

      {/* Category Filters */}
      <section className="max-w-6xl mx-auto px-4 pb-8">
        <div className="flex flex-wrap gap-2" data-ocid="resources.tab">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className="px-4 py-2 rounded-full text-sm font-medium transition-all"
              style={{
                background:
                  activeCategory === cat
                    ? (CATEGORY_COLORS[cat] ?? "#4D7CFE")
                    : isLight
                      ? "#F1F5F9"
                      : "rgba(255,255,255,0.05)",
                color:
                  activeCategory === cat
                    ? "#080810"
                    : isLight
                      ? "#64748B"
                      : "rgba(255,255,255,0.5)",
              }}
              data-ocid="resources.tab"
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Articles Grid */}
      <section className="max-w-6xl mx-auto px-4 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((article, i) => (
            <motion.article
              key={article.id}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={i}
              variants={fadeUp}
              whileHover={{
                y: -6,
                boxShadow: isLight
                  ? "0 20px 40px rgba(0,0,0,0.1)"
                  : "0 20px 40px rgba(0,0,0,0.4), 0 0 20px rgba(77,124,254,0.1)",
              }}
              className={`${card} flex flex-col cursor-pointer group`}
              onClick={openArticle}
              data-ocid={`resources.item.${i + 1}`}
            >
              {/* Category color bar */}
              <div
                className="h-1 w-full"
                style={{
                  background: CATEGORY_COLORS[article.category] ?? "#4D7CFE",
                }}
              />
              <div className="p-6 flex flex-col gap-4 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className="text-xs font-mono px-2 py-0.5 rounded"
                    style={{
                      background: `${CATEGORY_COLORS[article.category] ?? "#4D7CFE"}20`,
                      color: CATEGORY_COLORS[article.category] ?? "#4D7CFE",
                    }}
                  >
                    <Tag size={9} className="inline mr-1" />
                    {article.category}
                  </span>
                  <span
                    className={`text-xs ${sub} ml-auto flex items-center gap-1`}
                  >
                    <Clock size={10} /> {article.readTime}
                  </span>
                </div>
                <h3
                  className={`font-bold text-lg leading-tight ${heading} group-hover:text-[#4D7CFE] transition-colors line-clamp-2`}
                  style={{ fontFamily: "Syne, sans-serif" }}
                >
                  {article.title}
                </h3>
                <p
                  className={`text-sm leading-relaxed ${sub} line-clamp-2 flex-1`}
                >
                  {article.summary}
                </p>
                <div className="flex items-center gap-2 mt-auto pt-4 border-t ${isLight ? 'border-gray-100' : 'border-white/5'}">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{
                      background: `${article.authorColor}25`,
                      color: article.authorColor,
                    }}
                  >
                    {article.initials}
                  </div>
                  <span className={`text-xs font-medium ${heading}`}>
                    {article.author}
                  </span>
                  <span
                    className={`text-xs ${sub} ml-auto flex items-center gap-1`}
                  >
                    <Calendar size={10} /> {article.date}
                  </span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20" data-ocid="resources.empty_state">
            <TrendingUp size={48} className="mx-auto mb-4 opacity-30" />
            <p className={sub}>No articles in this category yet.</p>
          </div>
        )}
      </section>
    </div>
  );
}
