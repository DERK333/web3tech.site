import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, X, ArrowRight } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blogData";

const MAX_RESULTS = 5;

// A visible search box for the blog pages that don't have the listing page's
// sticky bar: article pages and the bot journal. It suggests matching posts as
// you type and hands the full query to the blog listing on Enter.
export default function BlogSearchBar({
  placeholder = "Search posts: F-Droid, AI, trading…",
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return BLOG_POSTS.filter(
      (post) =>
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.tags.some((tag) => tag.toLowerCase().includes(q))
    ).slice(0, MAX_RESULTS);
  }, [query]);

  const submit = (event) => {
    event.preventDefault();
    const q = query.trim();
    if (!q) return;
    setOpen(false);
    navigate(`/blog?q=${encodeURIComponent(q)}`);
  };

  const closeSoon = () => setTimeout(() => setOpen(false), 120);

  return (
    <form onSubmit={submit} className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={closeSoon}
          placeholder={placeholder}
          aria-label="Search blog posts"
          className="h-11 w-full rounded-xl border border-border bg-secondary pl-11 pr-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setOpen(false);
            }}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {open && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
          {results.length === 0 ? (
            <p className="px-4 py-6 text-center text-xs text-muted-foreground">
              No posts match “{query.trim()}”.
            </p>
          ) : (
            <ul className="divide-y divide-border/60">
              {results.map((post) => (
                <li key={post.id}>
                  <Link
                    to={`/blog/${post.slug}`}
                    onClick={() => {
                      setOpen(false);
                      setQuery("");
                    }}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-secondary/60"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {post.title}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {post.category} · {post.readTime}
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <button
            type="submit"
            className="flex w-full items-center justify-between gap-2 border-t border-border/60 px-4 py-2.5 text-xs font-medium text-primary transition-colors hover:bg-secondary/60"
          >
            See all results for “{query.trim()}”
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      )}
    </form>
  );
}