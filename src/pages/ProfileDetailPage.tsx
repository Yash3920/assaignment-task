import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import type { Platform, FullUserProfile, ProfileDetailResponse } from "@/types";
import { formatFollowers, formatEngagementRate } from "@/utils/formatters";
import { loadProfileByUsername } from "@/utils/profileLoader";
import { useListStore } from "@/store/listStore";
import { getPlatformLabel } from "@/utils/dataHelpers";
import {
  ArrowLeft,
  Users,
  TrendingUp,
  Zap,
  Image,
  Heart,
  MessageSquare,
  Eye,
  ExternalLink,
} from "lucide-react";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring" as const, stiffness: 300, damping: 28 },
  },
};

function StatCard({
  label,
  value,
  icon: IconComponent,
  color,
  bgColor,
  glowColor,
  featured,
  index,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  glowColor: string;
  featured?: boolean;
  index: number;
}) {
  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 350, damping: 28 }}
      className={`glass-card rounded-2xl p-5 gradient-border ${featured ? "col-span-2 sm:col-span-1" : ""}`}
      style={{ animationDelay: `${index * 0.07}s` }}
    >
      <div className="flex items-center gap-3 mb-3">
        <div
          className={`w-9 h-9 rounded-xl ${bgColor} flex items-center justify-center`}
          style={{ boxShadow: `0 0 15px ${glowColor}` }}
        >
          <IconComponent className={`w-4 h-4 ${color}`} />
        </div>
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          {label}
        </span>
      </div>
      <div className={`font-extrabold text-slate-100 ${featured ? "text-3xl" : "text-2xl"}`}>
        {value}
      </div>
    </motion.div>
  );
}

