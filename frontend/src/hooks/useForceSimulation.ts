import { useCallback, useEffect, useRef, useState } from 'react';
import type { GraphEdge, ScopedThinker, SimNode } from '../types/atlas';

interface UseForceSimulationArgs {
  readonly thinkers: readonly ScopedThinker[];
  readonly edges: readonly GraphEdge[];
  readonly scope: string;
  readonly savedCoords: Readonly<Record<string, readonly [number, number]>>;
  readonly repulsion: number;
  readonly nodeScale: number;
}

export function useForceSimulation({
  thinkers,
  edges,
  scope,
  savedCoords,
  repulsion,
  nodeScale,
}: UseForceSimulationArgs) {
  const [nodes, setNodes] = useState<SimNode[]>([]);
  const nodesRef = useRef<SimNode[]>([]);
  const alphaRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const dragIdRef = useRef<string | null>(null);
  const edgesRef = useRef<readonly GraphEdge[]>(edges);
  const repRef = useRef(repulsion);

  edgesRef.current = edges;
  repRef.current = repulsion;

  const stepPhysics = useCallback(
    (list: SimNode[], isAll: boolean) => {
      const map: Record<string, SimNode> = {};
      list.forEach((n) => {
        map[n.id] = n;
      });
      const alpha = alphaRef.current;
      const repK = repRef.current;

      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const a = list[i];
          const b = list[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d2 = dx * dx + dy * dy + 0.01;
          const d = Math.sqrt(d2);
          const minD = a.r + b.r + (isAll ? 46 : 96);
          let f = (isAll ? repK * 0.65 : repK) / d2;
          if (d < minD) f += (minD - d) * 1.5;
          const fx = (dx / d) * f * alpha * 0.24;
          const fy = (dy / d) * f * alpha * 0.24;
          if (dragIdRef.current !== a.id) {
            a.vx -= fx;
            a.vy -= fy;
          }
          if (dragIdRef.current !== b.id) {
            b.vx += fx;
            b.vy += fy;
          }
        }
      }

      edgesRef.current.forEach((e) => {
        const a = map[e.source];
        const b = map[e.target];
        if (!a || !b) return;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const target = isAll ? (e.isBridge ? 220 : 124) : e.type === 'opposes' ? 235 : 196;
        const force = (d - target) * 0.036 * alpha;
        const fx = (dx / d) * force;
        const fy = (dy / d) * force;
        if (dragIdRef.current !== a.id) {
          a.vx += fx;
          a.vy += fy;
        }
        if (dragIdRef.current !== b.id) {
          b.vx -= fx;
          b.vy -= fy;
        }
      });

      const cx = 620;
      const cy = 360;
      list.forEach((n) => {
        if (dragIdRef.current === n.id) return;
        n.vx += (cx - n.x) * (isAll ? 0.006 : 0.01) * alpha;
        n.vy += (cy - n.y) * (isAll ? 0.006 : 0.01) * alpha;
        n.vx *= 0.8;
        n.vy *= 0.8;
        n.x += n.vx;
        n.y += n.vy;
      });

      alphaRef.current *= 0.972;
    },
    [],
  );

  const runLoop = useCallback(
    (isAll: boolean) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      const tick = () => {
        if (!dragIdRef.current && alphaRef.current < 0.006) {
          rafRef.current = null;
          return;
        }
        stepPhysics(nodesRef.current, isAll);
        setNodes([...nodesRef.current]);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [stepPhysics],
  );

  useEffect(() => {
    const isAll = scope === 'ALL';
    const deg: Record<string, number> = {};
    edges.forEach((e) => {
      deg[e.source] = (deg[e.source] || 0) + 1;
      deg[e.target] = (deg[e.target] || 0) + 1;
    });

    const cx = 620;
    const cy = 360;
    const spread = isAll ? 360 : 186;
    const initial: SimNode[] = thinkers.map((t, i) => {
      const ang = (i / Math.max(1, thinkers.length)) * Math.PI * 2;
      const saved = savedCoords[t.id];
      const x = saved ? saved[0] : cx + Math.cos(ang) * spread * (isAll ? 0.65 + (i % 4) * 0.22 : 1);
      const y = saved ? saved[1] : cy + Math.sin(ang) * spread * 0.78 * (isAll ? 0.65 + ((i + 1) % 3) * 0.22 : 1);
      const baseR = isAll ? 19 : 26;
      return {
        id: t.id,
        data: t,
        x,
        y,
        vx: 0,
        vy: 0,
        r: Math.min(36, (baseR + (deg[t.id] || 1) * (isAll ? 1.1 : 2.0)) * nodeScale),
      };
    });

    nodesRef.current = initial;
    alphaRef.current = 0.85;
    const warmup = isAll ? 52 : 44;
    for (let i = 0; i < warmup; i++) {
      stepPhysics(nodesRef.current, isAll);
    }
    setNodes([...nodesRef.current]);
    runLoop(isAll);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [thinkers, edges, scope, nodeScale, repulsion, stepPhysics, runLoop]);

  const startDrag = useCallback((id: string) => {
    dragIdRef.current = id;
  }, []);

  const moveDrag = useCallback(
    (id: string, worldX: number, worldY: number) => {
      const target = nodesRef.current.find((n) => n.id === id);
      if (!target) return;
      target.x = worldX;
      target.y = worldY;
      target.vx = 0;
      target.vy = 0;
      alphaRef.current = Math.max(alphaRef.current, 0.34);
      setNodes([...nodesRef.current]);
      if (!rafRef.current) runLoop(scope === 'ALL');
    },
    [runLoop, scope],
  );

  const endDrag = useCallback(() => {
    const id = dragIdRef.current;
    dragIdRef.current = null;
    if (!id) return null;
    const node = nodesRef.current.find((n) => n.id === id);
    return node ? ({ id, x: Math.round(node.x), y: Math.round(node.y) } as const) : null;
  }, []);

  const reheat = useCallback(() => {
    alphaRef.current = 0.9;
    nodesRef.current.forEach((n) => {
      n.vx += (Math.random() - 0.5) * 20;
      n.vy += (Math.random() - 0.5) * 20;
    });
    runLoop(scope === 'ALL');
  }, [runLoop, scope]);

  return { nodes, nodesRef, startDrag, moveDrag, endDrag, reheat };
}
