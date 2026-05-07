import { AlertTriangle } from "lucide-react";
import { motion } from "motion/react";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Something went wrong",
  message = "Please try again.",
  onRetry,
}: ErrorStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center min-h-[300px] gap-4 text-center"
      data-ocid="error.error_state"
    >
      <div className="w-16 h-16 rounded-full bg-plasma/10 flex items-center justify-center">
        <AlertTriangle className="w-8 h-8 text-plasma" />
      </div>
      <div>
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        <p className="text-sm text-white/50 mt-1">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 rounded-lg glass border border-neon/30 text-neon text-sm hover:bg-neon/10 transition-colors"
          data-ocid="error.primary_button"
        >
          Try Again
        </button>
      )}
    </motion.div>
  );
}
