import { useState, useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useListStore } from "@/store/listStore";
import { useUIStore } from "@/store/uiStore";
import { formatFollowers } from "@/utils/formatters";
import { Bookmark, X, CheckCircle, AlertCircle, AlertTriangle, Info, Plus, Trash2 } from "lucide-react";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

const toastIcons = {
  success: <CheckCircle className="w-4 h-4 text-emerald-400" />,
  error: <AlertCircle className="w-4 h-4 text-rose-400" />,
  warning: <AlertTriangle className="w-4 h-4 text-amber-400" />,
  info: <Info className="w-4 h-4 text-sky-400" />,
};

const toastStyles = {
  success: "border-emerald-500/30 bg-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.15)]",
  error: "border-rose-500/30 bg-rose-500/10 shadow-[0_0_20px_rgba(244,63,94,0.15)]",
  warning: "border-amber-500/30 bg-amber-500/10 shadow-[0_0_20px_rgba(245,158,11,0.15)]",
  info: "border-sky-500/30 bg-sky-500/10 shadow-[0_0_20px_rgba(56,189,248,0.15)]",
};

export function Layout({ children, title }: LayoutProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const lists = useListStore((s) => s.lists);
  const selectedList = useListStore((s) => s.selectedList);
  const setSelectedList = useListStore((s) => s.setSelectedList);
  const createList = useListStore((s) => s.createList);
  const deleteList = useListStore((s) => s.deleteList);
  const removeFromList = useListStore((s) => s.removeFromList);
  const clearList = useListStore((s) => s.clearList);

  const toasts = useUIStore((s) => s.toasts);
  const removeToast = useUIStore((s) => s.removeToast);

  const activeListProfiles = lists[selectedList] || [];
  const count = activeListProfiles.length;


  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setIsOpen(false); setShowClearConfirm(false); }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    if (createList(newListName)) setNewListName("");
  };

  const handleClearAll = () => { clearList(); setShowClearConfirm(false); };

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* ── Header ── */}
      <header className="sticky top-0 glass-header z-30 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-[0_0_15px_rgba(124,58,237,0.5)] group-hover:shadow-[0_0_25px_rgba(124,58,237,0.7)] transition-all duration-300">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <span className="text-lg font-extrabold gradient-text tracking-tight">
              InfluenceHub
            </span>
          </Link>

          {/* List Button */}
          <motion.button
            type="button"
            onClick={() => setIsOpen(true)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2.5 px-4 py-2 glass rounded-xl cursor-pointer hover:border-violet-500/30 transition-colors duration-200"
            aria-label="Open list panel"
          >
            <Bookmark className="w-4 h-4 text-violet-400" />
            <span className="hidden sm:inline text-sm font-semibold text-slate-300">
              {selectedList}
            </span>
            <motion.span
              key={count}
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-2 py-0.5 rounded-full text-xs font-bold font-mono min-w-[1.5rem] text-center shadow-[0_0_10px_rgba(124,58,237,0.5)]"
            >
              {count}
            </motion.span>
          </motion.button>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-8">
        {title && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mb-6"
          >
            <h1 className="text-4xl font-extrabold gradient-text tracking-tight">{title}</h1>
          </motion.div>
        )}
        {children}
      </main>

      {/* ── Footer ── */}
      <footer className="glass border-t border-white/5 py-5 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} InfluenceHub — All rights reserved.
      </footer>

      {/* ── Overlay ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            onClick={() => { setIsOpen(false); setShowClearConfirm(false); }}
          />
        )}
      </AnimatePresence>

      {/* ── Slide-out Drawer ── */}
      <motion.div
        initial={false}
        animate={{ x: isOpen ? 0 : "100%" }}
        transition={{ type: "spring", stiffness: 320, damping: 35 }}
        className="fixed top-0 right-0 h-full w-full max-w-md glass-drawer z-50 flex flex-col"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-violet-500/20 border border-violet-500/30 flex items-center justify-center">
              <Bookmark className="w-3.5 h-3.5 text-violet-400" />
            </div>
            My Lists
          </h3>
          <motion.button
            type="button"
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => { setIsOpen(false); setShowClearConfirm(false); }}
            className="w-8 h-8 flex items-center justify-center glass rounded-lg text-slate-400 hover:text-slate-200 cursor-pointer transition-colors duration-200"
            aria-label="Close panel"
          >
            <X className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">

          {/* List Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Active List
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <select
                  value={selectedList}
                  onChange={(e) => { setSelectedList(e.target.value); setShowClearConfirm(false); }}
                  className="w-full glass-select rounded-xl px-3 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-violet-500/50 cursor-pointer"
                >
                  {Object.keys(lists).map((name) => (
                    <option key={name} value={name} className="bg-slate-900">
                      {name} ({lists[name]?.length || 0})
                    </option>
                  ))}
                </select>
              </div>
              {selectedList !== "My List" && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => deleteList(selectedList)}
                  className="px-3 btn-danger rounded-xl text-sm transition-all duration-200 cursor-pointer"
                  title="Delete active list"
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              )}
            </div>
          </div>

          {/* Create New List */}
          <div className="border-b border-white/5 pb-6">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Create New List
            </label>
            <form onSubmit={handleCreateList} className="flex gap-2">
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="List name..."
                className="flex-1 glass-input rounded-xl px-3.5 py-2.5 text-sm"
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-1.5 px-4 py-2.5 btn-primary rounded-xl text-sm font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Create
              </motion.button>
            </form>
          </div>

          {/* Influencer Items */}
          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Influencers ({count})
              </label>
              {count > 0 && !showClearConfirm && (
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(true)}
                  className="text-xs text-slate-500 hover:text-rose-400 font-semibold transition-colors duration-200 cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>

            {/* Clear Confirm */}
            <AnimatePresence>
              {showClearConfirm && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -8 }}
                  className="mb-4 p-4 glass rounded-xl border border-rose-500/25 bg-rose-500/5"
                >
                  <p className="text-sm font-semibold text-rose-300 mb-3">
                    Remove all {count} influencer{count !== 1 ? "s" : ""} from "{selectedList}"?
                  </p>
                  <div className="flex gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={handleClearAll}
                      className="flex-1 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg transition-colors duration-200 cursor-pointer"
                    >
                      Yes, clear all
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setShowClearConfirm(false)}
                      className="flex-1 px-3 py-1.5 glass text-slate-300 text-xs font-bold rounded-lg hover:border-white/20 transition-colors duration-200 cursor-pointer"
                    >
                      Cancel
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Profile Items */}
            {count === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 flex flex-col items-center justify-center py-12 text-center"
              >
                <div className="w-16 h-16 glass rounded-2xl flex items-center justify-center mb-4 border border-violet-500/20">
                  <Bookmark className="w-7 h-7 text-violet-400/50" />
                </div>
                <p className="font-semibold text-sm text-slate-400">This list is empty</p>
                <p className="text-xs text-slate-600 mt-1.5 max-w-[220px] leading-relaxed">
                  Add creators by clicking the{" "}
                  <strong className="text-violet-400">+ Add</strong> button on search cards or profile pages.
                </p>
              </motion.div>
            ) : (
              <div className="flex flex-col gap-2.5">
                <AnimatePresence initial={false}>
                  {activeListProfiles.map((profile) => (
                    <motion.div
                      key={profile.user_id}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 28 }}
                      className="flex items-center gap-3 p-3 glass rounded-xl hover:border-violet-500/25 transition-colors duration-200"
                    >
                      <Link
                        to={`/profile/${profile.username}`}
                        onClick={() => setIsOpen(false)}
                        className="flex-shrink-0"
                      >
                        <img
                          src={profile.picture}
                          alt={`@${profile.username}`}
                          className="w-9 h-9 rounded-full object-cover border border-white/10 hover:border-violet-500/50 transition-colors duration-200"
                        />
                      </Link>
                      <div className="flex-1 min-w-0 text-left">
                        <Link
                          to={`/profile/${profile.username}`}
                          onClick={() => setIsOpen(false)}
                          className="font-bold text-sm text-slate-200 hover:text-violet-300 block truncate transition-colors duration-200"
                        >
                          @{profile.username}
                        </Link>
                        <div className="text-xs text-slate-500 font-medium">
                          {formatFollowers(profile.followers)} followers
                        </div>
                      </div>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => removeFromList(profile.user_id)}
                        className="flex-shrink-0 w-7 h-7 flex items-center justify-center text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all duration-200 cursor-pointer"
                        aria-label={`Remove @${profile.username} from list`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </motion.button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* ── Toast Notifications ── */}
      <div className="fixed bottom-5 right-5 z-[999] flex flex-col gap-2.5 pointer-events-none max-w-sm w-full px-4">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 350, damping: 30 }}
              className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl glass border text-sm font-semibold backdrop-blur-xl ${toastStyles[toast.type ?? "info"]}`}
              role="alert"
            >
              <span className="flex items-center gap-2.5">
                {toastIcons[toast.type ?? "info"]}
                <span className="flex-1 text-slate-200">{toast.message}</span>
              </span>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="text-slate-500 hover:text-slate-300 transition p-1 hover:bg-white/5 rounded flex-shrink-0 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
