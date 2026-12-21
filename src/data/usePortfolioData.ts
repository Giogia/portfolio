import { useEffect, useState } from 'react';
import type { BricksDataset, ProfileDataset, ProjectsDataset } from './schema';

export interface PortfolioDataState {
  profile: ProfileDataset | null;
  bricks: BricksDataset | null;
  projects: ProjectsDataset | null;
  loading: boolean;
  error: string | null;
}

async function fetchJson<T>(fileName: string, signal: AbortSignal): Promise<T> {
  const url = `${import.meta.env.BASE_URL}data/${fileName}`;
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`Failed to load ${fileName} (${res.status})`);
  }
  return (await res.json()) as T;
}

export function usePortfolioData(): PortfolioDataState {
  const [state, setState] = useState<PortfolioDataState>({
    profile: null,
    bricks: null,
    projects: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      fetchJson<ProfileDataset>('profile.json', controller.signal),
      fetchJson<BricksDataset>('bricks.json', controller.signal),
      fetchJson<ProjectsDataset>('projects.json', controller.signal),
    ])
      .then(([profile, bricks, projects]) => {
        setState({ profile, bricks, projects, loading: false, error: null });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const message = err instanceof Error ? err.message : 'Unable to load portfolio data';
        setState((prev) => ({ ...prev, loading: false, error: message }));
      });

    return () => controller.abort();
  }, []);

  return state;
}
