"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ExternalLink,
  X,
  Layers,
  Globe,
  RefreshCw,
  Search,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  PORTFOLIO_DATA,
  type GitHubRepoProject,
  type HostingTarget,
  type ProjectItem,
} from "@/lib/portfolio-data";
import { Badge } from "@/components/ui/badge";
import { GitHubIcon } from "@/components/ui/social-icons";

type RepoFilter = "all" | HostingTarget;

interface RawGitHubApiRepo {
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  homepage: string | null;
  pushed_at: string;
  size: number;
  fork: boolean;
}

function formatRepoTitle(name: string): string {
  return name
    .replace(/^www\./i, "")
    .replace(/\.(com|in|cpm)$/i, "")
    .replace(/[-_.]+/g, " ")
    .trim();
}

export function ProjectsSection() {
  const { projects, githubRepositories, identity } = PORTFOLIO_DATA;
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [repos, setRepos] = useState<GitHubRepoProject[]>(githubRepositories);
  const [filter, setFilter] = useState<RepoFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAllRepos, setShowAllRepos] = useState(false);
  const [syncState, setSyncState] = useState<
    "idle" | "syncing" | "synced" | "error"
  >("idle");

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject]);

  const handleLiveGitHubSync = async () => {
    if (syncState === "syncing") return;
    setSyncState("syncing");
    try {
      const res = await fetch(
        `https://api.github.com/users/${identity.githubUsername}/repos?per_page=100&sort=updated`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const liveData = (await res.json()) as RawGitHubApiRepo[];
      const existingByName = new Map(
        githubRepositories.map((r) => [r.name.toLowerCase(), r])
      );

      const merged: GitHubRepoProject[] = [];
      const seen = new Set<string>();

      for (const apiRepo of liveData) {
        if (
          apiRepo.size === 0 ||
          apiRepo.name.startsWith("skills-introduction") ||
          /^haran0/.test(apiRepo.name) ||
          apiRepo.name === "merge-conflict"
        ) {
          continue;
        }
        const key = apiRepo.name.toLowerCase();
        seen.add(key);
        const curated = existingByName.get(key);
        if (curated) {
          merged.push({
            ...curated,
            pushedAt: apiRepo.pushed_at.slice(0, 10),
          });
        } else {
          const hp = apiRepo.homepage?.trim() || undefined;
          const hosting: HostingTarget = hp?.includes("vercel.app")
            ? "vercel"
            : hp?.includes("github.io")
              ? "github-pages"
              : "github";
          merged.push({
            name: apiRepo.name,
            title: formatRepoTitle(apiRepo.name),
            description:
              apiRepo.description ||
              `Public ${apiRepo.language ?? "web"} repository by ${identity.name}.`,
            language: apiRepo.language ?? "Code",
            stack: [
              apiRepo.language ?? "Web",
              hosting === "vercel" ? "Vercel" : "GitHub",
            ],
            repoUrl: apiRepo.html_url,
            liveUrl: hp,
            hosting,
            pushedAt: apiRepo.pushed_at.slice(0, 10),
          });
        }
      }

      for (const curated of githubRepositories) {
        if (!seen.has(curated.name.toLowerCase())) {
          merged.push(curated);
        }
      }

      setRepos(merged);
      setSyncState("synced");
    } catch {
      setSyncState("error");
    }
  };

  const counts = useMemo(() => {
    let vercel = 0;
    let ghPages = 0;
    let githubOnly = 0;
    for (const r of repos) {
      if (r.hosting === "vercel") vercel++;
      else if (r.hosting === "github-pages") ghPages++;
      else githubOnly++;
    }
    return {
      all: repos.length,
      vercel,
      ghPages,
      githubOnly,
    };
  }, [repos]);

  const filteredRepos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return repos.filter((repo) => {
      if (filter !== "all" && repo.hosting !== filter) return false;
      if (!q) return true;
      return (
        repo.name.toLowerCase().includes(q) ||
        repo.title.toLowerCase().includes(q) ||
        repo.description.toLowerCase().includes(q) ||
        repo.language.toLowerCase().includes(q) ||
        repo.stack.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [filter, repos, searchQuery]);

  const visibleRepos = useMemo(() => {
    if (showAllRepos || filter !== "all" || searchQuery.trim().length > 0) {
      return filteredRepos;
    }
    return filteredRepos.slice(0, 9);
  }, [filteredRepos, filter, searchQuery, showAllRepos]);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative bg-background border-t border-border py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-ns-muted">
            03 // FEATURED PROJECTS
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ns-muted">
            06 FLAGSHIP + {counts.vercel} VERCEL LIVE DEMOS
          </span>
        </div>

        <div className="mb-12 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <h2
            id="projects-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] text-foreground"
          >
            Selected builds &amp; live deployments.
          </h2>
          <p className="max-w-md text-sm sm:text-base text-ns-muted leading-relaxed">
            Six flagship architectures paired with all public GitHub repositories and live Vercel production previews.
          </p>
        </div>

        {/* Flagship 6 Visual Project Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {projects.map((project, index) => (
            <motion.article
              key={project.slug}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.4,
                delay: (index % 2) * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group rounded-sm border border-border bg-card flex flex-col justify-between overflow-hidden hover:border-foreground/30 transition-colors"
            >
              <div>
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-[#0b0b0c]">
                  <Image
                    src={project.image}
                    alt={project.imageAlt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover grayscale contrast-110 transition-transform duration-500 group-hover:scale-[1.02]"
                  />

                  <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4">
                    <span className="rounded-sm border border-white/20 bg-black/80 px-2.5 py-1 font-mono text-[11px] tracking-[0.18em] text-[#f4f2ed]">
                      {project.number}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-black/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#f4f2ed]">
                      {project.liveUrl ? (
                        <>
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-[#006bff]"
                          />
                          VERCEL LIVE
                        </>
                      ) : (
                        project.year
                      )}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ns-muted">
                        {project.category}
                      </p>
                      <h3 className="mt-1.5 text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                        {project.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        aria-label={`Inspect architecture spec for ${project.title}`}
                        title="Architecture spec"
                        className="rounded-sm border border-border bg-background p-2 text-ns-muted hover:border-foreground/30 hover:text-foreground transition-colors cursor-pointer"
                      >
                        <Layers className="h-4 w-4" />
                      </button>

                      <a
                        href={project.repoUrl ?? identity.links.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View GitHub repository for ${project.title}`}
                        title="View on GitHub"
                        className="rounded-sm border border-border bg-background p-2 text-ns-muted hover:border-foreground/30 hover:text-foreground transition-colors"
                      >
                        <GitHubIcon className="h-4 w-4" />
                      </a>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-ns-muted line-clamp-2">
                    {project.description}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-1 space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <Badge key={tech}>{tech}</Badge>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-border">
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-sm bg-foreground px-4 py-2 text-xs font-medium text-background hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-accent"
                    >
                      <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Live Demo</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex items-center gap-2 rounded-sm border border-border bg-background px-4 py-2 text-xs font-medium text-foreground hover:border-foreground/35 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-accent"
                    >
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>System Spec</span>
                    </button>
                  )}

                  <a
                    href={project.repoUrl ?? identity.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-sm border border-border bg-background px-4 py-2 text-xs font-medium text-ns-muted hover:border-foreground/30 hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-accent"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    <span>GitHub</span>
                  </a>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* All GitHub Repositories & Vercel Live Deployments Index */}
        <div
          id="github-archive"
          className="mt-20 border-t border-border pt-16"
        >
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-ns-muted">
                03B // GITHUB &amp; VERCEL REPOSITORY INDEX
              </p>
              <h3 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                All {counts.all} GitHub Repositories &amp; Live Deployments
              </h3>
              <p className="mt-2 text-sm text-ns-muted max-w-2xl">
                Complete repository catalog from{" "}
                <a
                  href={identity.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono font-medium text-foreground underline underline-offset-4 hover:text-ns-accent"
                >
                  @{identity.githubUsername}
                </a>{" "}
                with {counts.vercel} live Vercel deployments and {counts.ghPages}{" "}
                GitHub Pages previews.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleLiveGitHubSync}
                disabled={syncState === "syncing"}
                className="inline-flex items-center gap-2 rounded-sm border border-border bg-background px-4 py-2 text-xs font-medium text-ns-muted hover:border-foreground/30 hover:text-foreground transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-accent"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncState === "syncing" ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span>
                  {syncState === "syncing"
                    ? "Syncing..."
                    : syncState === "synced"
                      ? "Synced Live"
                      : syncState === "error"
                        ? "Retry Sync"
                        : "Sync Live GitHub"}
                </span>
              </button>

              <a
                href={identity.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm bg-foreground px-4 py-2 text-xs font-medium text-background hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-accent"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                <span>GitHub Profile</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Filter Tabs & Search */}
          <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-sm border border-border bg-card p-3 sm:p-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "all", label: `All (${counts.all})` },
                  { id: "vercel", label: `Vercel Live (${counts.vercel})` },
                  {
                    id: "github-pages",
                    label: `GitHub Pages (${counts.ghPages})`,
                  },
                  { id: "github", label: `Code Repos (${counts.githubOnly})` },
                ] satisfies Array<{ id: RepoFilter; label: string }>
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`rounded-sm px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-accent ${
                      active
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-background text-ns-muted hover:border-foreground/30 hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ns-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by repo or stack..."
                aria-label="Filter GitHub repositories"
                className="w-full rounded-sm border border-border bg-background py-2 pl-9 pr-3 font-mono text-xs text-foreground placeholder:text-ns-muted/70 focus:border-ns-accent focus:outline-none"
              />
            </div>
          </div>

          {visibleRepos.length === 0 ? (
            <div className="rounded-sm border border-border bg-card p-10 text-center">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-ns-muted">
                No repositories match &ldquo;{searchQuery}&rdquo;
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleRepos.map((repo) => (
                <article
                  key={repo.name}
                  className="rounded-sm border border-border bg-card p-5 flex flex-col justify-between hover:border-foreground/30 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      {repo.hosting === "vercel" ? (
                        <Badge variant="accent">VERCEL LIVE</Badge>
                      ) : repo.hosting === "github-pages" ? (
                        <Badge variant="muted">GH PAGES</Badge>
                      ) : (
                        <Badge variant="default">SOURCE REPO</Badge>
                      )}

                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ns-muted">
                        {repo.language} · {repo.pushedAt.slice(0, 7)}
                      </span>
                    </div>

                    <h4 className="mt-4 text-lg font-semibold tracking-tight text-foreground">
                      {repo.title}
                    </h4>
                    <p className="mt-0.5 font-mono text-[11px] text-ns-muted truncate">
                      {repo.name}
                    </p>

                    <p className="mt-3 text-xs leading-relaxed text-ns-muted line-clamp-2">
                      {repo.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {repo.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-sm border border-border bg-background px-2 py-0.5 font-mono text-[10px] text-ns-muted"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-border flex items-center gap-2.5">
                    {repo.liveUrl && (
                      <a
                        href={repo.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-sm bg-foreground px-3 py-2 text-xs font-medium text-background hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-accent"
                      >
                        <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Live Demo</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}

                    <a
                      href={repo.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${
                        repo.liveUrl ? "" : "flex-1"
                      } inline-flex items-center justify-center gap-1.5 rounded-sm border border-border bg-background px-3 py-2 text-xs font-medium text-ns-muted hover:border-foreground/30 hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-accent`}
                    >
                      <GitHubIcon className="h-3.5 w-3.5" />
                      <span>GitHub</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}

          {filter === "all" &&
            searchQuery.trim().length === 0 &&
            filteredRepos.length > 9 && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllRepos((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-sm border border-border bg-background px-5 py-2.5 text-xs font-medium text-foreground hover:border-foreground/35 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-accent"
                >
                  {showAllRepos ? (
                    <>
                      <span>Show Top 9 Repositories</span>
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      <span>
                        Show All {filteredRepos.length} Repositories
                      </span>
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            )}
        </div>
      </div>

      {/* Project Architecture Spec Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-spec-title"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-foreground/20 backdrop-blur-sm p-4"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="relative w-full max-w-xl rounded-sm border border-border bg-background p-6 sm:p-8 text-foreground shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-ns-muted">
                  {`PROJECT ${selectedProject.number} // ARCHITECTURE BRIEF`}
                </p>
                <h3
                  id="project-spec-title"
                  className="mt-2 text-2xl font-semibold text-foreground"
                >
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project brief"
                className="rounded-sm border border-border p-2 text-ns-muted hover:border-foreground/30 hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <p className="text-sm leading-relaxed text-ns-muted">
                {selectedProject.description}
              </p>

              <div className="rounded-sm border border-border bg-card p-4">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ns-muted">
                  <Layers className="h-3.5 w-3.5 text-ns-accent" />
                  <span>SYSTEM TOPOLOGY</span>
                </div>
                <p className="mt-2 font-mono text-xs text-foreground">
                  {selectedProject.architectureNote}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {selectedProject.stack.map((tech) => (
                  <Badge key={tech}>{tech}</Badge>
                ))}
              </div>

              <div className="pt-4 border-t border-border flex flex-wrap gap-3">
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-sm bg-foreground px-4 py-2 text-xs font-medium text-background hover:opacity-90 transition-opacity"
                  >
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Launch Live Demo</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                {selectedProject.repoUrl && (
                  <a
                    href={selectedProject.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-sm border border-border bg-background px-4 py-2 text-xs font-medium text-foreground hover:border-foreground/35 transition-colors"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    <span>View GitHub Repo</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
