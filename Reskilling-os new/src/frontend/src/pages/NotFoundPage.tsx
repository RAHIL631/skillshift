import { useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { GlowOrb } from "../components/GlowOrb";
import { PageTransition } from "../components/PageTransition";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <PageTransition>
      <div className="min-h-screen relative flex flex-col items-center justify-center overflow-hidden">
        {/* Background orbs */}
        <GlowOrb color="#00E5A0" size={400} opacity={0.06} x="-5%" y="-10%" />
        <GlowOrb color="#4D7CFE" size={350} opacity={0.06} x="105%" y="110%" />

        {/* Floating particles */}
        {Array.from({ length: 30 }, (_, i) => i).map((i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              backgroundColor: ["#00E5A0", "#4D7CFE", "#8B5CF6"][
                Math.floor(Math.random() * 3)
              ],
              opacity: 0.4,
            }}
            animate={{
              y: [-10, 10],
              opacity: [0.2, 0.6, 0.2],
            }}
            transition={{
              duration: 3 + Math.random() * 4,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
              delay: Math.random() * 3,
            }}
          />
        ))}

        {/* 404 text */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center space-y-4 z-10 px-4"
        >
          <motion.h1
            className="font-syne font-bold text-gradient-hero"
            style={{ fontSize: "clamp(6rem, 20vw, 14rem)", lineHeight: 1 }}
            animate={{
              textShadow: [
                "0 0 20px rgba(0,229,160,0.3)",
                "0 0 60px rgba(0,229,160,0.6), 0 0 80px rgba(77,124,254,0.4)",
                "0 0 20px rgba(0,229,160,0.3)",
              ],
            }}
            transition={{ duration: 2.5, repeat: Number.POSITIVE_INFINITY }}
          >
            404
          </motion.h1>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="font-syne text-2xl md:text-3xl font-bold text-white"
          >
            Lost in the void
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.5 }}
            className="text-white/50 text-base max-w-sm mx-auto"
          >
            This page doesn&apos;t exist in our universe. It may have been
            moved, deleted, or never existed.
          </motion.p>

          <motion.button
            type="button"
            onClick={() => navigate({ to: "/" })}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            className="mt-4 inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-syne font-bold text-sm tracking-widest text-ink transition-all"
            style={{
              background: "linear-gradient(135deg, #00E5A0 0%, #4D7CFE 100%)",
              boxShadow: "0 0 30px rgba(0,229,160,0.3)",
            }}
            data-ocid="not_found.primary_button"
          >
            Return Home
          </motion.button>
        </motion.div>
      </div>
    </PageTransition>
  );
}
