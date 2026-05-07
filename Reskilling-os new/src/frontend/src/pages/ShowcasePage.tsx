import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Cpu, Shield, Zap } from "lucide-react";
import { motion } from "motion/react";
import { GlowOrb } from "../components/GlowOrb";
import { ParticleField } from "../components/ParticleField";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <span className="w-1 h-6 rounded-full bg-neon" />
      <h2 className="font-syne font-bold text-lg tracking-[0.15em] text-white">
        {children}
      </h2>
    </div>
  );
}

export function ShowcasePage() {
  return (
    <div className="relative min-h-screen font-dmSans pt-28 pb-20">
      <ParticleField />
      <GlowOrb
        color="#4D7CFE"
        size={400}
        x="80%"
        y="20%"
        blur={100}
        opacity={0.1}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 space-y-12">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="font-syne font-extrabold text-4xl text-white tracking-tight mb-2">
            COMPONENT <span className="text-gradient-hero">SHOWCASE</span>
          </h1>
          <p className="text-[#A9B3CC] text-sm">
            Explore the full design system and component library.
          </p>
        </motion.div>

        {/* Typography */}
        <section className="glass rounded-2xl p-8">
          <SectionLabel>TYPOGRAPHY</SectionLabel>
          <div className="space-y-3">
            <p className="font-syne text-5xl font-extrabold text-gradient-hero">
              HERO HEADING
            </p>
            <p className="font-syne text-3xl font-bold text-white">
              Section Heading
            </p>
            <p className="font-syne text-xl font-bold text-[#EAF0FF]">
              Subsection Title
            </p>
            <p className="font-dmSans text-base text-[#A9B3CC]">
              Body text — DM Sans regular. Used for paragraphs, labels, and UI
              copy throughout the interface.
            </p>
            <p className="font-mono text-sm text-neon">
              {"const neuralNet = await ASTRA.init(); "}
              {"// JetBrains Mono"}
            </p>
          </div>
        </section>

        {/* Colors */}
        <section className="glass rounded-2xl p-8">
          <SectionLabel>COLOR PALETTE</SectionLabel>
          <div className="flex flex-wrap gap-3">
            {[
              { name: "Neon", color: "#00E5A0" },
              { name: "Electric", color: "#4D7CFE" },
              { name: "Violet", color: "#8B5CF6" },
              { name: "Plasma", color: "#FF6B6B" },
              { name: "Ink", color: "#080810", border: true },
              { name: "Deep", color: "#0D0D1F", border: true },
              { name: "Card", color: "#16162A", border: true },
              { name: "Text", color: "#EAF0FF", border: true },
            ].map((c) => (
              <div key={c.name} className="text-center">
                <div
                  className="w-14 h-14 rounded-xl mb-2"
                  style={{
                    backgroundColor: c.color,
                    border: c.border
                      ? "1px solid rgba(255,255,255,0.15)"
                      : "none",
                    boxShadow: `0 0 12px ${c.color}50`,
                  }}
                />
                <p className="text-xs text-[#A9B3CC]">{c.name}</p>
                <p className="text-xs font-mono text-[#A9B3CC]/50">{c.color}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Buttons */}
        <section className="glass rounded-2xl p-8">
          <SectionLabel>BUTTONS &amp; INTERACTIONS</SectionLabel>
          <div className="flex flex-wrap gap-4 items-center">
            <motion.button
              type="button"
              data-cursor="button"
              data-ocid="showcase.primary_button"
              className="px-6 py-2.5 rounded-full bg-neon text-ink font-syne font-bold text-sm tracking-widest glow-neon focus:outline-none focus:ring-2 focus:ring-neon/60"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
            >
              PRIMARY
            </motion.button>
            <motion.button
              type="button"
              data-cursor="button"
              data-ocid="showcase.secondary_button"
              className="px-6 py-2.5 rounded-full border border-electric/50 text-[#EAF0FF] font-syne font-bold text-sm tracking-widest hover:border-electric hover:bg-electric/10 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
            >
              SECONDARY
            </motion.button>
            <motion.button
              type="button"
              data-cursor="button"
              data-ocid="showcase.delete_button"
              className="px-6 py-2.5 rounded-full border border-plasma/40 text-plasma font-syne font-bold text-sm tracking-widest hover:bg-plasma/10 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
            >
              DESTRUCTIVE
            </motion.button>
            <button
              type="button"
              className="px-6 py-2.5 rounded-full bg-white/5 border border-white/10 text-[#A9B3CC] font-syne text-sm tracking-widest hover:bg-white/10 transition-all"
              data-ocid="showcase.button"
            >
              GHOST
            </button>
          </div>
        </section>

        {/* Glass cards */}
        <section className="glass rounded-2xl p-8">
          <SectionLabel>GLASS CARDS</SectionLabel>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                icon: Cpu,
                title: "Neural Core",
                desc: "High-performance inference at the edge.",
                color: "#00E5A0",
                badge: "Active",
              },
              {
                icon: Zap,
                title: "Fast Sync",
                desc: "Real-time synchronization across nodes.",
                color: "#4D7CFE",
                badge: "Beta",
              },
              {
                icon: Shield,
                title: "Zero Trust",
                desc: "On-chain cryptographic verification.",
                color: "#8B5CF6",
                badge: "Stable",
              },
            ].map((c, i) => (
              <motion.div
                key={c.title}
                data-ocid={`showcase.item.${i + 1}`}
                className="glass rounded-xl p-5 card-hover"
                whileHover={{ y: -4 }}
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
                  style={{
                    backgroundColor: `${c.color}15`,
                    border: `1px solid ${c.color}30`,
                  }}
                >
                  <c.icon size={18} style={{ color: c.color }} />
                </div>
                <div className="flex items-center justify-between mb-1.5">
                  <h4 className="font-syne font-bold text-sm text-white">
                    {c.title}
                  </h4>
                  <Badge
                    className="text-xs font-mono"
                    style={{
                      color: c.color,
                      backgroundColor: `${c.color}15`,
                      border: `1px solid ${c.color}30`,
                    }}
                  >
                    {c.badge}
                  </Badge>
                </div>
                <p className="text-xs text-[#A9B3CC]">{c.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* GlowOrb playground */}
        <section className="glass rounded-2xl p-8">
          <SectionLabel>GLOW ORB COMPONENT</SectionLabel>
          <div className="relative h-48 overflow-hidden rounded-xl bg-black/30">
            <GlowOrb
              color="#00E5A0"
              size={200}
              x="20%"
              y="50%"
              blur={60}
              opacity={0.5}
            />
            <GlowOrb
              color="#4D7CFE"
              size={180}
              x="55%"
              y="30%"
              blur={50}
              opacity={0.5}
            />
            <GlowOrb
              color="#8B5CF6"
              size={160}
              x="80%"
              y="70%"
              blur={50}
              opacity={0.5}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="font-syne text-xs tracking-widest text-white/50">
                RADIAL GRADIENT AMBIENT LIGHTS
              </p>
            </div>
          </div>
        </section>

        {/* Controls */}
        <section className="glass rounded-2xl p-8">
          <SectionLabel>CONTROLS &amp; PROGRESS</SectionLabel>
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#EAF0FF]">Neural Sync</span>
              <Switch data-ocid="showcase.switch" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#EAF0FF]">Edge Inference</span>
              <Switch data-ocid="showcase.toggle" />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#A9B3CC]/70">
                <span>Processing Load</span>
                <span className="text-neon">73%</span>
              </div>
              <Progress value={73} className="h-1.5" />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#A9B3CC]/70">
                <span>Memory Usage</span>
                <span className="text-electric">45%</span>
              </div>
              <Progress value={45} className="h-1.5" />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
