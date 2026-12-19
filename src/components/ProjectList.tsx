"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ProjectArt } from "@/components/ProjectArt";
import { external } from "@/components/SiteChrome";
import { cn } from "@/lib/utils";

export interface ProjectListItem {
  slug: string;
  title: string;
  summary: string;
  domain: string;
  stack: string[];
  year: number;
  repoUrl: string | null;
}

export function ProjectList({ projects }: { projects: ProjectListItem[] }) {
  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const domains = useMemo(
    () => Array.from(new Set(projects.map((p) => p.domain))).sort((a, b) => a.localeCompare(b)),
    [projects],
  );
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter(
      (p) =>
        (domain === null || p.domain === domain) &&
        (!q || [p.title, p.summary, p.domain, p.year, ...p.stack].join(" ").toLowerCase().includes(q)),
    );
  }, [projects, query, domain]);

  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  /** ↑ ↓ move between the search box and the project links. */
  function onArrow(event: KeyboardEvent) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const links = Array.from(listRef.current?.querySelectorAll<HTMLAnchorElement>("a:not([target])") ?? []);
    if (links.length === 0) return;
    event.preventDefault();
    const current = links.indexOf(document.activeElement as HTMLAnchorElement);
    const next = current + (event.key === "ArrowDown" ? 1 : -1);
    if (next < 0) searchRef.current?.focus();
    else links[Math.min(next, links.length - 1)]?.focus();
  }

  const chip = (active: boolean) =>
    cn(
      "rounded-full border px-4 py-2 text-sm transition-colors",
      active
        ? "border-accent bg-accent font-medium text-on-accent"
        : "border-subtle text-fg-2 hover:border-strong hover:text-fg",
    );

  return (
    <div className="flex flex-col gap-6" onKeyDown={onArrow}>
      <label className="flex items-center gap-3 rounded-lg border border-strong bg-surface px-4 py-3 focus-within:border-accent">
        <Search className="h-5 w-5 shrink-0 text-fg-2" aria-hidden />
        <span className="sr-only">Search projects</span>
        <input
          ref={searchRef}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => event.key === "Escape" && setQuery("")}
          placeholder="Search projects (Ctrl+K)"
          className="w-full bg-transparent text-base text-fg placeholder:text-fg-muted focus:outline-none"
        />
      </label>

      <div className="flex flex-wrap gap-2.5" role="group" aria-label="Filter by domain">
        <button type="button" aria-pressed={domain === null} onClick={() => setDomain(null)} className={chip(domain === null)}>
          All
        </button>
        {domains.map((d) => (
          <button key={d} type="button" aria-pressed={domain === d} onClick={() => setDomain(d)} className={chip(domain === d)}>
            {d}
          </button>
        ))}
      </div>

      <ul ref={listRef} className="mt-2 flex flex-col gap-5">
        {visible.map((p) => (
          <li
            key={p.slug}
            className="relative grid overflow-hidden rounded-2xl border border-subtle bg-surface transition-colors hover:border-accent sm:grid-cols-[240px_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)]"
          >
            <ProjectArt slug={p.slug} className="aspect-[16/9] sm:aspect-auto sm:h-full" />
            <div className="flex min-w-0 flex-col justify-center gap-2 p-6">
              <p className="text-sm text-fg-2">
                {p.domain}, {p.year}
              </p>
              {/* The ::after stretches this link over the whole card; GitHub sits above it. */}
              <Link
                href={`/projects/${p.slug}/`}
                className="font-serif text-2xl font-semibold leading-tight after:absolute after:inset-0"
              >
                {p.title}
              </Link>
              <p className="text-fg-2">{p.summary}</p>
              <p className="mt-1 text-sm text-accent">{p.stack.join(", ")}</p>
              {p.repoUrl && (
                <a
                  href={p.repoUrl}
                  {...external}
                  className="relative self-start py-2 font-medium underline underline-offset-4 hover:text-accent"
                >
                  GitHub<span className="sr-only"> code for {p.title}</span>
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>

      <p className="text-sm text-fg-2" aria-live="polite">
        {visible.length === 0
          ? "No projects match. Try another word or choose “All”."
          : `${visible.length} of ${projects.length} projects. Use ↑ ↓ to move and Enter to open.`}
      </p>
    </div>
  );
}
