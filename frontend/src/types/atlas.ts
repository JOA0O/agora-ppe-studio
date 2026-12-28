export type ThemeId = 'agora-day' | 'agora-night' | 'oxford' | 'blueprint' | 'dark' | 'parchment';
export type DebateStyleId = 'inquisitor' | 'socratic' | 'oxford' | 'four_lens';
export type EdgeRelationType = 'opposes' | 'extends' | 'synthesizes';
export type ThinkerStudyStatus = 'locked' | 'reading' | 'unlocked';
export type DebateNodeKind = 'claim' | 'rebuttal' | 'synthesis' | 'extends' | 'open';
export type MarginNoteTag = '命' | '前' | '漏';
export type PdfNoteTag = '命' | '前' | '漏' | '思';
export type StanceChoice = '赞同命题' | '反驳命题' | '取决于前提';
export type QuickModeId = '概念辨析' | '思想实验' | '流派交锋' | '原典精读';
export type SocraticFollowUpKind = 'challenge' | 'compare' | 'real_case';
export type ChatDepthId = 'beginner' | 'socratic';
export type ChatSessionKind = 'free' | 'curriculum';
export type PropositionSourceMode = 'study' | 'chat';

export interface SuggestedProposition {
  readonly id: string;
  readonly title: string;
  readonly question: string;
  readonly source: PropositionSourceMode | 'starter';
  readonly sourceBadge: string;
  readonly reason: string;
  readonly weekId?: string;
  readonly generatedBy?: 'local' | 'llm';
}

export interface LlmProviderPreset {
  readonly id: string;
  readonly name: string;
  readonly baseUrl: string;
  readonly defaultModel: string;
  readonly models: readonly string[];
  readonly requiresKey: boolean;
  readonly hint: string;
}

export interface LlmPublicConfig {
  readonly provider: string;
  readonly baseUrl: string;
  readonly model: string;
  readonly hasKey: boolean;
  readonly apiKeyMasked: string;
  readonly ready: boolean;
  readonly useProxy: boolean;
  readonly proxyUrl: string;
  readonly temperature: number;
  readonly presets: readonly LlmProviderPreset[];
}

export interface ChatSession {
  readonly id: string;
  readonly kind?: ChatSessionKind;
  readonly title: string;
  readonly depth: ChatDepthId;
  readonly weekId?: string;
  readonly chapterContext?: string;
  readonly archived?: boolean;
  readonly archivedAt?: string;
  readonly updatedAt: string;
  readonly turns: readonly SocraticTurn[];
}

export interface VolumeMeta {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly subtitle: string;
  readonly color: string;
  readonly weeks: readonly string[];
}

export interface ReadingItem {
  readonly title: string;
  readonly type: string;
  readonly note: string;
}

export interface ThinkerItem {
  readonly id: string;
  readonly name: string;
  readonly en: string;
  readonly year: number;
  readonly domain: string;
  readonly work: string;
  readonly quote: string;
  readonly summary: string;
  readonly propositions: readonly string[];
}

export interface ScopedThinker extends ThinkerItem {
  readonly weekId: string;
  readonly volId: string;
  readonly accentCol: string;
}

export interface GraphEdge {
  readonly id: string;
  readonly source: string;
  readonly target: string;
  readonly type: EdgeRelationType;
  readonly label: string;
  readonly weekId?: string;
  readonly isBridge?: boolean;
}

export interface RebuttalItem {
  readonly from: string;
  readonly angle: string;
  readonly text: string;
}

export interface DailyProposition {
  readonly id: string;
  readonly day: number;
  readonly thinkerId: string;
  readonly nextTopic: string;
  readonly proposition: string;
  readonly context: string;
  readonly rebuttals: readonly RebuttalItem[];
  readonly leadsTo: string;
}

export interface DebateNode {
  readonly id: string;
  readonly parentId: string | null;
  readonly kind: DebateNodeKind;
  readonly speaker: string;
  readonly turn: string;
  readonly title: string;
  readonly summary: string;
  readonly thinkers: readonly string[];
}

export interface WeekModule {
  readonly id: string;
  readonly volumeId: string;
  readonly order: number;
  readonly prereq: readonly string[];
  readonly title: string;
  readonly theme: string;
  readonly difficulty: string;
  readonly estHours: number;
  readonly coreQuestion: string;
  readonly readings: readonly ReadingItem[];
  readonly thinkers: readonly ThinkerItem[];
  readonly edges: readonly GraphEdge[];
  readonly dailyPropositions: readonly DailyProposition[];
  readonly debateTree: readonly DebateNode[];
}

export interface CurriculumPack {
  readonly packId: string;
  readonly name: string;
  readonly shortName: string;
  readonly version: string;
  readonly license?: string;
  readonly author?: string;
  readonly description: string;
  readonly volumes: readonly VolumeMeta[];
  readonly weeks: readonly WeekModule[];
  readonly globalBridgeEdges: readonly GraphEdge[];
}

export interface PackSummary {
  readonly packId: string;
  readonly name: string;
  readonly shortName: string;
  readonly version: string;
  readonly weeksCount: number;
  readonly description: string;
}

export interface PropProgressRecord {
  readonly stance?: StanceChoice;
  readonly reflection?: string;
  readonly done?: boolean;
  readonly doneDate?: string;
}

