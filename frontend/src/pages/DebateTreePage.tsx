import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CanvasBottomHud } from '../components/CanvasBottomHud';
import { DebateInspector } from '../components/DebateInspector';
import { DebateTreeSvg } from '../components/DebateTreeSvg';
import { GraphStudioBar } from '../components/GraphStudioBar';
import { useCanvasCamera } from '../hooks/useCanvasCamera';
import type { CurriculumPack, DebateNode, UserProfile } from '../types/atlas';
import { buildScopedUniverse, computeDebateTreeLayout } from '../utils/graphLayouts';

export interface DebateTreePageProps {
  readonly pack: CurriculumPack;
  readonly user: UserProfile;
  readonly weekScope: string;
  readonly focusMode: boolean;
  readonly onScopeChange: (scope: string) => void;
  readonly onAddChildBranch: (weekId: string, parentId: string | null) => void;
  readonly onDeleteCustomBranch: (weekId: string, nodeId: string) => void;
  readonly onCopyDebatePrompt: (node: DebateNode) => void;
  readonly onJumpToThinker: (weekId: string, thinkerId: string) => void;
}

export const DebateTreePage: React.FC<DebateTreePageProps> = ({
  pack,
  user,
  weekScope,
  focusMode,
  onScopeChange,
  onAddChildBranch,
  onDeleteCustomBranch,
  onCopyDebatePrompt,
  onJumpToThinker,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(true);

  const universe = useMemo(() => buildScopedUniverse(pack, user, weekScope), [pack, user, weekScope]);
  const activeWeekObj = useMemo(
    () => pack.weeks.find((w) => w.id === weekScope) ?? pack.weeks[0],
    [pack.weeks, weekScope],
  );
  const layout = useMemo(
    () => computeDebateTreeLayout(universe.debateNodes, collapsed),
    [universe.debateNodes, collapsed],
  );
  const { cam, fitPoints, zoomAtPoint, zoomCenter, panBy } = useCanvasCamera(user.settings.autoFlyCamera);

  const effectiveId =
    selectedId && universe.debateNodes.some((n) => n.id === selectedId)
      ? selectedId
      : universe.debateNodes[0]?.id ?? null;

  const selectedNode = useMemo(
    () => universe.debateNodes.find((n) => n.id === effectiveId) ?? null,
    [universe.debateNodes, effectiveId],
  );

  const isCustomNode = Boolean(
    effectiveId && (user.customDebateNodes[weekScope] ?? []).some((n) => n.id === effectiveId),
  );

  const inspectorVisible = inspectorOpen && !focusMode;

  const fitPts = useMemo(
    () => layout.nodes.flatMap((n) => [{ x: n.x, y: n.y }, { x: n.x + 228, y: n.y + 80 }]),
    [layout.nodes],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (fitPts.length > 0) fitPoints(svgRef.current, fitPts, inspectorVisible, false);
    }, 25);
    return () => window.clearTimeout(timer);
  }, [weekScope, fitPts, fitPoints, inspectorVisible]);

  const toggleCollapse = (id: string) => {
    setCollapsed((prev) => {
      const nxt = new Set(prev);
      if (nxt.has(id)) nxt.delete(id);
      else nxt.add(id);
      return nxt;
    });
  };

  return (
    <main className="agora-paper-canvas relative h-screen w-screen overflow-hidden pt-[52px]">
      <GraphStudioBar
        pack={pack}
        scope={weekScope}
        inspectorVisible={inspectorVisible}
        showPathAndTour={false}
        pathModeActive={false}
        tourActive={false}
        onScopeChange={onScopeChange}
      />

      <div className="pointer-events-none absolute left-6 top-[112px] z-10">
        <div className="font-mono text-[10.5px] font-medium tracking-[0.14em] text-graphite dark:text-graphite uppercase">
          DIALECTIC TREE · {activeWeekObj.id}
        </div>
        <h1 className="mt-0.5 font-serif text-[20px] font-semibold text-ink dark:text-ink">
          {activeWeekObj.theme} · 命题辩论树
        </h1>
      </div>

      <DebateTreeSvg
        svgRef={svgRef}
        layout={layout}
        cam={cam}
        selectedDebateId={effectiveId}
        onWheelZoom={(f, x, y) => zoomAtPoint(f, x, y, svgRef.current)}
        onPanBy={panBy}
        onSelectNode={(id) => {
          setSelectedId(id);
          setInspectorOpen(true);
        }}
        onToggleCollapse={toggleCollapse}
      />

      <DebateInspector
        node={selectedNode}
        open={inspectorVisible}
        isCustom={isCustomNode}
        allThinkers={universe.thinkers}
        onClose={() => setInspectorOpen(false)}
        onAddChildBranch={(pid) => onAddChildBranch(weekScope, pid)}
        onCopyPrompt={onCopyDebatePrompt}
        onJumpToThinker={(tid) => onJumpToThinker(weekScope, tid)}
        onDeleteCustom={(nid) => onDeleteCustomBranch(weekScope, nid)}
      />

      <CanvasBottomHud
        mode="debate"
        scope={weekScope}
        scopeLabel={`${weekScope} 辩论树 · ${universe.debateNodes.length} 节点`}
        inspectorVisible={inspectorVisible}
        zoomPercent={Math.round(cam.k * 100)}
        edgeFilter="all"
        onChangeEdgeFilter={() => {}}
        onZoomIn={() => zoomCenter(1.18, svgRef.current)}
        onZoomOut={() => zoomCenter(0.84, svgRef.current)}
        onFitView={() => fitPoints(svgRef.current, fitPts, inspectorVisible, true)}
        onAddDebateBranch={() => onAddChildBranch(weekScope, effectiveId)}
        tourActive={false}
        tourWeekId={weekScope}
        tourIndex={0}
        tourTotal={0}
        tourStop={null}
        onTourStep={() => {}}
        onTourStop={() => {}}
        onTourJumpArena={() => {}}
      />
    </main>
  );
};

export default DebateTreePage;