export function ProfileDetailPage() {
  const { username } = useParams<{ username: string }>();
  const lists = useListStore((s) => s.lists);
  const selectedList = useListStore((s) => s.selectedList);
  const addToList = useListStore((s) => s.addToList);
  const removeFromList = useListStore((s) => s.removeFromList);
  const [profileData, setProfileData] = useState<ProfileDetailResponse | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [justRemoved, setJustRemoved] = useState(false);

  useEffect(() => {
    if (!username) return;
    loadProfileByUsername(username).then((data) => {
      setProfileData(data);
      setLoaded(true);
    });
  }, [username]);

  if (!username) {
    return (
      <Layout>
        <p className="text-rose-400">Invalid profile</p>
        <Link to="/" className="text-violet-400 underline">Back</Link>
      </Layout>
    );
  }

  if (!loaded) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-24">
          <div className="relative">
            <div className="w-14 h-14 rounded-full border-2 border-violet-500/30 border-t-violet-400 animate-spin" />
            <div className="absolute inset-2 rounded-full border-2 border-indigo-500/20 border-b-indigo-400 animate-spin" style={{ animationDirection: "reverse", animationDuration: "0.8s" }} />
          </div>
          <p className="text-slate-500 mt-5 text-sm font-medium">Loading profile details...</p>
        </div>
      </Layout>
    );
  }

  if (!profileData) {
    return (
      <Layout>
        <div className="max-w-md mx-auto text-center py-16">
          <div className="w-16 h-16 glass rounded-2xl flex items-center justify-center border border-rose-500/25 mx-auto mb-5">
            <span className="text-3xl">😕</span>
          </div>
          <p className="text-rose-300 font-semibold mb-5">
            Could not load profile for @{username}
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 btn-primary rounded-xl text-sm font-bold text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to search
          </Link>
        </div>
      </Layout>
    );
  }

  const user: FullUserProfile = profileData.data.user_profile;
  const platformLabel = user.type ? getPlatformLabel(user.type as Platform) : "Unknown";

  const currentList = lists[selectedList] || [];
  const isInList = currentList.some((item) => item.user_id === user.user_id);

  const handleListToggle = () => {
    const summary = {
      user_id: user.user_id,
      username: user.username,
      url: user.url,
      picture: user.picture,
      fullname: user.fullname,
      is_verified: user.is_verified,
      followers: user.followers,
      engagements: user.engagements,
      engagement_rate: user.engagement_rate,
      handle: user.handle,
      avg_views: user.avg_views,
    };

    if (isInList) {
      setJustRemoved(true);
      removeFromList(user.user_id);
      setTimeout(() => setJustRemoved(false), 400);
    } else {
      setJustAdded(true);
      addToList(summary);
      setTimeout(() => setJustAdded(false), 600);
    }
  };

  const stats = [
    {
      label: "Followers",
      value: formatFollowers(user.followers, 2),
      icon: Users,
      featured: true,
      color: "text-violet-300",
      bgColor: "bg-violet-500/15",
      glowColor: "rgba(124,58,237,0.3)",
    },
    {
      label: "Engagement Rate",
      value: formatEngagementRate(user.engagement_rate),
      icon: TrendingUp,
      featured: false,
      color: "text-emerald-300",
      bgColor: "bg-emerald-500/15",
      glowColor: "rgba(16,185,129,0.3)",
    },
    ...(user.engagements !== undefined
      ? [{
          label: "Engagements",
          value: formatFollowers(user.engagements, 1),
          icon: Zap,
          featured: false,
          color: "text-amber-300",
          bgColor: "bg-amber-500/15",
          glowColor: "rgba(245,158,11,0.3)",
        }]
      : []),
    ...(user.posts_count !== undefined
      ? [{
          label: "Posts",
          value: String(user.posts_count),
          icon: Image,
          featured: false,
          color: "text-sky-300",
          bgColor: "bg-sky-500/15",
          glowColor: "rgba(56,189,248,0.3)",
        }]
      : []),
    ...(user.avg_likes !== undefined
      ? [{
          label: "Avg Likes",
          value: formatFollowers(user.avg_likes, 1),
          icon: Heart,
          featured: false,
          color: "text-rose-300",
          bgColor: "bg-rose-500/15",
          glowColor: "rgba(244,63,94,0.3)",
        }]
      : []),
    ...(user.avg_comments !== undefined
      ? [{
          label: "Avg Comments",
          value: formatFollowers(user.avg_comments, 1),
          icon: MessageSquare,
          featured: false,
          color: "text-purple-300",
          bgColor: "bg-purple-500/15",
          glowColor: "rgba(168,85,247,0.3)",
        }]
      : []),
    ...(user.avg_views !== undefined && user.avg_views > 0
      ? [{
          label: "Avg Views",
          value: formatFollowers(user.avg_views, 1),
          icon: Eye,
          featured: false,
          color: "text-cyan-300",
          bgColor: "bg-cyan-500/15",
          glowColor: "rgba(6,182,212,0.3)",
        }]
      : []),
  ];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4">
        {/* Back button */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 glass rounded-xl text-sm font-semibold text-slate-300 hover:text-slate-100 hover:border-white/15 transition-all duration-200 mb-6 group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
            Back to search
          </Link>
        </motion.div>

        {/* Profile Hero Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className={`glass-card rounded-2xl overflow-hidden gradient-border mb-6 ${
            isInList ? "shadow-[0_0_40px_rgba(124,58,237,0.2)]" : ""
          } ${justAdded ? "animate-pulse-ring" : ""}`}
        >
          {/* Gradient banner */}
          <div className="h-28 bg-gradient-to-r from-violet-900/60 via-indigo-900/40 to-purple-900/50 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 via-transparent to-pink-600/10" />
            {/* Decorative orb */}
            <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-violet-500/10 blur-2xl" />
            <div className="absolute -bottom-4 left-1/3 w-32 h-32 rounded-full bg-indigo-500/10 blur-2xl" />
          </div>

          <div className="px-6 md:px-8 pb-8">
            <div className="flex flex-col md:flex-row gap-6 items-center md:items-start -mt-12 md:-mt-14">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className={`p-1 rounded-full transition-all duration-300 ${
                  isInList
                    ? "bg-gradient-to-br from-violet-500 to-indigo-600 shadow-[0_0_30px_rgba(124,58,237,0.5)]"
                    : "bg-gradient-to-br from-slate-700 to-slate-800"
                }`}>
                  <img
                    src={user.picture}
                    alt={`@${user.username}`}
                    className="w-24 h-24 md:w-28 md:h-28 rounded-full object-cover border-4 border-[#07080f]"
                  />
                </div>
                {isInList && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute bottom-1 right-1 w-8 h-8 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(124,58,237,0.6)] border-2 border-[#07080f]"
                  >
                    <svg width="14" height="14" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </motion.div>
                )}
              </div>

              {/* Name + Actions */}
              <div className="flex-1 text-center md:text-left pt-2 md:pt-4">
                <div className="flex flex-col md:flex-row md:items-center gap-2.5 justify-center md:justify-start mb-1">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-slate-50 flex items-center justify-center md:justify-start gap-2">
                    {user.fullname}
                    <VerifiedBadge verified={user.is_verified} />
                  </h1>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-violet-500/15 text-violet-300 border border-violet-500/25 shadow-[0_0_12px_rgba(124,58,237,0.2)] max-w-max mx-auto md:mx-0">
                    {platformLabel}
                  </span>
                </div>

                <p className="text-slate-500 font-medium text-sm mb-4">@{user.username}</p>

                {user.description && (
                  <p className="text-sm text-slate-400 leading-relaxed border-l-2 border-violet-500/40 pl-3.5 max-w-lg mb-5 text-left">
                    {user.description}
                  </p>
                )}

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 items-center justify-center md:justify-start">
                  {user.url && (
                    <motion.a
                      href={user.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.97 }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 glass rounded-xl text-sm font-semibold text-slate-300 hover:text-slate-100 hover:border-white/20 transition-all duration-200 cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      View on {platformLabel}
                    </motion.a>
                  )}

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    className={`btn-add-list inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${
                      isInList
                        ? "bg-rose-500/10 text-rose-300 border border-rose-500/25 hover:bg-rose-500/18"
                        : "btn-primary text-white"
                    } ${justRemoved ? "animate-shake" : ""}`}
                    onClick={handleListToggle}
                  >
                    {isInList ? (
                      <>
                        <svg width="13" height="13" viewBox="0 0 12 12" fill="none">
                          <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        In {selectedList} — Remove
                      </>
                    ) : (
                      <>
                        <svg width="13" height="13" viewBox="0 0 12 12" fill="none">
                          <path d="M6 2V10M2 6H10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                        </svg>
                        Add to {selectedList}
                      </>
                    )}
                  </motion.button>

                  {isInList && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-xs text-violet-300 bg-violet-500/10 px-2.5 py-1 rounded-full border border-violet-500/25 font-semibold shadow-[0_0_10px_rgba(124,58,237,0.2)]"
                    >
                      ✓ Saved
                    </motion.span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
        >
          {stats.map((stat, index) => (
            <StatCard key={stat.label} {...stat} index={index} />
          ))}
        </motion.div>
      </div>
    </Layout>
  );
}
