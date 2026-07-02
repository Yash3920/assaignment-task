import { motion, AnimatePresence } from "framer-motion";
import type { Platform, UserProfileSummary } from "@/types";
import { ProfileCard } from "./ProfileCard";
import { useSearchStore } from "@/store/searchStore";

interface ProfileListProps {
  profiles: UserProfileSummary[];
  platform: Platform;
  searchQuery: string;
}

function ProfileCardSkeleton() {
  return (
    <div className="glass-card rounded-2xl p-5 flex flex-col items-center text-center">
      <div className="relative mb-4">
        <div className="w-16 h-16 rounded-full animate-skeleton" />
      </div>
      <div className="h-4 animate-skeleton rounded-lg w-2/3 mb-2" />
      <div className="h-3 animate-skeleton rounded-lg w-1/2 mb-4" />
      <div className="h-5 animate-skeleton rounded-full w-24 mb-5" />
      <div className="flex gap-3 w-full justify-center mb-5 mt-2">
        <div className="h-9 animate-skeleton rounded-xl w-20" />
        <div className="h-9 animate-skeleton rounded-xl w-20" />
      </div>
      <div className="w-full flex justify-between items-center mt-auto pt-4 border-t border-white/5">
        <div className="h-5 animate-skeleton rounded-full w-20" />
        <div className="h-8 animate-skeleton rounded-xl w-16" />
      </div>
    </div>
  );
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.05,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring" as const, stiffness: 300, damping: 26 },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    y: -10,
    transition: { duration: 0.2 },
  },
};

export function ProfileList({ profiles, platform, searchQuery }: ProfileListProps) {
  const isLoading = useSearchStore((s) => s.isLoading);

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 w-full"
      >
        {Array.from({ length: 8 }).map((_, idx) => (
          <ProfileCardSkeleton key={idx} />
        ))}
      </motion.div>
    );
  }

  if (profiles.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md mx-auto flex flex-col items-center justify-center py-20 text-center"
      >
        <div className="w-20 h-20 glass rounded-2xl flex items-center justify-center border border-violet-500/20 mb-5 shadow-[0_0_30px_rgba(124,58,237,0.15)]">
          <span className="text-4xl select-none">🔍</span>
        </div>
        <h3 className="font-extrabold text-lg text-slate-200 mb-2">
          No creators found
        </h3>
        <p className="text-sm text-slate-500 max-w-[260px] leading-relaxed">
          Double-check your spelling or toggle the platform filter to explore other channels.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      key={`${platform}-${searchQuery}`}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 w-full"
    >
      <AnimatePresence mode="popLayout">
        {profiles.map((profile) => (
          <motion.div
            key={profile.user_id}
            variants={cardVariants}
            layout
            exit="exit"
          >
            <ProfileCard
              profile={profile}
              platform={platform}
              searchQuery={searchQuery}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
