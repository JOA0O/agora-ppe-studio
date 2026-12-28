import React, { useRef, useState } from 'react';
import { DEBATE_KIND_META } from '../data/uiConfig';
import type { CameraState } from '../hooks/useCanvasCamera';
import type { DebateTreeLayout } from '../utils/graphLayouts';

export interface DebateTreeSvgProps {
  readonly svgRef: React.RefObject<SVGSVGElement | null>;
  readonly layout: DebateTreeLayout;
  readonly cam: CameraState;
  readonly selectedDebateId: string | null;
  readonly onWheelZoom: (factor: number, clientX: number, clientY: number) => void;
  readonly onPanBy: (dx: number, dy: number) => void;
  readonly onSelectNode: (id: string) => void;
  readonly onToggleCollapse: (id: string) => void;
}

export const DebateTreeSvg: React.FC<DebateTreeSvgProps> = ({
  svgRef,
  layout,
  cam,
  selectedDebateId,
  onWheelZoom,
  onPanBy,
  onSelectNode,
  onToggleCollapse,
}) => {
  const [isPanning, setIsPanning] = useState(false);
  const panPrevRef = useRef<{ x: number; y: number } | null>(null);

  const cardW = 228;
  const cardH = 80;
  const nodeMap: Record<string, (typeof layout.nodes)[number]> = {};
  layout.nodes.forEach((n) => {
    nodeMap[n.id] = n;
  });

  return (
    <svg
      ref={svgRef}
      onWheel={(e) => {
        e.preventDefault();
        onWheelZoom(e.deltaY < 0 ? 1.12 : 0.89, e.clientX, e.clientY);
      }}
      onMouseDown={(e) => {
        if ((e.target as Element).closest('[data-debate-node]')) return;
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
      <g transform={`translate(${cam.x.toFixed(1)}, ${cam.y.toFixed(1)}) scale(${cam.k.toFixed(3)})`}>
        {/* Cubic Bezier Branch Edges */}
        <g>
          {layout.edges.map((e, i) => {
            const a = nodeMap[e.from];
            const b = nodeMap[e.to];
            if (!a || !b) return null;
            const x1 = a.x + cardW;
            const y1 = a.y + cardH / 2;
            const x2 = b.x;
            const y2 = b.y + cardH / 2;
            const mx = (x1 + x2) / 2;
            const meta = DEBATE_KIND_META[e.kind];
            const hit = selectedDebateId === a.id || selectedDebateId === b.id;
            return (
              <path
                key={`de-${i}`}
                d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                fill="none"
                stroke={meta.strokeVar}
                strokeWidth={hit ? 2.2 : 1.4}
                strokeDasharray={e.kind === 'open' ? '5,4' : undefined}
                opacity={hit ? 0.92 : 0.52}
              />
            );
          })}
        </g>

        {/* Fine-Press Debate Cards */}
        <g>
          {layout.nodes.map((n) => {
            const meta = DEBATE_KIND_META[n.kind];
            const isSel = n.id === selectedDebateId;
            const titleText = n.title.length > 14 ? `${n.title.slice(0, 13)}…` : n.title;
            const summaryText = n.summary.length > 18 ? `${n.summary.slice(0, 17)}…` : n.summary;
            return (
              <g
                key={n.id}
                data-debate-node={n.id}
                transform={`translate(${n.x}, ${n.y})`}
                className="cursor-pointer"
                onClick={(ev) => {
                  ev.stopPropagation();
                  onSelectNode(n.id);
                }}
              >
                <rect
                  width={cardW}
                  height={cardH}
                  rx={10}
                  fill="rgb(var(--c-panel))"
                  stroke={isSel ? meta.strokeVar : 'var(--c-hairline-strong)'}
                  strokeWidth={isSel ? 2 : 1}
                  strokeDasharray={n.kind === 'open' ? '5,3' : undefined}
                />
                <rect x={0} y={0} width={4} height={cardH} rx={2} fill={meta.strokeVar} />
                <text x={14} y={21} fontSize={10} fontWeight={600} fill={meta.strokeVar}>
                  {n.speaker} · {n.turn}
                </text>
                <text
                  x={14}
                  y={42}
                  fontSize={13}
                  fontWeight={600}
                  fontFamily="Newsreader, Noto Serif SC, Songti SC, serif"
                  fill="rgb(var(--c-text))"
                >
                  {titleText}
                </text>
                <text x={14} y={62} fontSize={10.5} fill="rgb(var(--c-muted))">
                  {summaryText}
                </text>

                {n.totalKids > 0 && (
                  <g
                    transform={`translate(${cardW}, ${cardH / 2})`}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      onToggleCollapse(n.id);
                    }}
                  >
                    <circle r={9.5} fill="rgb(var(--c-panel))" stroke={meta.strokeVar} strokeWidth={1.3} />
                    <text textAnchor="middle" y={3.5} fontSize={11.5} fontWeight={700} fill={meta.strokeVar}>
                      {n.collapsed ? '+' : '−'}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </g>
    </svg>
  );
};

export default DebateTreeSvg;
