import React, { useRef, useState } from 'react';
import { EDGE_STYLE_META } from '../data/uiConfig';
import type { CameraState } from '../hooks/useCanvasCamera';
import type { PathResult } from '../hooks/usePathFinder';
import type {
  EdgeRelationType,
  GraphEdge,
  SimNode,
  ThinkerStudyStatus,
  UserSettings,
} from '../types/atlas';
import { buildEdgeGeometry, formatYear } from '../utils/graphLayouts';

export interface ForceConstellationSvgProps {
  readonly svgRef: React.RefObject<SVGSVGElement | null>;
  readonly nodes: readonly SimNode[];
  readonly edges: readonly GraphEdge[];
  readonly scope: string;
  readonly cam: CameraState;
  readonly edgeFilter: 'all' | EdgeRelationType;
  readonly selectedThinkerId: string | null;
  readonly pathPicks: readonly string[];
  readonly pathResult: PathResult | null;
  readonly thinkerStatus: Readonly<Record<string, ThinkerStudyStatus>>;
  readonly settings: UserSettings;
  readonly onWheelZoom: (factor: number, clientX: number, clientY: number) => void;
  readonly onPanBy: (dx: number, dy: number) => void;
  readonly onSelectThinker: (id: string) => void;
  readonly onStartNodeDrag: (id: string) => void;
  readonly onMoveNodeDrag: (id: string, worldX: number, worldY: number) => void;
  readonly onEndNodeDrag: () => void;
}

