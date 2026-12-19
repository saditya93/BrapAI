import { useEffect, useState } from 'react';

export interface GitHubRepoStats {
  stars: number | null;
  forks: number | null;
  openIssues: number | null;
  license: string;
  defaultBranch: string;
  updatedAt: string | null;
  status: 'loading' | 'live' | 'fallback';
}

const CACHE_KEY = 'brapai-github-stats-v1';

const FALLBACK_STATS: GitHubRepoStats = {
  stars: null,
  forks: null,
  openIssues: null,
  license: 'Apache-2.0',
  defaultBranch: 'main',
  updatedAt: null,
  status: 'fallback',
};

export function useGitHubStats(): GitHubRepoStats {
  const [stats, setStats] = useState<GitHubRepoStats>(() => {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as { ts: number; data: GitHubRepoStats };
        if (Date.now() - parsed.ts < 5 * 60 * 1000) {
          return parsed.data;
        }
      }
    } catch {
      // Ignore cache read error
    }
    return { ...FALLBACK_STATS, status: 'loading' };
  });

  useEffect(() => {
    let cancelled = false;
    if (stats.status === 'live') return;

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);

    fetch('https://api.github.com/repos/BrapAi/brapai', {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (cancelled) return;
        const liveData: GitHubRepoStats = {
          stars: typeof json.stargazers_count === 'number' ? json.stargazers_count : null,
          forks: typeof json.forks_count === 'number' ? json.forks_count : null,
          openIssues: typeof json.open_issues_count === 'number' ? json.open_issues_count : null,
          license: json.license?.spdx_id || 'Apache-2.0',
          defaultBranch: json.default_branch || 'main',
          updatedAt: json.pushed_at || null,
          status: 'live',
        };
        setStats(liveData);
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: liveData }));
        } catch {
          // Ignore cache write error
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStats(FALLBACK_STATS);
        }
      })
      .finally(() => {
        window.clearTimeout(timer);
      });

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [stats.status]);

  return stats;
}