export interface ConceptCard {
  readonly id: string;
  readonly quarter: string;
  readonly thinkerId: string;
  readonly thinker: string;
  readonly work: string;
  readonly concept: string;
  readonly proposition: string;
  readonly boundary: string;
  readonly adversaries: string;
  readonly realCase: string;
  readonly mastery: string;
  readonly updatedAt: string;
}

export interface ConceptGlossaryEntry {
  readonly term: string;
  readonly en: string;
  readonly category: string;
  readonly definition: string;
  readonly philosophers: readonly {
    readonly name: string;
    readonly thinkerId?: string;
    readonly weekId?: string;
  }[];
  readonly premiseAndBoundary: string;
  readonly relatedTerms: readonly string[];
}

export interface SocraticCounterItem {
  readonly title: string;
  readonly body: string;
}

export interface SocraticTurn {
  readonly id: string;
  readonly turnIndex: number;
  readonly modeLabel: string;
  readonly logicNodeTitle: string;
  readonly logicNodeKind: 'thesis' | 'antithesis' | 'followup';
  readonly userQuestion: string;
  readonly coreIntuition: string;
  readonly paragraphs: readonly string[];
  readonly quote?: {
    readonly text: string;
    readonly source: string;
  };
  readonly counterPerspectives: readonly SocraticCounterItem[];
  readonly followUps?: readonly string[];
  readonly nextBridge?: string;
  readonly rawMarkdown?: string;
  readonly isStreaming?: boolean;
  readonly isOfflineDemo?: boolean;
  readonly errorMsg?: string;
  readonly defaultCounterExpanded?: boolean;
  readonly propId?: string;
  readonly thinkerId?: string;
}

export interface MarginNote {
  readonly id: string;
  readonly tag: MarginNoteTag;
  readonly book: string;
  readonly location: string;
  readonly content: string;
  readonly createdAt: string;
}

export interface StanceHistoryItem {
  readonly id: string;
  readonly date: string;
  readonly stage: string;
  readonly trigger: string;
  readonly before: string;
  readonly after: string;
  readonly keyInsight: string;
}

export interface UserSettings {
  readonly theme: ThemeId;
  readonly accentColor: string;
  readonly difficulty: string;
  readonly weeklyTargetHours: number;
  readonly debateStyle: DebateStyleId;
  readonly customPrompt: string;
  readonly blindFirst: boolean;
  readonly showYears: boolean;
  readonly showEnglish: boolean;
  readonly animateEdges: boolean;
  readonly autoFlyCamera: boolean;
  readonly physicsRepulsion: number;
  readonly nodeScale: number;
}

export interface NormalizedRect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface PdfAnnotation {
  readonly id: string;
  readonly bookId: string;
  readonly page: number;
  readonly kind: 'highlight' | 'pin' | 'page';
  readonly tag: PdfNoteTag;
  readonly quote: string;
  readonly note: string;
  readonly rects: readonly NormalizedRect[];
  readonly pin?: { readonly x: number; readonly y: number };
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface PdfReadingProgress {
  readonly page: number;
  readonly totalPages: number;
  readonly updatedAt: string;
}

export interface LibraryBook {
  readonly id: string;
  readonly weekId: string;
  readonly theme: string;
  readonly author: string;
  readonly title: string;
  readonly editionType: string;
  readonly category: 'zh' | 'original';
  readonly lang: string;
  readonly pages: number;
  readonly sizeMb: number;
  readonly source: string;
  readonly relPath: string;
}

export interface LibraryCatalogPayload {
  readonly books: readonly LibraryBook[];
  readonly stats: {
    readonly total: number;
    readonly zhCount: number;
    readonly originalCount: number;
    readonly zhTotalPages: number;
  };
}

export interface UserProfile {
  readonly schemaVersion: string;
  readonly activePackId: string;
  readonly activeWeekId: string;
  readonly activeDay: number;
  readonly updatedAt: string;
  readonly settings: UserSettings;
  readonly propProgress: Readonly<Record<string, PropProgressRecord>>;
  readonly thinkerStatus: Readonly<Record<string, ThinkerStudyStatus>>;
  readonly customDebateNodes: Readonly<Record<string, readonly DebateNode[]>>;
  readonly customEdges: Readonly<Record<string, readonly GraphEdge[]>>;
  readonly savedCoords: Readonly<Record<string, Readonly<Record<string, readonly [number, number]>>>>;
  readonly pdfAnnotations?: Readonly<Record<string, readonly PdfAnnotation[]>>;
  readonly pdfProgress?: Readonly<Record<string, PdfReadingProgress>>;
  readonly chatSessions?: readonly ChatSession[];
  readonly cards: readonly ConceptCard[];
  readonly marginNotes: readonly MarginNote[];
  readonly stanceHistory: readonly StanceHistoryItem[];
}

export interface BootstrapPayload {
  readonly packs: readonly PackSummary[];
  readonly activePack: CurriculumPack;
  readonly user: UserProfile;
  readonly promptPresets: Readonly<Record<DebateStyleId, string>>;
}

export interface SimNode {
  id: string;
  data: ScopedThinker;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export interface TourStop {
  readonly day: number;
  readonly propId: string;
  readonly thinkerId: string;
  readonly title: string;
  readonly subtitle: string;
}
