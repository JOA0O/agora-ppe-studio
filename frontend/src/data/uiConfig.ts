import type {
  DebateNodeKind,
  DebateStyleId,
  EdgeRelationType,
  MarginNoteTag,
  PdfNoteTag,
  QuickModeId,
  SocraticFollowUpKind,
  StanceChoice,
  ThemeId,
  ThinkerStudyStatus,
} from '../types/atlas';

export const APP_BRAND = {
  name: 'Agora · 雅典广场',
  shortName: 'Agora',
  tagline: '苏格拉底思辨与 PPE 学习工作室',
  globalScopeId: 'ALL',
  flagshipThreadId: 'free-will-determinism',
} as const;

export const NAV_ROUTES = [
  { path: '/', label: '广场思辨', mode: 'agora', matchPrefix: '/' },
  { path: '/library', label: '原典书库', mode: 'library', matchPrefix: '/library' },
  { path: '/constellation', label: '知识图谱', mode: 'atlas', matchPrefix: '/constellation' },
] as const;

export const ATLAS_SUB_ROUTES = [
  { path: '/constellation', label: '思想星图' },
  { path: '/timeline', label: '历史时间轴' },
  { path: '/debate', label: '命题辩论树' },
] as const;

export const CHAT_DEPTH_OPTIONS = [
  {
    id: 'beginner',
    label: '零基础导读',
    desc: '先用生活直觉讲懂，再温和引出概念',
    placeholder: '随时问任何哲学、政治或经济学问题（不用先选章节）...',
  },
  {
    id: 'socratic',
    label: '深入思辨',
    desc: '苏格拉底反诘、检验隐含前提与学派交锋',
    placeholder: '抛出你的观点、反例或原典疑问，展开苏格拉底交锋...',
  },
] as const;

export const BEGINNER_STARTER_PROMPTS = [
  {
    title: '自由意志是错觉吗？',
    question: '如果大脑和宇宙都遵循物理规律，人类真的有“自由意志”吗？请用通俗例子带我入门。',
    tag: '哲学入门',
  },
  {
    title: '为什么大家越卷越累？',
    question: '为什么明明每个人都在理性努力（比如加班或抢学区房），结果大家反而都更累了？',
    tag: '博弈论入门',
  },
  {
    title: '太阳明天一定会升起吗？',
    question: '过去太阳每天都升起，为什么哲学家休谟却说这不能证明明天太阳一定会升起？',
    tag: '认识论入门',
  },
] as const;

export const PROPOSITION_SOURCE_TABS = [
  {
    id: 'study',
    label: '根据最近学习',
    shortLabel: '最近学习',
    desc: '结合系统路线章节、原典阅读批注与概念卡拟题',
  },
  {
    id: 'chat',
    label: '根据最近所聊',
    shortLabel: '最近所聊',
    desc: '顺着你最近对话里的问题与概念继续延伸拟题',
  },
] as const;

export const QUICK_MODE_OPTIONS: readonly {
  readonly id: QuickModeId;
  readonly label: string;
  readonly placeholder: string;
}[] = [
  {
    id: '概念辨析',
    label: '概念辨析',
    placeholder: '输入要厘清边界的哲学术语或概念对...',
  },
  {
    id: '思想实验',
    label: '思想实验',
    placeholder: '提出思想实验或反例（如中文房间）...',
  },
  {
    id: '流派交锋',
    label: '流派交锋',
    placeholder: '继续追问、提出反例或写下你的立论...',
  },
  {
    id: '原典精读',
    label: '原典精读',
    placeholder: '贴入原典引文，拆解命题、前提与漏洞...',
  },
];

export const FOLLOW_UP_ACTIONS: readonly {
  readonly kind: SocraticFollowUpKind;
  readonly label: string;
}[] = [
  { kind: 'challenge', label: '质疑此前提' },
  { kind: 'compare', label: '对比其他流派' },
  { kind: 'real_case', label: '联系现实案例' },
];

export const VOLUME_EN_SUBTITLES: Readonly<Record<string, string>> = {
  V1: 'VOL.I · EPISTEMOLOGY & ETHICS',
  V2: 'VOL.II · POLITICAL PHILOSOPHY',
  V3: 'VOL.III · POLITICAL ECONOMY',
  V4: 'VOL.IV · CONTEMPORARY & AI',
};

