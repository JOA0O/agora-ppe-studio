import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CanvasBottomHud } from '../components/CanvasBottomHud';
import { GraphStudioBar } from '../components/GraphStudioBar';
import { PathFinderBanner } from '../components/PathFinderBanner';
import { ThinkerInspector } from '../components/ThinkerInspector';
import { TimelineCanvasSvg } from '../components/TimelineCanvasSvg';
import { useCanvasCamera } from '../hooks/useCanvasCamera';
import type { PathResult } from '../hooks/usePathFinder';
import type {
  CurriculumPack,
  EdgeRelationType,
  ScopedThinker,
  TourStop,
  UserProfile,
} from '../types/atlas';
import { buildScopedUniverse, computeTimelineLayout } from '../utils/graphLayouts';

export interface TimelinePageProps {
  readonly pack: CurriculumPack;
  readonly user: UserProfile;
  readonly scope: string;
  readonly focusMode: boolean;
  readonly selectedThinkerId: string | null;
  readonly onSelectThinkerId: (id: string) => void;
  readonly pathModeActive: boolean;
  readonly pathPicks: readonly string[];
  readonly pathResult: PathResult | null;
  readonly pathStatusText: string;
  readonly onPathPick: (id: string, thinkers: readonly ScopedThinker[], edges: ReturnType<typeof buildScopedUniverse>['edges']) => void;
  readonly onExitPathMode: () => void;
  readonly onScopeChange: (scope: string) => void;
  readonly onTogglePathMode: () => void;
  readonly onStartTour: () => void;
  readonly tourActive: boolean;
  readonly tourWeekId: string;
  readonly tourIndex: number;
  readonly tourTotal: number;
  readonly tourStop: TourStop | null;
  readonly onTourStep: (delta: number) => void;
  readonly onTourStop: () => void;
  readonly onTourJumpArena: () => void;
  readonly onCycleStatus: (thinkerId: string) => void;
  readonly onCopyThinkerPrompt: (thinker: ScopedThinker) => void;
  readonly onOpenCreateCard: (thinker: ScopedThinker) => void;
  readonly onOpenCardsDrawer: () => void;
  readonly onOpenAddEdge: (thinkers: readonly ScopedThinker[], defaultSrc: string | null) => void;
}

