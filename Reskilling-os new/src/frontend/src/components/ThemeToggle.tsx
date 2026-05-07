import { Moon, Sun } from "lucide-react";
import { motion } from "motion/react";
import { useUIStore } from "../store/uiStore";

export function ThemeToggle() {
  const { theme, toggleTheme } = useUIStore();
  return (
    <motion.button
      onClick={toggleTheme}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      className="w-9 h-9 rounded-lg glass flex items-center justify-center text-white/70 hover:text-neon transition-colors"
      aria-label="Toggle theme"
      data-ocid="theme.toggle"
    >
      <motion.div
        key={theme}
        initial={{ rotate: -90, opacity: 0 }}
        animate={{ rotate: 0, opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        {theme === "dark" ? (
          <Sun className="w-4 h-4" />
        ) : (
          <Moon className="w-4 h-4" />
        )}
      </motion.div>
    </motion.button>
  );
}
