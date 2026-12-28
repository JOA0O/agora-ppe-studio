import React, { useRef, useState } from 'react';
import { EDGE_STYLE_META } from '../data/uiConfig';
import type { CameraState } from '../hooks/useCanvasCamera';
import type { PathResult } from '../hooks/usePathFinder';
import type {
  EdgeRelationType,
  GraphEdge,
  ThinkerStudyStatus,
  UserSettings,
} from '../types/atlas';
import type { TimelineLayout } from '../utils/graphLayouts';
import { buildEdgeGeometry, formatYear } from '../utils/graphLayouts';

export interface TimelineCanvasSvgProps {
  readonly svgRef: React.RefObject<SVGSVGElement | null>;
  readonly layout: TimelineLayout;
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
}

export const TimelineCanvasSvg: React.FC<TimelineCanvasSvgProps> = ({
  svgRef,
  layout,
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
}) => {
  const [hoveredEdge, setHoveredEdge] = useState<{
    readonly edge: GraphEdge;
    readonly x: number;
    readonly y: number;
  } | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const panPrevRef = useRef<{ x: number; y: number } | null>(null);

  const nodeMap: Record<string, (typeof layout.nodes)[number]> = {};
  layout.nodes.forEach((n) => {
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

  return (
    <div className="relative h-full w-full">
      <svg
        ref={svgRef}
        onWheel={(e) => {
          e.preventDefault();
          onWheelZoom(e.deltaY < 0 ? 1.12 : 0.89, e.clientX, e.clientY);
        }}
        onMouseDown={(e) => {
          if ((e.target as Element).closest('[data-node-id]')) return;
          setIsPanning(true);
          panPrevRef.current = { x: e.clientX, y: e.clientY };
        }}
        onMouseMove={(e) => {
          if (!panPrevRef.current) return;
          const dx = e.clientX - panPrevRef.current.x;
          const dy = e.clientY - panPrevRef.current.y;
          panPrevRef.current = { x: e.clientX, y: e.clientY };
          onPanBy(dx, dy);
        }}
        onMouseUp={() => {
          panPrevRef.current = null;
          setIsPanning(false);
        }}
        onMouseLeave={() => {
          panPrevRef.current = null;
          setIsPanning(false);
        }}
        className={`h-full w-full select-none ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        <defs>
          <marker id="tl-opposes" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 1.5 L9 5 L0 8.5 z" fill="rgb(var(--c-crimson))" />
          </marker>
          <marker id="tl-extends" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 1.5 L9 5 L0 8.5 z" fill="rgb(var(--c-accent))" />
          </marker>
          <marker id="tl-synthesizes" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 1.5 L9 5 L0 8.5 z" fill="rgb(var(--c-gold))" />
          </marker>
          <marker id="tl-path" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 1.5 L9 5 L0 8.5 z" fill="rgb(var(--c-gold))" />
          </marker>
        </defs>

        <g transform={`translate(${cam.x.toFixed(1)}, ${cam.y.toFixed(1)}) scale(${cam.k.toFixed(3)})`}>
          {/* Swimlanes & Year Axis */}
          <g pointerEvents="none">
            {layout.lanes.map((lane) => {
              const y = layout.laneY[lane.key];
              return (
                <g key={lane.key}>
                  <rect
                    x={44}
                    y={y - 54}
                    width={layout.maxX - 30}
                    height={108}
                    rx={12}
                    fill={lane.color}
                    fillOpacity={isLight ? 0.04 : 0.06}
                    stroke="var(--c-hairline)"
                    strokeWidth={1}
                  />
                  <text x={62} y={y - 31} fontSize={12.5} fontWeight={700} fill={lane.color}>
                    {lane.label}
                  </text>
                </g>
              );
            })}

            <line x1={150} y1={68} x2={layout.maxX} y2={68} stroke="var(--c-hairline-strong)" strokeWidth={1.2} />
            {layout.ticks.map((tk, i) => (
              <g key={`tk-${i}`}>
                <line x1={tk.x} y1={68} x2={tk.x} y2={layout.maxY - 26} stroke="var(--c-hairline)" strokeDasharray="3,5" />
                <circle cx={tk.x} cy={68} r={3.2} fill="rgb(var(--c-accent))" />
                <text
                  x={tk.x}
                  y={52}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={600}
                  fontFamily="JetBrains Mono, Consolas, monospace"
                  fill="rgb(var(--c-muted))"
                >
                  {formatYear(tk.year)}
                </text>
              </g>
            ))}
          </g>

          {/* Historical Arcs */}
          <g>
            {visibleEdges.map((edge) => {
              const a = nodeMap[edge.source];
              const b = nodeMap[edge.target];
              const meta = EDGE_STYLE_META[edge.type];
              const inPath = Boolean(pathResult?.edges.has(edge.id));
              const isHit = inPath || (focusEdges ? focusEdges.has(edge.id) : true);
              const opacity = focusEdges ? (isHit ? 0.9 : isLight ? 0.2 : 0.14) : 0.6;
              const geom = buildEdgeGeometry(a, b, edge.type, true);
              const animateDash = settings.animateEdges && ((edge.type === 'opposes' && isHit) || inPath);
              return (
                <g key={edge.id}>
                  <path
                    d={geom.path}
                    fill="none"
                    stroke={inPath ? 'rgb(var(--c-gold))' : meta.strokeVar}
                    strokeWidth={inPath ? 2.8 : isHit ? 1.85 : 1.15}
                    strokeDasharray={inPath ? '7,4' : meta.dash}
                    opacity={opacity}
                    markerEnd={`url(#${inPath ? 'tl-path' : `tl-${edge.type}`})`}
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

          {/* Medallion Nodes */}
          <g>
            {layout.nodes.map((n) => {
              const t = n.data;
              const isSel = t.id === selectedThinkerId || pathPicks.includes(t.id);
              const inPath = Boolean(pathResult?.nodes.has(t.id));
              const opacity = focusNodes ? (focusNodes.has(t.id) ? 1 : isLight ? 0.45 : 0.3) : 1;
              const st = thinkerStatus[t.id] ?? 'locked';
              return (
                <g
                  key={t.id}
                  data-node-id={t.id}
                  transform={`translate(${n.x.toFixed(1)}, ${n.y.toFixed(1)})`}
                  opacity={opacity}
                  className="cursor-pointer"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    onSelectThinker(t.id);
                  }}
                >
                  {(isSel || inPath) && (
                    <circle
                      r={n.r + 7}
                      fill={inPath ? 'rgb(var(--c-gold))' : 'rgb(var(--c-accent))'}
                      fillOpacity={0.14}
                      stroke={inPath ? 'rgb(var(--c-gold))' : 'rgb(var(--c-accent))'}
                      strokeWidth={1}
                    />
                  )}
                  <circle
                    r={n.r}
                    fill={isSel ? 'rgb(var(--c-accent))' : 'rgb(var(--c-panel))'}
                    stroke={isSel ? 'rgb(var(--c-accent))' : st === 'unlocked' ? 'rgb(var(--c-green))' : 'var(--c-hairline-strong)'}
                    strokeWidth={isSel ? 2 : 1.3}
                  />
                  <text
                    textAnchor="middle"
                    y={4}
                    fontSize={scope === 'ALL' ? 9.5 : 11}
                    fontWeight={isSel ? 700 : 500}
                    fontFamily="JetBrains Mono, Consolas, monospace"
                    fill={isSel ? 'rgb(var(--c-on-accent))' : 'rgb(var(--c-muted))'}
                  >
                    {formatYear(t.year)}
                  </text>
                  <text
                    textAnchor="middle"
                    y={n.r + 17}
                    fontSize={scope === 'ALL' ? 11 : 12.5}
                    fontWeight={isSel ? 700 : 600}
                    fontFamily="Newsreader, Noto Serif SC, Songti SC, serif"
                    fill={isSel ? 'rgb(var(--c-accent))' : 'rgb(var(--c-text))'}
                  >
                    {t.name}
                  </text>
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      {hoveredEdge && (
        <div
          style={{ left: hoveredEdge.x + 14, top: hoveredEdge.y + 14 }}
          className="glass-strong pointer-events-none fixed z-50 max-w-[290px] rounded-control px-3 py-2 text-xs shadow-observatory"
        >
          <div className="mb-1 flex items-center gap-1.5">
            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${EDGE_STYLE_META[hoveredEdge.edge.type].badgeClass}`}>
              {EDGE_STYLE_META[hoveredEdge.edge.type].label}
            </span>
            <span className="font-semibold text-ink dark:text-ink">
              {nodeMap[hoveredEdge.edge.source]?.data.name} → {nodeMap[hoveredEdge.edge.target]?.data.name}
            </span>
          </div>
          <div className="text-[11.5px] text-softInk dark:text-softInk">{hoveredEdge.edge.label}</div>
        </div>
      )}
    </div>
  );
};

export default TimelineCanvasSvg;
