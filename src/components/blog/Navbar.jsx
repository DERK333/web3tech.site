import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  Terminal,
  Search,
  Sun,
  Moon,
  ArrowLeft,
  ChevronDown,
  UserCircle,
  LogIn,
  BarChart3,
  Bot,
  MessagesSquare,
  LineChart,
  Plug,
  Settings as SettingsIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import SearchOverlay from "@/components/blog/SearchOverlay";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/lib/AuthContext";

const NAV_LINKS = [
  { label: "Home", path: "/" },
  { label: "Blog", path: "/blog" },
  { label: "Start here", path: "/start" },
  { label: "Strategy guide", path: "/strategy-guide" },
  { label: "Market notes", path: "/bot-blog" },
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
  { label: "Connect AI", path: "/connect" },
  { label: "Assistant", path: "/assistant" },
  { label: "Tools", path: "https://sites.google.com/view/theweb3tech/begin", external: true },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();
  const { isAuthenticated, user } = useAuth();

  // Show back button on sub-pages (blog posts, etc.)
  const isChildRoute =
    location.pathname !== "/" &&
    location.pathname !== "/blog" &&
    location.pathname !== "/about" &&
    location.pathname !== "/contact" &&
    location.pathname !== "/settings";

  const handleBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/blog");
  };

  const isAdmin = user?.role === "admin";

  const accountLinks = [
    ...(isAdmin
      ? [
          { label: "Analytics", path: "/analytics", icon: BarChart3 },
          { label: "Market bot", path: "/trading", icon: Bot },
          { label: "Reddit drafts", path: "/reddit", icon: MessagesSquare },
        ]
      : []),
    ...(isAuthenticated
      ? [
          { label: "Market insights", path: "/market-insights", icon: LineChart },
          { label: "Brokerage status", path: "/connection-status", icon: Plug },
          { label: "Settings", path: "/settings", icon: SettingsIcon },
        ]
      : []),
  ];

  // Close every panel when the route changes
  useEffect(() => {
    setMenuOpen(false);
    setMoreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handler = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") {
        setMenuOpen(false);
        setMoreOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const isActive = (path) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  const desktopLinkClass = (path) =>
    `flex-shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors xl:px-3 xl:text-sm ${
      isActive(path)
        ? "text-primary bg-primary/10"
        : "text-muted-foreground hover:text-foreground hover:bg-secondary"
    }`;

  const mobileLinkClass = (path) =>
    `flex items-center gap-2.5 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
      isActive(path)
        ? "text-primary bg-primary/10"
        : "text-muted-foreground hover:text-foreground hover:bg-secondary"
    }`;

  return (
    <>
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      <nav
        className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/90 backdrop-blur-xl"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-3 sm:px-5">
          {/* Back button on child routes (small screens) */}
          {isChildRoute && (
            <button
              onClick={handleBack}
              className="-ml-1 p-2 text-muted-foreground transition-colors hover:text-foreground lg:hidden"
              aria-label="Go back"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}

          {/* Logo */}
          <Link to="/" className="group flex flex-shrink-0 items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 transition-colors group-hover:bg-primary/20">
              <Terminal className="h-4 w-4 text-primary" />
            </div>
            <span className="font-heading text-lg font-bold text-foreground">TheWeb3Tech</span>
          </Link>

          {/* Full link list — every item stays reachable, scrolling sideways if the
              viewport is narrow rather than being cut off */}
          <div className="ml-2 hidden min-w-0 flex-1 items-center gap-0.5 overflow-x-auto lg:flex [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {NAV_LINKS.map((link) =>
              link.external ? (
                <a
                  key={link.path}
                  href={link.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={desktopLinkClass(link.path)}
                >
                  {link.label}
                </a>
              ) : (
                <Link key={link.path} to={link.path} className={desktopLinkClass(link.path)}>
                  {link.label}
                </Link>
              )
            )}
          </div>

          {/* Controls */}
          <div className="ml-auto flex flex-shrink-0 items-center gap-1">
            <button
              onClick={() => setSearchOpen(true)}
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              onClick={toggle}
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Account / admin links on desktop */}
            {accountLinks.length > 0 && (
              <div className="relative hidden lg:block">
                <button
                  onClick={() => setMoreOpen((open) => !open)}
                  className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground xl:text-sm"
                  aria-expanded={moreOpen}
                >
                  More
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${moreOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <AnimatePresence>
                  {moreOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-card p-1.5 shadow-2xl"
                    >
                      {accountLinks.map(({ label, path, icon: Icon }) => (
                        <Link
                          key={path}
                          to={path}
                          onClick={() => setMoreOpen(false)}
                          className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                            isActive(path)
                              ? "bg-primary/10 text-primary"
                              : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          {label}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {!isAuthenticated && (
              <Link
                to="/login"
                className="ml-1 hidden items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 lg:flex"
              >
                <LogIn className="h-3.5 w-3.5" /> Sign in
              </Link>
            )}

            {/* Hamburger below lg */}
            <button
              onClick={() => setMenuOpen((open) => !open)}
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground lg:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Small-screen menu: scrolls inside the screen, every item clickable */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-y-auto overscroll-contain border-b border-border bg-card lg:hidden"
              style={{ maxHeight: "calc(100dvh - 3.5rem - env(safe-area-inset-top))" }}
            >
              <div className="space-y-1 px-3 py-3 pb-20">
                {NAV_LINKS.map((link) =>
                  link.external ? (
                    <a
                      key={link.path}
                      href={link.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setMenuOpen(false)}
                      className={mobileLinkClass(link.path)}
                    >
                      {link.label}
                    </Link>
                  )
                )}

                {accountLinks.length > 0 && (
                  <div className="my-2 border-t border-border/60 pt-2">
                    {accountLinks.map(({ label, path, icon: Icon }) => (
                      <Link
                        key={path}
                        to={path}
                        onClick={() => setMenuOpen(false)}
                        className={mobileLinkClass(path)}
                      >
                        <Icon className="h-4 w-4" />
                        {label}
                      </Link>
                    ))}
                  </div>
                )}

                {!isAuthenticated && (
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    <LogIn className="h-4 w-4" /> Sign In
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
}