export const ForceConstellationSvg: React.FC<ForceConstellationSvgProps> = ({
  svgRef,
  nodes,
  edges,
  scope,
  cam,
  edgeFilter,
  selectedThinkerId,
  pathPicks,
  pathResult,
  thinkerStatus,
  settings,
  onWheelZoom,
  onPanBy,
  onSelectThinker,
  onStartNodeDrag,
  onMoveNodeDrag,
  onEndNodeDrag,
}) => {
  const [hoveredEdge, setHoveredEdge] = useState<{
    readonly edge: GraphEdge;
    readonly x: number;
    readonly y: number;
  } | null>(null);
  const [isPanning, setIsPanning] = useState(false);

  const panPrevRef = useRef<{ x: number; y: number } | null>(null);
  const dragStateRef = useRef<{ id: string; startX: number; startY: number; moved: boolean } | null>(null);

  const nodeMap: Record<string, SimNode> = {};
  nodes.forEach((n) => {
    nodeMap[n.id] = n;
  });

  const visibleEdges = edges.filter(
    (e) => nodeMap[e.source] && nodeMap[e.target] && (edgeFilter === 'all' || e.type === edgeFilter),
  );

  let focusNodes: Set<string> | null = null;
  let focusEdges: Set<string> | null = null;
  if (pathResult) {
    focusNodes = new Set(pathResult.nodes);
    focusEdges = new Set(pathResult.edges);
  } else if (selectedThinkerId && nodeMap[selectedThinkerId]) {
    focusNodes = new Set([selectedThinkerId]);
    focusEdges = new Set();
    visibleEdges.forEach((e) => {
      if (e.source === selectedThinkerId || e.target === selectedThinkerId) {
        focusNodes!.add(e.source);
        focusNodes!.add(e.target);
        focusEdges!.add(e.id);
      }
    });
  }

  const isLight = settings.theme === 'agora-day' || settings.theme === 'parchment';

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    onWheelZoom(e.deltaY < 0 ? 1.12 : 0.89, e.clientX, e.clientY);
  };

  const handleMouseDownBg = (e: React.MouseEvent<SVGSVGElement>) => {
    if ((e.target as Element).closest('[data-node-id]')) return;
    setIsPanning(true);
    panPrevRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (panPrevRef.current) {
      const dx = e.clientX - panPrevRef.current.x;
      const dy = e.clientY - panPrevRef.current.y;
      panPrevRef.current = { x: e.clientX, y: e.clientY };
      onPanBy(dx, dy);
      return;
    }
    if (dragStateRef.current && svgRef.current) {
      const ds = dragStateRef.current;
      if (Math.hypot(e.clientX - ds.startX, e.clientY - ds.startY) > 4) {
        ds.moved = true;
        const rect = svgRef.current.getBoundingClientRect();
        const wx = (e.clientX - rect.left - cam.x) / cam.k;
        const wy = (e.clientY - rect.top - cam.y) / cam.k;
        onMoveNodeDrag(ds.id, wx, wy);
      }
    }
  };

  const handleMouseUp = () => {
    if (panPrevRef.current) {
      panPrevRef.current = null;
      setIsPanning(false);
    }
    if (dragStateRef.current) {
      const { id, moved } = dragStateRef.current;
      dragStateRef.current = null;
      onEndNodeDrag();
      if (!moved) {
        onSelectThinker(id);
      }
    }
  };

  const orbitCx = 580;
  const orbitCy = 360;

  return (
    <div className="relative h-full w-full">
      <svg
        ref={svgRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDownBg}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={`h-full w-full select-none ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        <defs>
          <marker id="arr-opposes" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 1.5 L9 5 L0 8.5 z" fill="rgb(var(--c-crimson))" />
          </marker>
          <marker id="arr-extends" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 1.5 L9 5 L0 8.5 z" fill="rgb(var(--c-accent))" />
          </marker>
          <marker id="arr-synthesizes" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 1.5 L9 5 L0 8.5 z" fill="rgb(var(--c-gold))" />
          </marker>
          <marker id="arr-path" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 1.5 L9 5 L0 8.5 z" fill="rgb(var(--c-gold))" />
          </marker>
        </defs>

        <g transform={`translate(${cam.x.toFixed(1)}, ${cam.y.toFixed(1)}) scale(${cam.k.toFixed(3)})`}>
          {/* Cartographic Concentric Historical Reference Rings & Meridian Crosshairs */}
          <g pointerEvents="none" opacity={isLight ? 0.22 : 0.14}>
            <circle cx={orbitCx} cy={orbitCy} r={145} fill="none" stroke="rgb(var(--c-muted))" strokeWidth={0.8} strokeDasharray="2,4" />
            <circle cx={orbitCx} cy={orbitCy} r={255} fill="none" stroke="rgb(var(--c-muted))" strokeWidth={0.8} />
            <circle cx={orbitCx} cy={orbitCy} r={365} fill="none" stroke="rgb(var(--c-muted))" strokeWidth={0.75} strokeDasharray="4,4" />
            <line x1={orbitCx - 420} y1={orbitCy} x2={orbitCx + 420} y2={orbitCy} stroke="rgb(var(--c-muted))" strokeWidth={0.5} strokeDasharray="2,6" />
            <line x1={orbitCx} y1={orbitCy - 380} x2={orbitCx} y2={orbitCy + 380} stroke="rgb(var(--c-muted))" strokeWidth={0.5} strokeDasharray="2,6" />
          </g>

          {/* Directional Edges Layer */}
          <g>
            {visibleEdges.map((edge) => {
              const a = nodeMap[edge.source];
              const b = nodeMap[edge.target];
              const meta = EDGE_STYLE_META[edge.type];
              const inPath = Boolean(pathResult?.edges.has(edge.id));
              const isHit = inPath || (focusEdges ? focusEdges.has(edge.id) : true);
              const opacity = focusEdges ? (isHit ? 0.9 : isLight ? 0.22 : 0.15) : isLight ? 0.65 : 0.52;
              const geom = buildEdgeGeometry(a, b, edge.type, false);
              const animateDash = settings.animateEdges && ((edge.type === 'opposes' && isHit) || inPath);

              return (
                <g key={edge.id}>
                  <path
                    d={geom.path}
                    fill="none"
                    stroke={inPath ? 'rgb(var(--c-gold))' : meta.strokeVar}
                    strokeWidth={inPath ? 2.8 : isHit ? 1.8 : 1.15}
                    strokeDasharray={inPath ? '7,4' : meta.dash}
                    opacity={opacity}
                    markerEnd={`url(#${inPath ? 'arr-path' : `arr-${edge.type}`})`}
                    className={animateDash ? 'edge-flow' : undefined}
                  />
                  <path
                    d={geom.path}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={14}
                    className="cursor-pointer"
                    onMouseEnter={(ev) => setHoveredEdge({ edge, x: ev.clientX, y: ev.clientY })}
                    onMouseMove={(ev) => setHoveredEdge({ edge, x: ev.clientX, y: ev.clientY })}
                    onMouseLeave={() => setHoveredEdge(null)}
                  />
                </g>
              );
            })}
          </g>

          {/* Fine-Press Circular Medallion Thinker Nodes */}
          <g>
            {nodes.map((n) => {
              const t = n.data;
              const isSel = t.id === selectedThinkerId || pathPicks.includes(t.id);
              const inPath = Boolean(pathResult?.nodes.has(t.id));
              const opacity = focusNodes ? (focusNodes.has(t.id) ? 1 : isLight ? 0.45 : 0.32) : 1;
              const st = thinkerStatus[t.id] ?? 'locked';
              const strokeCol = inPath
                ? 'rgb(var(--c-gold))'
                : isSel
                  ? 'rgb(var(--c-accent))'
                  : 'var(--c-hairline-strong)';
              const satX = Math.cos(-Math.PI / 4) * (n.r + 2);
              const satY = Math.sin(-Math.PI / 4) * (n.r + 2);

              return (
                <g
                  key={t.id}
                  data-node-id={t.id}
                  transform={`translate(${n.x.toFixed(1)}, ${n.y.toFixed(1)})`}
                  opacity={opacity}
                  className="cursor-pointer"
                  onMouseDown={(ev) => {
                    ev.stopPropagation();
                    dragStateRef.current = {
                      id: t.id,
                      startX: ev.clientX,
                      startY: ev.clientY,
                      moved: false,
                    };
                    onStartNodeDrag(t.id);
                  }}
                >
                  {/* Soft Translucent Selection Ring (matching agora-constellation.png) */}
                  {(isSel || inPath) && (
                    <circle
                      r={n.r + 8}
                      fill={inPath ? 'rgb(var(--c-gold))' : 'rgb(var(--c-accent))'}
                      fillOpacity={0.14}
                      stroke={inPath ? 'rgb(var(--c-gold))' : 'rgb(var(--c-accent))'}
                      strokeWidth={1}
                      strokeOpacity={0.38}
                    />
                  )}

                  {/* Main Medallion Circle: Solid Academic Navy (or Amber Gold at night) when selected, Pure Paper Sheet otherwise */}
                  <circle
                    r={isSel ? n.r + 2 : n.r}
                    fill={isSel ? 'rgb(var(--c-accent))' : 'rgb(var(--c-panel))'}
                    stroke={isSel ? 'rgb(var(--c-accent))' : st === 'unlocked' ? 'rgb(var(--c-green))' : strokeCol}
                    strokeWidth={isSel ? 2 : st === 'unlocked' ? 1.8 : 1.2}
                    strokeDasharray={st === 'locked' && !isSel && scope !== 'ALL' ? undefined : undefined}
                    className={st === 'reading' && !isSel ? 'ring-pulse' : undefined}
                  />

                  {/* Status Indicator Dot */}
                  {st !== 'locked' && (
                    <circle
                      cx={satX}
                      cy={satY}
                      r={3.5}
                      fill={st === 'unlocked' ? 'rgb(var(--c-green))' : 'rgb(var(--c-gold))'}
                      stroke="rgb(var(--c-bg))"
                      strokeWidth={1.2}
                    />
                  )}

                  {/* Year inside Medallion */}
                  <text
                    textAnchor="middle"
                    y={4}
                    fontSize={scope === 'ALL' ? 9.5 : 11.5}
                    fontWeight={isSel ? 700 : 500}
                    fontFamily="JetBrains Mono, Consolas, monospace"
                    fill={isSel ? 'rgb(var(--c-on-accent))' : 'rgb(var(--c-muted))'}
                  >
                    {settings.showYears ? formatYear(t.year) : t.name.slice(0, 2)}
                  </text>

                  {/* Editorial Serif Name Below Medallion */}
                  <text
                    textAnchor="middle"
                    y={n.r + 19}
                    fontSize={scope === 'ALL' ? 11.5 : 13.5}
                    fontWeight={isSel ? 700 : 600}
                    fontFamily="Newsreader, Noto Serif SC, Songti SC, serif"
                    fill={isSel ? 'rgb(var(--c-accent))' : 'rgb(var(--c-text))'}
                  >
                    {t.name}
                  </text>
                  <text
                    textAnchor="middle"
                    y={n.r + 33}
                    fontSize={10}
                    fill="rgb(var(--c-muted))"
                  >
                    {settings.showEnglish ? t.en : t.domain}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Path Finder Hop Labels */}
          {pathResult && (
            <g pointerEvents="none">
              {visibleEdges
                .filter((e) => pathResult.edges.has(e.id))
                .map((e) => {
                  const a = nodeMap[e.source];
                  const b = nodeMap[e.target];
                  const geom = buildEdgeGeometry(a, b, e.type, false);
                  const lbl = e.label.length > 14 ? `${e.label.slice(0, 13)}…` : e.label;
                  const bw = lbl.length * 10 + 18;
                  return (
                    <g key={`lbl-${e.id}`} transform={`translate(${geom.lx.toFixed(1)}, ${geom.ly.toFixed(1)})`}>
                      <rect
                        x={-bw / 2}
                        y={-11}
                        width={bw}
                        height={22}
                        rx={6}
                        fill="rgb(var(--c-panel))"
                        stroke="rgb(var(--c-gold))"
                        strokeWidth={1.2}
                      />
                      <text textAnchor="middle" y={3.5} fontSize={10.5} fontWeight={700} fill="rgb(var(--c-gold))">
                        {lbl}
                      </text>
                    </g>
                  );
                })}
            </g>
          )}
        </g>
      </svg>

      {/* Edge Hover Tooltip */}
      {hoveredEdge && (
        <div
          style={{ left: hoveredEdge.x + 14, top: hoveredEdge.y + 14 }}
          className="glass-strong pointer-events-none fixed z-50 max-w-[290px] rounded-control px-3 py-2 text-xs shadow-observatory"
        >
          <div className="mb-1 flex items-center gap-1.5">
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                EDGE_STYLE_META[hoveredEdge.edge.type].badgeClass
              }`}
            >
              {EDGE_STYLE_META[hoveredEdge.edge.type].label}
            </span>
            <span className="font-semibold text-ink dark:text-ink">
              {nodeMap[hoveredEdge.edge.source]?.data.name} → {nodeMap[hoveredEdge.edge.target]?.data.name}
            </span>
          </div>
          <div className="text-[11.5px] leading-snug text-softInk dark:text-softInk">
            {hoveredEdge.edge.label}
          </div>
        </div>
      )}
    </div>
  );
};

export default ForceConstellationSvg;
