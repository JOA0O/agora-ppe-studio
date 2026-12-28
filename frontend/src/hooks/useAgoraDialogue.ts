import { useCallback, useMemo, useState } from 'react';
import {
  buildComposerTurn,
  buildDailyPropositionTurn,
  buildFollowUpTurn,
  FLAGSHIP_FREE_WILL_THREAD,
} from '../data/conceptGlossary';
import { APP_BRAND } from '../data/uiConfig';
import type {
  QuickModeId,
  SocraticFollowUpKind,
  SocraticTurn,
  WeekModule,
} from '../types/atlas';

export interface AgoraDialogueState {
  readonly activeThreadId: string;
  readonly isFlagship: boolean;
  readonly currentTopicTitle: string;
  readonly turns: readonly SocraticTurn[];
  readonly activeTerm: string | null;
  readonly quickMode: QuickModeId;
  readonly setQuickMode: (mode: QuickModeId) => void;
  readonly selectFlagship: () => void;
  readonly selectWeekThread: (weekId: string) => void;
  readonly openConceptTerm: (term: string) => void;
  readonly closeConceptSidebar: () => void;
  readonly appendFollowUp: (kind: SocraticFollowUpKind, sourceTurn: SocraticTurn) => string;
  readonly submitUserPrompt: (
    text: string,
    opts?: { readonly threadKey?: string; readonly mode?: QuickModeId; readonly topicTitle?: string },
  ) => string;
  readonly resetCurrentThread: () => void;
}

export function useAgoraDialogue(
  activeWeek: WeekModule,
  activeDay: number,
): AgoraDialogueState {
  // Default to the flagship "自由意志与决定论" showcase thread on first load
  const [activeThreadId, setActiveThreadId] = useState<string>(APP_BRAND.flagshipThreadId);
  const [extraTurnsByKey, setExtraTurnsByKey] = useState<Readonly<Record<string, readonly SocraticTurn[]>>>({});
  // Right Concept Card Sidebar is COLLAPSED by default; slides out when clicking any highlighted term
  const [activeTerm, setActiveTerm] = useState<string | null>(null);
  const [quickMode, setQuickMode] = useState<QuickModeId>('流派交锋');

  const isFlagship = activeThreadId === APP_BRAND.flagshipThreadId;
  const threadStorageKey = isFlagship
    ? APP_BRAND.flagshipThreadId
    : `${activeWeek.id}-D${activeDay}`;

  const baseTurns = useMemo<readonly SocraticTurn[]>(() => {
    if (isFlagship) {
      return FLAGSHIP_FREE_WILL_THREAD.initialTurns;
    }
    const dp =
      activeWeek.dailyPropositions.find((x) => x.day === activeDay) ??
      activeWeek.dailyPropositions[0];
    const thinker =
      activeWeek.thinkers.find((t) => t.id === dp.thinkerId) ??
      activeWeek.thinkers[0];
    return [buildDailyPropositionTurn(activeWeek, dp, thinker)];
  }, [isFlagship, activeWeek, activeDay]);

  const turns = useMemo<readonly SocraticTurn[]>(() => {
    const extras = extraTurnsByKey[threadStorageKey] ?? [];
    return [...baseTurns, ...extras];
  }, [baseTurns, extraTurnsByKey, threadStorageKey]);

  const currentTopicTitle = isFlagship
    ? FLAGSHIP_FREE_WILL_THREAD.title
    : `${activeWeek.id} · ${activeWeek.theme}`;

  const selectFlagship = useCallback(() => {
    setActiveThreadId(APP_BRAND.flagshipThreadId);
  }, []);

  const selectWeekThread = useCallback((weekId: string) => {
    setActiveThreadId(weekId);
  }, []);

  const openConceptTerm = useCallback((term: string) => {
    setActiveTerm((prev) => (prev === term ? prev : term));
  }, []);

  const closeConceptSidebar = useCallback(() => {
    setActiveTerm(null);
  }, []);

  const appendFollowUp = useCallback(
    (kind: SocraticFollowUpKind, sourceTurn: SocraticTurn): string => {
      const nextIndex = turns.length + 1;
      const newTurn = buildFollowUpTurn(
        kind,
        sourceTurn,
        nextIndex,
        isFlagship ? undefined : activeWeek,
      );
      setExtraTurnsByKey((prev) => ({
        ...prev,
        [threadStorageKey]: [...(prev[threadStorageKey] ?? []), newTurn],
      }));
      return newTurn.id;
    },
    [turns.length, isFlagship, activeWeek, threadStorageKey],
  );

  const submitUserPrompt = useCallback(
    (
      text: string,
      opts?: { readonly threadKey?: string; readonly mode?: QuickModeId; readonly topicTitle?: string },
    ): string => {
      const clean = text.trim();
      const targetKey = opts?.threadKey ?? threadStorageKey;
      const targetMode = opts?.mode ?? quickMode;
      const targetTitle = opts?.topicTitle ?? currentTopicTitle;
      const existingLen = (extraTurnsByKey[targetKey]?.length ?? 0) + 1;
      const newTurn = buildComposerTurn(clean, targetMode, existingLen + 1, targetTitle);
      setExtraTurnsByKey((prev) => ({
        ...prev,
        [targetKey]: [...(prev[targetKey] ?? []), newTurn],
      }));
      return newTurn.id;
    },
    [extraTurnsByKey, quickMode, currentTopicTitle, threadStorageKey],
  );

  const resetCurrentThread = useCallback(() => {
    setExtraTurnsByKey((prev) => ({ ...prev, [threadStorageKey]: [] }));
  }, [threadStorageKey]);

  return {
    activeThreadId,
    isFlagship,
    currentTopicTitle,
    turns,
    activeTerm,
    quickMode,
    setQuickMode,
    selectFlagship,
    selectWeekThread,
    openConceptTerm,
    closeConceptSidebar,
    appendFollowUp,
    submitUserPrompt,
    resetCurrentThread,
  };
}
