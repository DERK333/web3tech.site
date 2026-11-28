import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, CloudUpload, Check, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import BlogCard from "@/components/blog/BlogCard";
import CategoryFilter from "@/components/blog/CategoryFilter";
import TagCloud from "@/components/blog/TagCloud";
import NewsletterWidget from "@/components/blog/NewsletterWidget";
import { BLOG_POSTS, CATEGORIES } from "@/lib/blogData";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import MobileDrawerSelect from "@/components/ui/MobileDrawerSelect";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import PullToRefreshIndicator from "@/components/blog/PullToRefreshIndicator";

export default function Blog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [activeTag, setActiveTag] = useState(searchParams.get("tag"));
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Keep the active tag reflected in the URL so tag links are shareable.
  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    if (activeTag) next.set("tag", activeTag);
    else next.delete("tag");
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTag]);

  const onRefresh = useCallback(() => new Promise((res) => setTimeout(res, 800)), []);
  const { pulling, refreshing } = usePullToRefresh(onRefresh);

  const { user } = useAuth();
  const [backupState, setBackupState] = useState("idle"); // idle | running | done | error
  const [backupMsg, setBackupMsg] = useState("");

  const runDriveBackup = useCallback(async (silent = false) => {
    if (!silent) setBackupState("running");
    try {
      const res = await base44.functions.invoke("backupBlogToDrive", {
        posts: BLOG_POSTS.map((p) => ({
          slug: p.slug,
          title: p.title,
          excerpt: p.excerpt,
          date: p.date,
          author: p.author,
          category: p.category,
          tags: p.tags,
          image: p.image,
          content: p.content,
        })),
      });
      setBackupMsg(`Backed up ${res.data?.posts ?? BLOG_POSTS.length} posts with full content.`);
      setBackupState("done");
      try {
        localStorage.setItem("lastDriveBackup", new Date().toISOString().slice(0, 10));
      } catch {}
    } catch (e) {
      setBackupMsg(e?.message || "Backup failed");
      setBackupState("error");
    }
  }, []);

  // Auto-trigger a full-content backup once per day for the admin.
  useEffect(() => {
    if (!user || user.role !== "admin") return;
    try {
      const last = localStorage.getItem("lastDriveBackup");
      const today = new Date().toISOString().slice(0, 10);
      if (last !== today) runDriveBackup(true);
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const filteredPosts = useMemo(() => {
    let posts = [...BLOG_POSTS].sort((a, b) => new Date(b.date) - new Date(a.date));

    if (activeCategory !== "All") {
      posts = posts.filter((p) => p.category === activeCategory);
    }

    if (activeTag) {
      posts = posts.filter((p) => p.tags?.includes(activeTag));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.category.toLowerCase().includes(q) ||
          (p.content || "").toLowerCase().includes(q)
      );
    }

    return posts;
  }, [activeCategory, searchQuery, activeTag]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <PullToRefreshIndicator pulling={pulling} refreshing={refreshing} />
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <h1 className="font-heading font-black text-3xl sm:text-4xl text-foreground mb-2">Blog</h1>
        <p className="text-muted-foreground">
          All articles on Web3, blockchain, cybersecurity, Linux, and software tools.
        </p>
      </motion.div>

      {user?.role === "admin" && (
        <div className="mb-6 flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => runDriveBackup(false)}
            disabled={backupState === "running"}
            className="gap-2"
          >
            {backupState === "running" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : backupState === "done" ? (
              <Check className="w-4 h-4 text-primary" />
            ) : (
              <CloudUpload className="w-4 h-4" />
            )}
            {backupState === "running" ? "Backing up..." : "Back up to Drive"}
          </Button>
          {backupMsg && (
            <span
              className={`text-xs ${
                backupState === "error" ? "text-destructive" : "text-muted-foreground"
              }`}
            >
              {backupMsg}
            </span>
          )}
        </div>
      )}

      {/* Sticky search + filters bar */}
      <div className="sticky top-14 z-20 bg-background/95 backdrop-blur-sm pb-4 pt-2 -mx-4 sm:-mx-6 px-4 sm:px-6 border-b border-border/40 mb-8">
        {/* Search Bar */}
        <div className="relative mb-3">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search articles by title, tag, or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 pr-4 h-11 text-base bg-secondary border-border rounded-xl focus:ring-2 focus:ring-primary/30"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-sm"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Mobile filter drawer trigger */}
          <MobileDrawerSelect
            open={drawerOpen}
            onOpenChange={setDrawerOpen}
            title="Filter by Category"
            trigger={
              <Button variant="outline" size="icon" className="lg:hidden select-none [-webkit-user-select:none] flex-shrink-0">
                <SlidersHorizontal className="w-4 h-4" />
              </Button>
            }
          >
            {CATEGORIES.map((cat) => (
              <MobileDrawerSelect.Item
                key={cat.name}
                label={cat.name}
                sublabel={cat.count}
                active={activeCategory === cat.name}
                onClick={() => { setActiveCategory(cat.name); setActiveTag(null); setDrawerOpen(false); }}
              />
            ))}
          </MobileDrawerSelect>
          {/* Mobile: active category pill */}
          <div className="lg:hidden">
            {activeCategory !== "All" && (
              <button
                onClick={() => setActiveCategory("All")}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium select-none"
              >
                {activeCategory} ×
              </button>
            )}
          </div>
          {/* Desktop category filter */}
          <div className="hidden lg:block">
            <CategoryFilter activeCategory={activeCategory} onCategoryChange={(cat) => { setActiveCategory(cat); setActiveTag(null); }} />
          </div>
        </div>
      </div>

      {/* Tag Cloud — shown inline on tablet/mobile (sidebar is hidden below xl) */}
      <div className="mb-10 xl:hidden">
        <TagCloud activeTag={activeTag} onTagClick={setActiveTag} />
      </div>

      {/* Active tag indicator */}
      {activeTag && (
        <p className="text-sm text-muted-foreground mb-4">
          Showing articles tagged <span className="text-primary font-medium">#{activeTag}</span>
        </p>
      )}

      {/* Main content + Sidebar */}
      <div className="grid gap-8 items-start xl:grid-cols-4">
        {/* Posts grid */}
        <div className="min-w-0 xl:col-span-3">
          {filteredPosts.length > 0 && (
            <p className="mb-4 text-xs text-muted-foreground">
              {filteredPosts.length} {filteredPosts.length === 1 ? "article" : "articles"}
            </p>
          )}
          {filteredPosts.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3">
              {filteredPosts.map((post, i) => (
                <BlogCard key={post.id} post={post} index={i} onTagClick={setActiveTag} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-muted-foreground">
              <p className="text-lg font-medium">No articles found</p>
              <p className="text-sm mt-1">Try adjusting your search or filters</p>
            </div>
          )}
        </div>

        {/* Sidebar: hidden on mobile/tablet, visible on large screens */}
        <aside className="hidden xl:block xl:col-span-1 min-w-0 sticky top-24 space-y-6">
          <TagCloud activeTag={activeTag} onTagClick={setActiveTag} />
          <NewsletterWidget />
        </aside>
      </div>
    </div>
  );
}