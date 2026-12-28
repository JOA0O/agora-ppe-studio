import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  ChatSession,
  CurriculumPack,
  LibraryBook,
  PropositionSourceMode,
  SuggestedProposition,
  UserProfile,
} from '../types/atlas';
import {
  buildChatContextDigest,
  buildStudyContextDigest,
  pickPropositionBatch,
} from '../utils/propositionEngine';

export interface PropositionSuggestionsState {
  readonly mode: PropositionSourceMode;
  readonly propositions: readonly SuggestedProposition[];
  readonly contextHint: string;
  readonly hasStudyContext: boolean;
  readonly hasChatContext: boolean;
  readonly generating: boolean;
  readonly generatedBy: 'local' | 'llm';
  readonly setMode: (mode: PropositionSourceMode) => void;
  readonly refreshPropositions: () => Promise<void>;
}

export function usePropositionSuggestions(
  pack: CurriculumPack,
  user: UserProfile,
  freeSessions: readonly ChatSession[],
  curriculumSessions: readonly ChatSession[],
  activeSession: ChatSession | null,
  llmReady: boolean,
): PropositionSuggestionsState {
  const [libraryBooks, setLibraryBooks] = useState<readonly LibraryBook[]>([]);
  const [userPickedMode, setUserPickedMode] = useState<PropositionSourceMode | null>(null);
  const [batchByMode, setBatchByMode] = useState<Readonly<Record<PropositionSourceMode, number>>>({
    study: 0,
    chat: 0,
  });
  const [llmItemsByMode, setLlmItemsByMode] = useState<
    Readonly<Record<PropositionSourceMode, readonly SuggestedProposition[] | null>>
  >({
    study: null,
    chat: null,
  });
  const [generating, setGenerating] = useState(false);

  const fetchedCatalogRef = useRef(false);

  // Lazily fetch library metadata once so PDF reading/annotations show real book titles
  useEffect(() => {
    if (fetchedCatalogRef.current) return;
    fetchedCatalogRef.current = true;
    void (async () => {
      try {
        const res = await fetch('/api/library/catalog', { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as { books?: readonly LibraryBook[] };
        if (Array.isArray(data.books)) {
          setLibraryBooks(data.books);
        }
      } catch {
        // Non-fatal: falls back to week/title context
      }
    })();
  }, []);

  const studyDigest = useMemo(
    () => buildStudyContextDigest(pack, user, curriculumSessions, libraryBooks),
    [pack, user, curriculumSessions, libraryBooks],
  );

  const chatDigest = useMemo(
    () => buildChatContextDigest(pack, freeSessions, activeSession),
    [pack, freeSessions, activeSession],
  );

  // Clear stale cached LLM items whenever the underlying context digest meaningfully changes
  const prevStudyDigestRef = useRef(studyDigest.llmDigest);
  const prevChatDigestRef = useRef(chatDigest.llmDigest);
  useEffect(() => {
    if (prevStudyDigestRef.current !== studyDigest.llmDigest) {
      prevStudyDigestRef.current = studyDigest.llmDigest;
      setLlmItemsByMode((prev) => ({ ...prev, study: null }));
    }
  }, [studyDigest.llmDigest]);

  useEffect(() => {
    if (prevChatDigestRef.current !== chatDigest.llmDigest) {
      prevChatDigestRef.current = chatDigest.llmDigest;
      setLlmItemsByMode((prev) => ({ ...prev, chat: null }));
    }
  }, [chatDigest.llmDigest]);

  const effectiveMode: PropositionSourceMode = useMemo(() => {
    if (userPickedMode) return userPickedMode;
    if (activeSession && activeSession.turns.length > 0) {
      return activeSession.kind === 'curriculum' ? 'study' : 'chat';
    }
    if (studyDigest.hasContext) return 'study';
    return 'chat';
  }, [userPickedMode, activeSession, studyDigest.hasContext]);

  const activeDigest = effectiveMode === 'study' ? studyDigest : chatDigest;
  const cachedLlm = llmItemsByMode[effectiveMode];

  const propositions = useMemo(() => {
    if (cachedLlm && cachedLlm.length > 0) return cachedLlm;
    return pickPropositionBatch(activeDigest.candidates, batchByMode[effectiveMode], 3);
  }, [cachedLlm, activeDigest.candidates, batchByMode, effectiveMode]);

  const generatedBy: 'local' | 'llm' =
    cachedLlm && cachedLlm.length > 0 ? 'llm' : 'local';

  const setMode = useCallback((nextMode: PropositionSourceMode) => {
    setUserPickedMode(nextMode);
  }, []);

  const refreshPropositions = useCallback(async () => {
    const mode = effectiveMode;
    const digest = mode === 'study' ? studyDigest : chatDigest;

    if (!llmReady) {
      setLlmItemsByMode((prev) => ({ ...prev, [mode]: null }));
      setBatchByMode((prev) => ({ ...prev, [mode]: prev[mode] + 1 }));
      return;
    }

    setGenerating(true);
    try {
      const excludeTitles = propositions.map((p) => p.title);
      const res = await fetch('/api/chat/propositions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          contextSummary: digest.llmDigest,
          excludeTitles,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        propositions?: readonly SuggestedProposition[];
      };
      if (data.ok && Array.isArray(data.propositions) && data.propositions.length > 0) {
        setLlmItemsByMode((prev) => ({ ...prev, [mode]: data.propositions ?? null }));
      } else {
        setLlmItemsByMode((prev) => ({ ...prev, [mode]: null }));
        setBatchByMode((prev) => ({ ...prev, [mode]: prev[mode] + 1 }));
      }
    } catch {
      setLlmItemsByMode((prev) => ({ ...prev, [mode]: null }));
      setBatchByMode((prev) => ({ ...prev, [mode]: prev[mode] + 1 }));
    } finally {
      setGenerating(false);
    }
  }, [effectiveMode, studyDigest, chatDigest, llmReady, propositions]);

  return {
    mode: effectiveMode,
    propositions,
    contextHint: activeDigest.contextHint,
    hasStudyContext: studyDigest.hasContext,
    hasChatContext: chatDigest.hasContext,
    generating,
    generatedBy,
    setMode,
    refreshPropositions,
  };
}
