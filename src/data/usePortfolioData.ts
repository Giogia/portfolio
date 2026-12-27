import { useEffect, useState } from 'react';
import type { BricksDataset, ProfileDataset, ProjectsDataset } from './schema';

export interface PortfolioDataState {
  profile: ProfileDataset | null;
  bricks: BricksDataset | null;
  projects: ProjectsDataset | null;
  loading: boolean;
  error: string | null;
}

interface ResolvedDataset {
  profile: ProfileDataset;
  bricks: BricksDataset;
  projects: ProjectsDataset;
}

let cachedDataset: ResolvedDataset | null = null;
let inflightPromise: Promise<ResolvedDataset> | null = null;

async function fetchJson<T>(fileName: string): Promise<T> {
  const url = `${import.meta.env.BASE_URL}data/${fileName}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load ${fileName} (${res.status})`);
  }
  return (await res.json()) as T;
}

function loadDataset(): Promise<ResolvedDataset> {
  if (cachedDataset) return Promise.resolve(cachedDataset);
  if (!inflightPromise) {
    inflightPromise = Promise.all([
      fetchJson<ProfileDataset>('profile.json'),
      fetchJson<BricksDataset>('bricks.json'),
      fetchJson<ProjectsDataset>('projects.json'),
    ])
      .then(([profile, bricks, projects]) => {
        cachedDataset = { profile, bricks, projects };
        inflightPromise = null;
        return cachedDataset;
      })
      .catch((err: unknown) => {
        inflightPromise = null;
        throw err;
      });
  }
  return inflightPromise;
}

export function usePortfolioData(): PortfolioDataState {
  const [state, setState] = useState<PortfolioDataState>(() =>
    cachedDataset
      ? {
          profile: cachedDataset.profile,
          bricks: cachedDataset.bricks,
          projects: cachedDataset.projects,
          loading: false,
          error: null,
        }
      : {
          profile: null,
          bricks: null,
          projects: null,
          loading: true,
          error: null,
        }
  );

  useEffect(() => {
    if (cachedDataset) return;
    let mounted = true;

    loadDataset()
      .then(({ profile, bricks, projects }) => {
        if (!mounted) return;
        setState({ profile, bricks, projects, loading: false, error: null });
      })
      .catch((err: unknown) => {
        if (!mounted) return;
        const message = err instanceof Error ? err.message : 'Unable to load portfolio data';
        setState((prev) => ({ ...prev, loading: false, error: message }));
      });

    return () => {
      mounted = false;
    };
  }, []);

  return state;
}
