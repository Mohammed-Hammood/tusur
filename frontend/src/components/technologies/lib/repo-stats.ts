import type { Technology, TechnologyRepository } from "../types";

/** Live numbers of one code repository or package, read from its host's public API in the browser. */
export type RepoStats = {
  stars?: number;
  forks?: number;
  openIssues?: number;
  watchers?: number;
  /** ISO date of the last push or activity. */
  lastActivity?: string;
  archived?: boolean;
  /** npm: downloads in the last 7 days. */
  weeklyDownloads?: number;
  /** crates.io: downloads of all time and of the last 90 days. */
  totalDownloads?: number;
  recentDownloads?: number;
};

/** A repository or package whose numbers can be read without a login, and how. */
export type StatsSource = {
  key: string;
  platform: TechnologyRepository["platform"];
  /** "owner/repo", or the package name. */
  label: string;
  url: string;
  api: string;
  /** Turns the API's answer into numbers. */
  read: (data: Record<string, unknown>) => RepoStats;
};

const num = (value: unknown) => (typeof value === "number" ? value : undefined);
const str = (value: unknown) => (typeof value === "string" ? value : undefined);
const bool = (value: unknown) => (typeof value === "boolean" ? value : undefined);

/** The path of a repository on its host: owner/repo (deeper for GitLab groups); null for an organization alone. */
function repoPath(url: string): { host: string; path: string } | null {
  const { host, pathname } = new URL(url);
  const path = pathname.replace(/^\/|\/$/g, "");
  return path.split("/").length >= 2 ? { host, path } : null;
}

/**
 * The repositories and packages of a technology that have public statistics, in the order of the data:
 * GitHub, GitLab (any server) and Codeberg repositories, npm and crates.io packages.
 * PyPI's statistics service does not allow requests from browsers, so PyPI is left out.
 */
export function statsSourcesOf(technology: Technology): StatsSource[] {
  const sources: StatsSource[] = [];
  for (const repository of technology.repositories ?? []) {
    const { platform, url } = repository;
    const base = { key: url, platform, url };
    if (platform === "github" || platform === "gitlab" || platform === "codeberg") {
      const repo = repoPath(url);
      if (!repo) continue;
      if (platform === "github") {
        sources.push({
          ...base,
          label: repo.path,
          api: `https://api.github.com/repos/${repo.path}`,
          read: (d) => ({
            stars: num(d.stargazers_count),
            forks: num(d.forks_count),
            // GitHub counts open pull requests as issues too
            openIssues: num(d.open_issues_count),
            watchers: num(d.subscribers_count),
            lastActivity: str(d.pushed_at),
            archived: bool(d.archived),
          }),
        });
      } else if (platform === "gitlab") {
        sources.push({
          ...base,
          label: repo.path,
          api: `https://${repo.host}/api/v4/projects/${encodeURIComponent(repo.path)}`,
          // without a login GitLab leaves out the open issues and the archived flag
          read: (d) => ({ stars: num(d.star_count), forks: num(d.forks_count), openIssues: num(d.open_issues_count), lastActivity: str(d.last_activity_at), archived: bool(d.archived) }),
        });
      } else {
        sources.push({
          ...base,
          label: repo.path,
          api: `https://codeberg.org/api/v1/repos/${repo.path}`,
          read: (d) => ({
            stars: num(d.stars_count),
            forks: num(d.forks_count),
            openIssues: num(d.open_issues_count),
            watchers: num(d.watchers_count),
            lastActivity: str(d.updated_at),
            archived: bool(d.archived),
          }),
        });
      }
    } else if (platform === "npm") {
      const name = decodeURIComponent(new URL(url).pathname.replace(/^\/package\//, ""));
      sources.push({
        ...base,
        label: name,
        api: `https://api.npmjs.org/downloads/point/last-week/${name}`,
        read: (d) => ({ weeklyDownloads: num(d.downloads) }),
      });
    } else if (platform === "crates") {
      const name = new URL(url).pathname.split("/").pop() ?? "";
      sources.push({
        ...base,
        label: name,
        api: `https://crates.io/api/v1/crates/${name}`,
        read: (d) => {
          const crate = (d.crate ?? {}) as Record<string, unknown>;
          return { totalDownloads: num(crate.downloads), recentDownloads: num(crate.recent_downloads) };
        },
      });
    }
  }
  return sources;
}

/** Thrown when a host refuses because too many anonymous requests came from this address (GitHub: 60 an hour). */
export class RateLimitError extends Error {}

export async function fetchRepoStats(source: StatsSource, signal?: AbortSignal): Promise<RepoStats> {
  const response = await fetch(source.api, { signal, headers: { Accept: "application/json" } });
  // GitHub answers 403 when its hourly limit is used up; any host may answer 429
  if (response.status === 429 || (response.status === 403 && source.platform === "github")) throw new RateLimitError(source.platform);
  if (!response.ok) throw new Error(`${source.platform} ${response.status}`);
  return source.read((await response.json()) as Record<string, unknown>);
}
