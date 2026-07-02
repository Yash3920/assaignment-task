import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import type { Platform, UserProfileSummary } from "@/types";
import { VerifiedBadge } from "./VerifiedBadge";
import { formatFollowers } from "@/utils/formatters";
import { useListStore } from "@/store/listStore";

interface ProfileCardProps {
  profile: UserProfileSummary;
  platform: Platform;
  searchQuery: string;
}

function getFollowerTier(followers: number) {
  if (followers >= 10000000) {
    return {
      label: "Celebrity",
      style: "text-amber-300 border-amber-500/30 bg-amber-500/10",
      glow: "rgba(245,158,11,0.3)",
    };
  }
  if (followers >= 1000000) {
    return {
      label: "Mega Creator",
      style: "text-violet-300 border-violet-500/30 bg-violet-500/10",
      glow: "rgba(124,58,237,0.3)",
    };
  }
  if (followers >= 100000) {
    return {
      label: "Macro Creator",
      style: "text-indigo-300 border-indigo-500/30 bg-indigo-500/10",
      glow: "rgba(99,102,241,0.3)",
    };
  }
  return {
    label: "Micro Creator",
    style: "text-teal-300 border-teal-500/30 bg-teal-500/10",
    glow: "rgba(20,184,166,0.3)",
  };
}

function PlatformPill({ platform }: { platform: Platform }) {
  if (platform === "instagram") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-purple-600/10 text-rose-300 border border-rose-500/20">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
        </svg>
        Instagram
      </span>
    );
  }
  if (platform === "youtube") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-300 border border-red-500/20">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
          <path d="M23 7s-.3-1.9-1.2-2.7c-1.1-1.2-2.4-1.2-3-1.3C16.2 2.9 12 2.9 12 2.9s-4.2 0-6.8.2c-.6.1-1.9.1-3 1.3C1.3 5.2 1 7 1 7S.7 9.1.7 11.3v2c0 2.1.3 4.3.3 4.3s.3 1.9 1.2 2.7c1.1 1.2 2.6 1.1 3.3 1.2C7.5 21.7 12 21.8 12 21.8s4.2 0 6.8-.3c.6-.1 1.9-.1 3-1.3.9-.8 1.2-2.7 1.2-2.7s.3-2.1.3-4.3v-2C23.3 9.1 23 7 23 7zM9.7 15.5V8.3l8.1 3.6-8.1 3.6z"/>
        </svg>
        YouTube
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-white/5 text-slate-300 border border-white/10">
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18V5l12-2v13"/>
        <circle cx="6" cy="18" r="3"/>
        <circle cx="18" cy="16" r="3"/>
      </svg>
      TikTok
    </span>
  );
}

export function ProfileCard({ profile, platform, searchQuery }: ProfileCardProps) {
  const navigate = useNavigate();
  const lists = useListStore((s) => s.lists);
  const selectedList = useListStore((s) => s.selectedList);
  const addToList = useListStore((s) => s.addToList);
  const removeFromList = useListStore((s) => s.removeFromList);

  const [justAdded, setJustAdded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const currentList = lists[selectedList] || [];
  const isInList = currentList.some((item) => item.user_id === profile.user_id);

  const handleClick = () => navigate(`/profile/${profile.username}`);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleClick(); }
  };

  const handleListToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isInList) {
      removeFromList(profile.user_id);
    } else {
      setJustAdded(true);
      addToList(profile);
      setTimeout(() => setJustAdded(false), 600);
    }
  };

  const tier = getFollowerTier(profile.followers);
  const initials = profile.fullname
    ? profile.fullname.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : profile.username.slice(0, 2).toUpperCase();

  return (
    <motion.div
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      whileHover={{ y: -6, scale: 1.015 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 350, damping: 25 }}
      className={`relative glass-card rounded-2xl p-5 flex flex-col items-center text-center cursor-pointer select-none focus:outline-none gradient-border ${
        isInList ? "border-violet-500/40 shadow-[0_0_25px_rgba(124,58,237,0.2)]" : ""
      }`}
      data-search={searchQuery}
      aria-label={`View creator profile for @${profile.username}`}
    >
      {/* Top gradient bar */}
      <div className="absolute top-0 inset-x-0 h-20 rounded-t-2xl bg-gradient-to-b from-violet-900/20 to-transparent pointer-events-none" />

      {/* Avatar */}
      <div className="relative mb-4 z-10">
        <div
          className={`p-1 rounded-full transition-all duration-300 ${
            isInList
              ? "bg-gradient-to-br from-violet-500 to-indigo-600 shadow-[0_0_20px_rgba(124,58,237,0.5)]"
              : "bg-gradient-to-br from-slate-700/50 to-slate-800/50"
          }`}
        >
          {imgError ? (
            <div className="w-16 h-16 rounded-full flex items-center justify-center bg-gradient-to-br from-violet-600 to-indigo-600 text-white font-black text-lg select-none">
              {initials}
            </div>
          ) : (
            <img
              src={profile.picture}
              alt={`@${profile.username}`}
              onError={() => setImgError(true)}
              className="w-16 h-16 rounded-full object-cover"
            />
          )}
        </div>

        {/* In-list checkmark */}
        {isInList && (
          <motion.div
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            className="absolute -bottom-0.5 -right-0.5 w-6 h-6 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-full flex items-center justify-center shadow-[0_0_12px_rgba(124,58,237,0.6)] border-2 border-[#07080f]"
          >
            <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
              <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 w-full z-10">
        <div className="font-extrabold text-slate-100 flex items-center justify-center gap-1.5 text-sm">
          <span className="truncate max-w-[160px]">{profile.fullname}</span>
          <VerifiedBadge verified={profile.is_verified} />
        </div>
        <div className="text-xs font-medium text-slate-500 mt-0.5 truncate max-w-[180px]">
          @{profile.username}
        </div>

        {/* Tier Badge */}
        <div className="mt-3">
          <span
            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${tier.style}`}
            style={{ boxShadow: `0 0 10px ${tier.glow}` }}
          >
            {tier.label}
          </span>
        </div>

        {/* Stats */}
        <div className="flex gap-2 w-full justify-center mt-4 pt-4 border-t border-white/5">
          <div className="flex-1 text-center">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Followers</div>
            <div className="text-sm font-black text-slate-100 mt-0.5">
              {formatFollowers(profile.followers)}
            </div>
          </div>
          {profile.engagement_rate !== undefined && (
            <div className="flex-1 text-center border-l border-white/5">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Engagement</div>
              <div className="text-sm font-black text-violet-300 mt-0.5">
                {(profile.engagement_rate * 100).toFixed(1)}%
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="w-full flex justify-between items-center mt-5 pt-3 border-t border-white/5 z-10">
        <PlatformPill platform={platform} />

        <motion.button
          type="button"
          onClick={handleListToggle}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          className={`btn-add-list px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all duration-200 cursor-pointer ${
            isInList
              ? "bg-rose-500/10 text-rose-300 border border-rose-500/25 hover:bg-rose-500/20"
              : "btn-primary"
          } ${justAdded ? "animate-pulse-ring" : ""}`}
          aria-label={isInList ? `Remove @${profile.username} from ${selectedList}` : `Add @${profile.username} to ${selectedList}`}
        >
          {isInList ? "Remove" : "+ Add"}
        </motion.button>
      </div>
    </motion.div>
  );
}