export const TimelinePage: React.FC<TimelinePageProps> = ({
  pack,
  user,
  scope,
  focusMode,
  selectedThinkerId,
  onSelectThinkerId,
  pathModeActive,
  pathPicks,
  pathResult,
  pathStatusText,
  onPathPick,
  onExitPathMode,
  onScopeChange,
  onTogglePathMode,
  onStartTour,
  tourActive,
  tourWeekId,
  tourIndex,
  tourTotal,
  tourStop,
  onTourStep,
  onTourStop,
  onTourJumpArena,
  onCycleStatus,
  onCopyThinkerPrompt,
  onOpenCreateCard,
  onOpenCardsDrawer,
  onOpenAddEdge,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [edgeFilter, setEdgeFilter] = useState<'all' | EdgeRelationType>('all');
  const [inspectorOpen, setInspectorOpen] = useState(true);

  const universe = useMemo(() => buildScopedUniverse(pack, user, scope), [pack, user, scope]);
  const layout = useMemo(
    () => computeTimelineLayout(pack, universe, scope, user.settings.nodeScale),
    [pack, universe, scope, user.settings.nodeScale],
  );
  const { cam, flyTo, fitPoints, zoomAtPoint, zoomCenter, panBy } = useCanvasCamera(user.settings.autoFlyCamera);

  const effectiveThinkerId =
    selectedThinkerId && universe.thinkers.some((t) => t.id === selectedThinkerId)
      ? selectedThinkerId
      : universe.thinkers[0]?.id ?? null;

  const selectedThinker = useMemo(
    () => universe.thinkers.find((t) => t.id === effectiveThinkerId) ?? null,
    [universe.thinkers, effectiveThinkerId],
  );

  const inspectorVisible = inspectorOpen && !focusMode;

  const fitPts = useMemo(
    () => [{ x: 40, y: 40 }, { x: layout.maxX, y: layout.maxY }, ...layout.nodes],
    [layout],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fitPoints(svgRef.current, fitPts, inspectorVisible, false);
    }, 25);
    return () => window.clearTimeout(timer);
  }, [scope, fitPts, fitPoints, inspectorVisible]);

  const handleSelect = (id: string) => {
    if (pathModeActive) {
      onPathPick(id, universe.thinkers, universe.edges);
      onSelectThinkerId(id);
      return;
    }
    onSelectThinkerId(id);
    setInspectorOpen(true);
  };

  const handleJump = (id: string) => {
    onSelectThinkerId(id);
    setInspectorOpen(true);
    const n = layout.nodes.find((x) => x.id === id);
    if (n) flyTo(svgRef.current, n.x, n.y, inspectorVisible, Math.max(cam.k, 0.95), true);
  };

  return (
    <main className="agora-paper-canvas relative h-screen w-screen overflow-hidden pt-[52px]">
      <GraphStudioBar
        pack={pack}
        scope={scope}
        inspectorVisible={inspectorVisible}
        showPathAndTour={true}
        pathModeActive={pathModeActive}
        tourActive={tourActive}
        onScopeChange={onScopeChange}
        onTogglePathMode={onTogglePathMode}
        onStartTour={onStartTour}
      />

      <TimelineCanvasSvg
        svgRef={svgRef}
        layout={layout}
        edges={universe.edges}
        scope={scope}
        cam={cam}
        edgeFilter={edgeFilter}
        selectedThinkerId={effectiveThinkerId}
        pathPicks={pathPicks}
        pathResult={pathResult}
        thinkerStatus={user.thinkerStatus}
        settings={user.settings}
        onWheelZoom={(f, x, y) => zoomAtPoint(f, x, y, svgRef.current)}
        onPanBy={panBy}
        onSelectThinker={handleSelect}
      />

      <PathFinderBanner
        open={pathModeActive}
        inspectorVisible={inspectorVisible}
        statusText={pathStatusText}
        onExit={onExitPathMode}
      />

      <ThinkerInspector
        thinker={selectedThinker}
        open={inspectorVisible}
        status={selectedThinker ? user.thinkerStatus[selectedThinker.id] ?? 'locked' : 'locked'}
        allThinkers={universe.thinkers}
        edges={universe.edges}
        cards={user.cards}
        onClose={() => setInspectorOpen(false)}
        onCycleStatus={onCycleStatus}
        onJumpThinker={handleJump}
        onCopyPrompt={onCopyThinkerPrompt}
        onCreateCard={onOpenCreateCard}
        onOpenCardsDrawer={onOpenCardsDrawer}
      />

      <CanvasBottomHud
        mode="timeline"
        scope={scope}
        scopeLabel={universe.label}
        inspectorVisible={inspectorVisible}
        zoomPercent={Math.round(cam.k * 100)}
        edgeFilter={edgeFilter}
        onChangeEdgeFilter={setEdgeFilter}
        onZoomIn={() => zoomCenter(1.18, svgRef.current)}
        onZoomOut={() => zoomCenter(0.84, svgRef.current)}
        onFitView={() => fitPoints(svgRef.current, fitPts, inspectorVisible, true)}
        onAddEdge={() => onOpenAddEdge(universe.thinkers, effectiveThinkerId)}
        tourActive={tourActive}
        tourWeekId={tourWeekId}
        tourIndex={tourIndex}
        tourTotal={tourTotal}
        tourStop={tourStop}
        onTourStep={onTourStep}
        onTourStop={onTourStop}
        onTourJumpArena={onTourJumpArena}
      />
    </main>
  );
};

export default TimelinePage;
