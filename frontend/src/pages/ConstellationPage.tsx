import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CanvasBottomHud } from '../components/CanvasBottomHud';
import { ForceConstellationSvg } from '../components/ForceConstellationSvg';
import { GraphStudioBar } from '../components/GraphStudioBar';
import { PathFinderBanner } from '../components/PathFinderBanner';
import { ThinkerInspector } from '../components/ThinkerInspector';
import { useCanvasCamera } from '../hooks/useCanvasCamera';
import { useForceSimulation } from '../hooks/useForceSimulation';
import type { PathResult } from '../hooks/usePathFinder';
import type {
  CurriculumPack,
  EdgeRelationType,
  ScopedThinker,
  TourStop,
  UserProfile,
} from '../types/atlas';
import { buildScopedUniverse } from '../utils/graphLayouts';

export interface ConstellationPageProps {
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
  readonly onSaveCoord: (scope: string, thinkerId: string, xy: readonly [number, number]) => void;
  readonly onCopyThinkerPrompt: (thinker: ScopedThinker) => void;
  readonly onOpenCreateCard: (thinker: ScopedThinker) => void;
  readonly onOpenCardsDrawer: () => void;
  readonly onOpenAddEdge: (thinkers: readonly ScopedThinker[], defaultSrc: string | null) => void;
}

export const ConstellationPage: React.FC<ConstellationPageProps> = ({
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
  onSaveCoord,
  onCopyThinkerPrompt,
  onOpenCreateCard,
  onOpenCardsDrawer,
  onOpenAddEdge,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [edgeFilter, setEdgeFilter] = useState<'all' | EdgeRelationType>('all');
  const [inspectorOpen, setInspectorOpen] = useState(true);

  const universe = useMemo(() => buildScopedUniverse(pack, user, scope), [pack, user, scope]);
  const savedCoords = useMemo(() => user.savedCoords[scope] ?? {}, [user.savedCoords, scope]);
  const activeWeekObj = useMemo(
    () => (scope === 'ALL' ? null : pack.weeks.find((w) => w.id === scope) ?? pack.weeks[0]),
    [pack.weeks, scope],
  );

  const { nodes, nodesRef, startDrag, moveDrag, endDrag, reheat } = useForceSimulation({
    thinkers: universe.thinkers,
    edges: universe.edges,
    scope,
    savedCoords,
    repulsion: user.settings.physicsRepulsion,
    nodeScale: user.settings.nodeScale,
  });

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

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (nodesRef.current.length > 0) {
        fitPoints(svgRef.current, nodesRef.current, inspectorVisible, false);
      }
    }, 30);
    return () => window.clearTimeout(timer);
  }, [scope, fitPoints, inspectorVisible, nodesRef]);

  useEffect(() => {
    if (!tourActive || !tourStop) return;
    const node = nodesRef.current.find((n) => n.id === tourStop.thinkerId);
    if (node) {
      flyTo(svgRef.current, node.x, node.y, inspectorVisible, Math.max(cam.k, 1.0), true);
    }
  }, [tourActive, tourStop, flyTo, inspectorVisible, nodesRef]);

  const handleSelectNode = (id: string) => {
    if (pathModeActive) {
      onPathPick(id, universe.thinkers, universe.edges);
      onSelectThinkerId(id);
      return;
    }
    onSelectThinkerId(id);
    setInspectorOpen(true);
  };

  const handleJumpThinker = (id: string) => {
    onSelectThinkerId(id);
    setInspectorOpen(true);
    const node = nodesRef.current.find((n) => n.id === id);
    if (node) {
      flyTo(svgRef.current, node.x, node.y, inspectorVisible, Math.max(cam.k, 1.02), true);
    }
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

      {/* Subtle Cartographic Plate Title below GraphStudioBar */}
      <div className="pointer-events-none absolute left-6 top-[112px] z-10">
        <div className="font-mono text-[10.5px] font-medium tracking-[0.14em] text-graphite dark:text-graphite uppercase">
          {activeWeekObj ? `PLATE · ${activeWeekObj.id} · CONSTELLATION` : 'PANORAMA ATLAS · 12 WEEKS'}
        </div>
        <h1 className="mt-0.5 font-serif text-[21px] font-semibold text-ink dark:text-ink">
          {activeWeekObj ? `${activeWeekObj.theme} · 思想星图` : 'PPE 全景思想星图'}
        </h1>
        <p className="mt-0.5 text-[12px] text-graphite dark:text-graphite">
          {universe.thinkers.length} 位思想家 · {universe.edges.length} 条思想脉络
        </p>
      </div>

      <ForceConstellationSvg
        svgRef={svgRef}
        nodes={nodes}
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
        onSelectThinker={handleSelectNode}
        onStartNodeDrag={startDrag}
        onMoveNodeDrag={moveDrag}
        onEndNodeDrag={() => {
          const moved = endDrag();
          if (moved) onSaveCoord(scope, moved.id, [moved.x, moved.y]);
        }}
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
        onJumpThinker={handleJumpThinker}
        onCopyPrompt={onCopyThinkerPrompt}
        onCreateCard={onOpenCreateCard}
        onOpenCardsDrawer={onOpenCardsDrawer}
      />

      <CanvasBottomHud
        mode="constellation"
        scope={scope}
        scopeLabel={universe.label}
        inspectorVisible={inspectorVisible}
        zoomPercent={Math.round(cam.k * 100)}
        edgeFilter={edgeFilter}
        onChangeEdgeFilter={setEdgeFilter}
        onZoomIn={() => zoomCenter(1.18, svgRef.current)}
        onZoomOut={() => zoomCenter(0.84, svgRef.current)}
        onFitView={() => fitPoints(svgRef.current, nodesRef.current, inspectorVisible, true)}
        onReheat={reheat}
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

export default ConstellationPage;
