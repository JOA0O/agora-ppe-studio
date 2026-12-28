import { useCallback, useState } from 'react';
import type { GraphEdge, ScopedThinker } from '../types/atlas';

export interface PathResult {
  readonly nodes: ReadonlySet<string>;
  readonly edges: ReadonlySet<string>;
  readonly chainNames: readonly string[];
}

export function usePathFinder() {
  const [active, setActive] = useState(false);
  const [picks, setPicks] = useState<readonly string[]>([]);
  const [result, setResult] = useState<PathResult | null>(null);
  const [statusText, setStatusText] = useState('点击第 1 位思想家，再点击第 2 位思想家，追踪最短思想链路');

  const clear = useCallback(() => {
    setActive(false);
    setPicks([]);
    setResult(null);
    setStatusText('点击第 1 位思想家，再点击第 2 位思想家，追踪最短思想链路');
  }, []);

  const toggle = useCallback(() => {
    setActive((prev) => {
      if (prev) {
        setPicks([]);
        setResult(null);
        return false;
      }
      setPicks([]);
      setResult(null);
      setStatusText('寻路模式：点击第 1 位思想家 → 再点击第 2 位思想家');
      return true;
    });
  }, []);

  const pickNode = useCallback(
    (id: string, thinkers: readonly ScopedThinker[], edges: readonly GraphEdge[]) => {
      const nameMap: Record<string, string> = {};
      thinkers.forEach((t) => {
        nameMap[t.id] = t.name;
      });

      if (picks.length === 0 || picks.length === 2) {
        setPicks([id]);
        setResult(null);
        setStatusText(`起点：【${nameMap[id] ?? id}】 → 请点击第 2 位思想家`);
        return;
      }
      if (picks[0] === id) return;

      const src = picks[0];
      const dst = id;
      setPicks([src, dst]);

      const adj: Record<string, { to: string; edge: GraphEdge }[]> = {};
      edges.forEach((e) => {
        (adj[e.source] = adj[e.source] ?? []).push({ to: e.target, edge: e });
        (adj[e.target] = adj[e.target] ?? []).push({ to: e.source, edge: e });
      });

      const queue: string[][] = [[src]];
      const visited = new Set<string>([src]);
      const parentEdge: Record<string, GraphEdge> = {};
      let found: string[] | null = null;

      while (queue.length > 0) {
        const path = queue.shift()!;
        const cur = path[path.length - 1];
        if (cur === dst) {
          found = path;
          break;
        }
        for (const nxt of adj[cur] ?? []) {
          if (!visited.has(nxt.to)) {
            visited.add(nxt.to);
            parentEdge[nxt.to] = nxt.edge;
            queue.push([...path, nxt.to]);
          }
        }
      }

      if (!found) {
        setResult(null);
        setStatusText(`${nameMap[src]} 与 ${nameMap[dst]} 在当前视野内暂无连通路径`);
      } else {
        const edgeIds = new Set<string>();
        for (let i = 1; i < found.length; i++) {
          edgeIds.add(parentEdge[found[i]].id);
        }
        const chainNames = found.map((nid) => nameMap[nid] ?? nid);
        setResult({ nodes: new Set(found), edges: edgeIds, chainNames });
        setStatusText(`最短思想链路（${found.length - 1} 跳）：${chainNames.join(' ⟶ ')}`);
      }
    },
    [picks],
  );

  return { active, picks, result, statusText, toggle, clear, pickNode };
}
