import { useCallback, useEffect, useState } from 'react';
import type { LibraryCatalogPayload } from '../types/atlas';

export interface LibraryCatalogState {
  readonly loading: boolean;
  readonly error: string | null;
  readonly catalog: LibraryCatalogPayload;
  readonly reload: () => Promise<void>;
}

const EMPTY_CATALOG: LibraryCatalogPayload = {
  books: [],
  stats: { total: 0, zhCount: 0, originalCount: 0, zhTotalPages: 0 },
};

export function useLibraryCatalog(): LibraryCatalogState {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<LibraryCatalogPayload>(EMPTY_CATALOG);

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/library/catalog', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: LibraryCatalogPayload = await res.json();
      setCatalog(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载原典书库目录失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { loading, error, catalog, reload };
}
