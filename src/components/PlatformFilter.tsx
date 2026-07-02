import { motion } from "framer-motion";
import { PLATFORMS, getPlatformLabel } from "@/utils/dataHelpers";
import { useSearchStore } from "@/store/searchStore";
import { Search, X } from "lucide-react";

export function PlatformFilter() {
  const platform = useSearchStore((s) => s.platform);
  const query = useSearchStore((s) => s.query);
  const setPlatform = useSearchStore((s) => s.setPlatform);
  const setQuery = useSearchStore((s) => s.setQuery);

  return (
    <div className="mb-8 flex flex-col items-center gap-5">
      {/* Platform Tabs */}
      <div className="flex p-1.5 glass rounded-2xl gap-1 w-full max-w-lg border border-white/5">
        {PLATFORMS.map((p) => {
          const isActive = platform === p;
          return (
            <button
              key={p}
              type="button"
              onClick={() => setPlatform(p)}
              className="relative flex-1 py-2.5 text-sm font-extrabold rounded-xl transition-all duration-200 cursor-pointer"
            >
              {/* Animated active pill */}
              {isActive && (
                <motion.span
                  layoutId="platform-active"
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 shadow-[0_0_20px_rgba(124,58,237,0.45)]"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span
                className={`relative z-10 transition-colors duration-200 ${
                  isActive
                    ? "text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {getPlatformLabel(p)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search Input */}
      <motion.div
        className="relative w-full max-w-lg"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="w-4 h-4 text-slate-500" />
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search creators by username or name..."
          className="w-full pl-11 pr-10 py-3.5 glass-input rounded-2xl text-sm font-medium"
        />
        {query && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            onClick={() => setQuery("")}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-slate-200 cursor-pointer transition-colors duration-200"
            aria-label="Clear search query"
          >
            <X className="w-4 h-4" />
          </motion.button>
        )}
      </motion.div>
    </div>
  );
}