export const VOLUME_ACCENT_CLASSES: Readonly<Record<string, { bar: string; text: string }>> = {
  V1: { bar: 'bg-academy', text: 'text-academy' },
  V2: { bar: 'bg-sage', text: 'text-sage' },
  V3: { bar: 'bg-ochre', text: 'text-ochre' },
  V4: { bar: 'bg-terracotta', text: 'text-terracotta' },
};

export const STANCE_OPTIONS: readonly {
  readonly value: StanceChoice;
  readonly label: string;
  readonly activeClass: string;
}[] = [
  {
    value: '赞同命题',
    label: '赞同命题',
    activeClass: 'border-sage bg-sage/10 text-sage font-semibold',
  },
  {
    value: '反驳命题',
    label: '反驳命题',
    activeClass: 'border-terracotta bg-terracotta/10 text-terracotta font-semibold',
  },
  {
    value: '取决于前提',
    label: '取决于前提',
    activeClass: 'border-academy bg-academy/10 text-academy font-semibold',
  },
];

export const THEME_OPTIONS: readonly {
  readonly id: ThemeId;
  readonly name: string;
  readonly desc: string;
}[] = [
  { id: 'agora-day', name: '日间 · 纸墨', desc: 'Paper & Ink' },
  { id: 'agora-night', name: '深夜 · 琥珀', desc: 'Slate & Amber' },
  { id: 'oxford', name: '牛津墨绿', desc: 'Oxford Study' },
  { id: 'blueprint', name: '建筑蓝图', desc: 'Blueprint Draft' },
];

export const ACCENT_SWATCHES: readonly { readonly hex: string; readonly label: string }[] = [
  { hex: '#2c4a6e', label: '学术蓝（日间默认）' },
  { hex: '#d8a24a', label: '琥珀金（深夜默认）' },
  { hex: '#9e4735', label: '暗陶土红' },
  { hex: '#3b6b52', label: '松石绿' },
  { hex: '#445c8a', label: '古典靛' },
  { hex: '#6b4e8a', label: '书院紫' },
];

export const DEBATE_STYLE_OPTIONS: readonly { readonly id: DebateStyleId; readonly label: string }[] = [
  { id: 'inquisitor', label: '严酷原典审问官' },
  { id: 'socratic', label: '苏格拉底助产术' },
  { id: 'oxford', label: '牛津 PPE 导师' },
  { id: 'four_lens', label: '四维透镜拆解' },
];

export const EDGE_FILTER_OPTIONS: readonly {
  readonly key: 'all' | EdgeRelationType;
  readonly label: string;
}[] = [
  { key: 'all', label: '全部连线' },
  { key: 'opposes', label: '仅对撞' },
  { key: 'extends', label: '继承' },
  { key: 'synthesizes', label: '综合' },
];

export const EDGE_STYLE_META: Readonly<
  Record<
    EdgeRelationType,
    {
      readonly label: string;
      readonly strokeVar: string;
      readonly dash: string;
      readonly badgeClass: string;
      readonly dotClass: string;
    }
  >
> = {
  opposes: {
    label: '对撞/反驳',
    strokeVar: 'rgb(var(--c-crimson))',
    dash: '5,4',
    badgeClass: 'bg-terracotta/10 text-terracotta border-terracotta/35',
    dotClass: 'bg-terracotta',
  },
  extends: {
    label: '继承/延伸',
    strokeVar: 'rgb(var(--c-accent))',
    dash: '',
    badgeClass: 'bg-academy/10 text-academy border-academy/35',
    dotClass: 'bg-academy',
  },
  synthesizes: {
    label: '综合/对话',
    strokeVar: 'rgb(var(--c-gold))',
    dash: '',
    badgeClass: 'bg-ochre/10 text-ochre border-ochre/35',
    dotClass: 'bg-ochre',
  },
};

export const THINKER_STATUS_META: Readonly<
  Record<
    ThinkerStudyStatus,
    {
      readonly label: string;
      readonly badgeClass: string;
    }
  >
> = {
  unlocked: { label: '已拆解', badgeClass: 'bg-sage/12 text-sage border-sage/35' },
  reading: { label: '研读中', badgeClass: 'bg-ochre/12 text-ochre border-ochre/35' },
  locked: { label: '待探索', badgeClass: 'bg-parchment text-graphite border-hairline' },
};

