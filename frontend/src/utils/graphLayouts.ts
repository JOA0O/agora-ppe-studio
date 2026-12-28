import { DOMAIN_VAR_PALETTE } from '../data/uiConfig';
import type {
  CurriculumPack,
  DebateNode,
  EdgeRelationType,
  GraphEdge,
  ScopedThinker,
  UserProfile,
} from '../types/atlas';

export interface ScopedUniverse {
  readonly thinkers: readonly ScopedThinker[];
  readonly edges: readonly GraphEdge[];
  readonly debateNodes: readonly DebateNode[];
  readonly label: string;
}

export interface TimelineNodePos {
  readonly id: string;
  readonly data: ScopedThinker;
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

export interface TimelineLayout {
  readonly nodes: readonly TimelineNodePos[];
  readonly lanes: readonly { readonly key: string; readonly label: string; readonly color: string }[];
  readonly laneY: Readonly<Record<string, number>>;
  readonly ticks: readonly { readonly x: number; readonly year: number }[];
  readonly maxX: number;
  readonly maxY: number;
}

export interface DebateNodeLayout extends DebateNode {
  readonly x: number;
  readonly y: number;
  readonly totalKids: number;
  readonly collapsed: boolean;
}

export interface DebateTreeLayout {
  readonly nodes: readonly DebateNodeLayout[];
  readonly edges: readonly { readonly from: string; readonly to: string; readonly kind: DebateNode['kind'] }[];
}

export function formatYear(year: number): string {
  return year < 0 ? `前${Math.abs(year)}` : `${year}`;
}

export function hexToRgbTriplet(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '59 184 168';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return '59 184 168';
  return `${r} ${g} ${b}`;
}

export function buildScopedUniverse(
  pack: CurriculumPack,
  user: UserProfile,
  scope: string,
): ScopedUniverse {
  if (scope === 'ALL') {
    const thinkers: ScopedThinker[] = [];
    const edges: GraphEdge[] = [];
    const volColorMap: Record<string, string> = {
      V1: 'rgb(var(--c-indigo))',
      V2: 'rgb(var(--c-accent))',
      V3: 'rgb(var(--c-gold))',
      V4: 'rgb(var(--c-crimson))',
    };
    pack.weeks.forEach((w) => {
      const col = volColorMap[w.volumeId] ?? 'rgb(var(--c-accent))';
      w.thinkers.forEach((t) => thinkers.push({ ...t, weekId: w.id, volId: w.volumeId, accentCol: col }));
      w.edges.forEach((e) => edges.push({ ...e, weekId: w.id }));
      (user.customEdges[w.id] ?? []).forEach((e) => edges.push({ ...e, weekId: w.id }));
    });
    (pack.globalBridgeEdges ?? []).forEach((e) => edges.push({ ...e, isBridge: true }));
    return {
      thinkers,
      edges,
      debateNodes: [],
      label: `全景总图 · ${thinkers.length} 位思想家`,
    };
  }

  const week = pack.weeks.find((w) => w.id === scope) ?? pack.weeks[0];
  const domains = Array.from(new Set(week.thinkers.map((t) => t.domain)));
  const domCol: Record<string, string> = {};
  domains.forEach((d, idx) => {
    domCol[d] = DOMAIN_VAR_PALETTE[idx % DOMAIN_VAR_PALETTE.length];
  });
  const thinkers: ScopedThinker[] = week.thinkers.map((t) => ({
    ...t,
    weekId: week.id,
    volId: week.volumeId,
    accentCol: domCol[t.domain] ?? 'rgb(var(--c-accent))',
  }));
  const edges: GraphEdge[] = [...week.edges, ...(user.customEdges[week.id] ?? [])];
  const debateNodes: DebateNode[] = [...week.debateTree, ...(user.customDebateNodes[week.id] ?? [])];
  return {
    thinkers,
    edges,
    debateNodes,
    label: `${week.id} · ${week.theme} · ${thinkers.length}人`,
  };
}

export function buildEdgeGeometry(
  a: { readonly x: number; readonly y: number; readonly r?: number },
  b: { readonly x: number; readonly y: number; readonly r?: number },
  type: EdgeRelationType,
  isTimeline: boolean,
): { readonly path: string; readonly lx: number; readonly ly: number } {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 1;
  const r1 = (a.r ?? 28) + 6;
  const r2 = (b.r ?? 28) + 9;
  const sx = a.x + (dx / d) * r1;
  const sy = a.y + (dy / d) * r1;
  const ex = b.x - (dx / d) * r2;
  const ey = b.y - (dy / d) * r2;
  const mx = (sx + ex) / 2;
  const my = (sy + ey) / 2;

  if (isTimeline) {
    const arc = Math.min(128, 36 + Math.abs(dx) * 0.15);
    const cx = mx;
    const cy = my + (type === 'opposes' ? -1 : 1) * arc;
    return {
      path: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
      lx: (sx + 2 * cx + ex) / 4,
      ly: (sy + 2 * cy + ey) / 4,
    };
  }
  const bend = type === 'opposes' ? 28 : -20;
  const cx = mx - (dy / d) * bend;
  const cy = my + (dx / d) * bend;
  return {
    path: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
    lx: (sx + 2 * cx + ex) / 4,
    ly: (sy + 2 * cy + ey) / 4,
  };
}

export function computeTimelineLayout(
  pack: CurriculumPack,
  universe: ScopedUniverse,
  scope: string,
  nodeScale: number,
): TimelineLayout {
  const sorted = [...universe.thinkers].sort((a, b) => a.year - b.year);
  const years = sorted.map((t) => t.year);
  const minY = Math.min(...years);
  const maxY = Math.max(...years);
  const spanW = scope === 'ALL' ? 2400 : 1140;
  const leftX = 200;

  const volColorMap: Record<string, string> = {
    V1: 'rgb(var(--c-indigo))',
    V2: 'rgb(var(--c-accent))',
    V3: 'rgb(var(--c-gold))',
    V4: 'rgb(var(--c-crimson))',
  };

  const lanes =
    scope === 'ALL'
      ? pack.volumes.map((v) => ({
          key: v.id,
          label: `${v.code} · ${v.title}`,
          color: volColorMap[v.id] ?? 'rgb(var(--c-accent))',
        }))
      : Array.from(new Set(universe.thinkers.map((t) => t.domain))).map((d, i) => ({
          key: d,
          label: d,
          color: DOMAIN_VAR_PALETTE[i % DOMAIN_VAR_PALETTE.length],
        }));

  const laneH = 132;
  const laneY: Record<string, number> = {};
  lanes.forEach((l, i) => {
    laneY[l.key] = 152 + i * laneH;
  });

  const byLane: Record<string, TimelineNodePos[]> = {};
  const nodes: TimelineNodePos[] = sorted.map((t, idx) => {
    const rankRatio = sorted.length > 1 ? idx / (sorted.length - 1) : 0.5;
    const linRatio = maxY > minY ? (t.year - minY) / (maxY - minY) : 0.5;
    const x = leftX + (rankRatio * 0.65 + linRatio * 0.35) * spanW;
    const lKey = scope === 'ALL' ? t.volId : t.domain;
    let y = laneY[lKey] ?? 200;
    const prevs = (byLane[lKey] = byLane[lKey] ?? []);
    for (const p of prevs) {
      if (Math.abs(x - p.x) < 96 && Math.abs(y - p.y) < 50) {
        y += prevs.length % 2 === 1 ? -34 : 34;
      }
    }
    const pos: TimelineNodePos = {
      id: t.id,
      data: t,
      x,
      y,
      r: (scope === 'ALL' ? 19 : 26) * nodeScale,
    };
    prevs.push(pos);
    return pos;
  });

  const step = Math.max(1, Math.floor(sorted.length / (scope === 'ALL' ? 10 : 7)));
  const ticks: { x: number; year: number }[] = [];
  for (let i = 0; i < nodes.length; i += step) {
    ticks.push({ x: nodes[i].x, year: nodes[i].data.year });
  }
  const lastNode = nodes[nodes.length - 1];
  if (lastNode && (!ticks.length || lastNode.x - ticks[ticks.length - 1].x > 70)) {
    ticks.push({ x: lastNode.x, year: lastNode.data.year });
  }

  return {
    nodes,
    lanes,
    laneY,
    ticks,
    maxX: leftX + spanW + 100,
    maxY: 152 + lanes.length * laneH,
  };
}

export function computeDebateTreeLayout(
  debateNodes: readonly DebateNode[],
  collapsedIds: ReadonlySet<string>,
): DebateTreeLayout {
  const children: Record<string, DebateNode[]> = {};
  debateNodes.forEach((n) => {
    if (n.parentId) {
      (children[n.parentId] = children[n.parentId] ?? []).push(n);
    }
  });
  const roots = debateNodes.filter((n) => !n.parentId);
  const outNodes: DebateNodeLayout[] = [];
  const outEdges: { from: string; to: string; kind: DebateNode['kind'] }[] = [];
  let leafY = 84;
  const colW = 266;
  const rowH = 104;

  const walk = (node: DebateNode, depth: number): number => {
    const isCollapsed = collapsedIds.has(node.id);
    const kids = isCollapsed ? [] : (children[node.id] ?? []);
    const x = 80 + depth * colW;
    let y: number;
    if (kids.length === 0) {
      y = leafY;
      leafY += rowH;
    } else {
      const ys = kids.map((k) => walk(k, depth + 1));
      y = (Math.min(...ys) + Math.max(...ys)) / 2;
      kids.forEach((k) => outEdges.push({ from: node.id, to: k.id, kind: k.kind }));
    }
    outNodes.push({
      ...node,
      x,
      y,
      totalKids: (children[node.id] ?? []).length,
      collapsed: isCollapsed,
    });
    return y;
  };

  roots.forEach((r) => walk(r, 0));
  return { nodes: outNodes, edges: outEdges };
}
