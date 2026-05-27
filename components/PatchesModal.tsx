"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ExternalLink, Newspaper, RefreshCw, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type PatchItem = {
  gid: string;
  title: string;
  url: string;
  date: number;
  feedlabel: string;
  body: string;
  images: string[];
};

export function PatchesModal({
  open,
  onCloseAction,
}: {
  open: boolean;
  onCloseAction: () => void;
}) {
  const [items, setItems] = useState<PatchItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/patches");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as { patches?: PatchItem[]; error?: string };
      if (json.error) throw new Error(json.error);
      setItems(json.patches ?? []);
      // Auto-expand the most recent
      if (json.patches && json.patches[0]) {
        setExpanded(new Set([json.patches[0].gid]));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load patches");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    if (!items && !loading) load();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseAction();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="patches-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[110] flex items-end justify-center bg-black/70 backdrop-blur-md sm:items-center"
          onClick={onCloseAction}
        >
          <motion.div
            initial={{ y: 30, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 18, opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
            className="glass-strong relative flex max-h-[92vh] w-[calc(100%-1rem)] max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/10 shadow-panel my-2 sm:my-0"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/8 bg-noir-950/60 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold-300/40 bg-gold-300/10 text-gold-200">
                  <Newspaper className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-lg text-white">Patch Notes</h2>
                  <p className="text-[11px] text-white/55">
                    Major Deadlock updates from Steam · refreshes hourly
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={load}
                  disabled={loading}
                  className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-white/75 hover:bg-white/[0.08] hover:text-white disabled:opacity-50"
                  aria-label="Refresh"
                >
                  <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
                </button>
                <button
                  onClick={onCloseAction}
                  aria-label="Close"
                  className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-white/75 hover:bg-white/[0.08] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4">
              {loading && !items && (
                <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                  <RefreshCw className="h-6 w-6 animate-spin text-gold-200" />
                  <p className="text-xs text-white/55">Pulling latest updates from Steam…</p>
                </div>
              )}
              {error && (
                <div className="rounded-2xl border border-rose-300/30 bg-rose-500/[0.08] p-4 text-sm text-rose-100">
                  Couldn&apos;t reach Steam: {error}
                </div>
              )}
              {items && items.length === 0 && (
                <div className="py-12 text-center text-sm text-white/55">
                  No major updates found in Steam&apos;s feed.
                </div>
              )}
              {items && items.length > 0 && (
                <ul className="space-y-3">
                  {items.map((p) => {
                    const isOpen = expanded.has(p.gid);
                    return (
                      <li
                        key={p.gid}
                        className={cn(
                          "overflow-hidden rounded-2xl border bg-white/[0.025] transition-colors",
                          isOpen
                            ? "border-gold-300/40"
                            : "border-white/8 hover:border-white/15"
                        )}
                      >
                        <button
                          onClick={() => toggle(p.gid)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="line-clamp-1 font-display text-base text-white">
                              {p.title}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-white/55">
                              <span>{new Date(p.date * 1000).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</span>
                              <span className="text-white/25">·</span>
                              <span>{p.feedlabel === "steam_community_announcements" ? "Valve" : p.feedlabel}</span>
                            </div>
                          </div>
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 shrink-0 text-white/60 transition-transform",
                              isOpen && "rotate-180 text-gold-200"
                            )}
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                              className="overflow-hidden border-t border-white/8 bg-white/[0.015]"
                            >
                              <div className="px-4 py-4">
                                {p.images.length > 0 && (
                                  <div className="mb-3 flex flex-wrap gap-2">
                                    {p.images.slice(0, 3).map((src) => (
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img
                                        key={src}
                                        src={src}
                                        alt=""
                                        loading="lazy"
                                        className="h-40 max-w-full rounded-lg border border-white/10 object-cover"
                                      />
                                    ))}
                                  </div>
                                )}
                                <pre className="whitespace-pre-wrap break-words font-sans text-[13px] leading-relaxed text-white/82 [overflow-wrap:anywhere]">
                                  {p.body || "No body provided."}
                                </pre>
                                <a
                                  href={p.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-gold-200 hover:text-gold-100"
                                >
                                  Open on Steam
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