export const DEBATE_KIND_META: Readonly<
  Record<
    DebateNodeKind,
    {
      readonly label: string;
      readonly strokeVar: string;
      readonly badgeClass: string;
    }
  >
> = {
  claim: {
    label: '立论断言',
    strokeVar: 'rgb(var(--c-accent))',
    badgeClass: 'bg-academy/10 text-academy border-academy/35',
  },
  rebuttal: {
    label: '经典反击',
    strokeVar: 'rgb(var(--c-crimson))',
    badgeClass: 'bg-terracotta/10 text-terracotta border-terracotta/35',
  },
  synthesis: {
    label: '综合修正',
    strokeVar: 'rgb(var(--c-green))',
    badgeClass: 'bg-sage/10 text-sage border-sage/35',
  },
  extends: {
    label: '理论延展',
    strokeVar: 'rgb(var(--c-indigo))',
    badgeClass: 'bg-starlight/10 text-starlight border-starlight/35',
  },
  open: {
    label: '周终靶题',
    strokeVar: 'rgb(var(--c-purple))',
    badgeClass: 'bg-amethyst/10 text-amethyst border-amethyst/35',
  },
};

export const MARGIN_TAG_META: Readonly<
  Record<MarginNoteTag, { readonly fullLabel: string; readonly chipClass: string }>
> = {
  命: { fullLabel: '【命】核心命题', chipClass: 'bg-academy/10 text-academy border-academy/35' },
  前: { fullLabel: '【前】隐含前提', chipClass: 'bg-ochre/10 text-ochre border-ochre/35' },
  漏: { fullLabel: '【漏】可攻击漏洞', chipClass: 'bg-terracotta/10 text-terracotta border-terracotta/35' },
};

export const PDF_TAG_META: Readonly<
  Record<
    PdfNoteTag,
    {
      readonly label: string;
      readonly fullLabel: string;
      readonly chipClass: string;
      readonly highlightClass: string;
      readonly activeBorderClass: string;
      readonly pinBgClass: string;
    }
  >
> = {
  命: {
    label: '命',
    fullLabel: '【命】核心命题',
    chipClass: 'bg-academy/12 text-academy border-academy/35',
    highlightClass: 'bg-academy/25 hover:bg-academy/35 border-b border-academy/60',
    activeBorderClass: 'border-l-academy',
    pinBgClass: 'bg-academy text-onAcademy',
  },
  前: {
    label: '前',
    fullLabel: '【前】隐含前提',
    chipClass: 'bg-ochre/14 text-ochre border-ochre/40',
    highlightClass: 'bg-ochre/28 hover:bg-ochre/40 border-b border-ochre/65',
    activeBorderClass: 'border-l-ochre',
    pinBgClass: 'bg-ochre text-onAcademy',
  },
  漏: {
    label: '漏',
    fullLabel: '【漏】可攻击漏洞',
    chipClass: 'bg-terracotta/12 text-terracotta border-terracotta/35',
    highlightClass: 'bg-terracotta/25 hover:bg-terracotta/35 border-b border-terracotta/60',
    activeBorderClass: 'border-l-terracotta',
    pinBgClass: 'bg-terracotta text-onAcademy',
  },
  思: {
    label: '思',
    fullLabel: '【思】批注/摘录',
    chipClass: 'bg-sage/12 text-sage border-sage/35',
    highlightClass: 'bg-sage/25 hover:bg-sage/35 border-b border-sage/60',
    activeBorderClass: 'border-l-sage',
    pinBgClass: 'bg-sage text-onAcademy',
  },
};

export const DOMAIN_VAR_PALETTE: readonly string[] = [
  'rgb(var(--c-accent))',
  'rgb(var(--c-crimson))',
  'rgb(var(--c-gold))',
  'rgb(var(--c-green))',
  'rgb(var(--c-indigo))',
  'rgb(var(--c-purple))',
];

export const ROMAN_NUMERALS = ['I.', 'II.', 'III.', 'IV.', 'V.'] as const;

export const PROMPT_VAR_HINT =
  '可用变量：{{proposition}} {{stance}} {{reflection}} {{thinker}} {{work}} {{weekTitle}} {{nextTopic}}';
