import { motion } from "framer-motion";

interface VerifiedBadgeProps {
  verified?: boolean;
}

export function VerifiedBadge({ verified }: VerifiedBadgeProps) {
  if (!verified) return null;

  return (
    <motion.span
      initial={{ scale: 0, rotate: -20 }}
      animate={{ scale: 1, rotate: 0 }}
      whileHover={{ scale: 1.2 }}
      transition={{ type: "spring", stiffness: 400, damping: 18 }}
      title="Verified"
      className="inline-flex items-center justify-center flex-shrink-0 glow-verified"
      aria-label="Verified account"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="verified-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>
        </defs>
        <path
          d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-.186 1.32 3.745 3.745 0 0 1-4.684 2.229 3.745 3.745 0 0 1-3.297 1.148 3.745 3.745 0 0 1-2.957-1.98 3.745 3.745 0 0 1-4.685-2.228 3.745 3.745 0 0 1-.186-1.321A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 .186-1.32 3.745 3.745 0 0 1 4.684-2.229 3.745 3.745 0 0 1 3.298-1.148 3.745 3.745 0 0 1 2.957 1.98 3.745 3.745 0 0 1 4.685 2.228 3.745 3.745 0 0 1 .185 1.321A3.745 3.745 0 0 1 21 12Z"
          stroke="url(#verified-grad)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="rgba(124,58,237,0.15)"
        />
      </svg>
    </motion.span>
  );
}
