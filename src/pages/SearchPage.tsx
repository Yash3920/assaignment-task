import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { PlatformFilter } from "@/components/PlatformFilter";
import { ProfileList } from "@/components/ProfileList";
import { useSearchStore } from "@/store/searchStore";

export function SearchPage() {
  const platform = useSearchStore((s) => s.platform);
  const filteredProfiles = useSearchStore((s) => s.filteredProfiles);
  const query = useSearchStore((s) => s.query);

  return (
    <Layout title="Find Influencers">
      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="text-slate-500 mb-8 text-sm text-center"
      >
        Discover top creators across every social platform
      </motion.p>

      <PlatformFilter />

      <motion.div
        key={`${platform}-${query}-${filteredProfiles.length}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="flex items-center gap-3 mb-5"
      >
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Showing</span>
        <span className="px-2 py-0.5 rounded-md bg-violet-500/15 border border-violet-500/25 text-violet-300 text-xs font-bold">
          {filteredProfiles.length} creators
        </span>
      </motion.div>

      <ProfileList
        profiles={filteredProfiles}
        platform={platform}
        searchQuery={query}
      />
    </Layout>
  );
}
