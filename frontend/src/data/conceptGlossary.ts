import type {
  ConceptGlossaryEntry,
  DailyProposition,
  QuickModeId,
  SocraticFollowUpKind,
  SocraticTurn,
  ThinkerItem,
  WeekModule,
} from '../types/atlas';

/**
 * Curated Philosophical & PPE Concept Glossary
 * Powering clickable inline term highlights and the slide-out right Concept Card Sidebar.
 */
export const CONCEPT_GLOSSARY: Readonly<Record<string, ConceptGlossaryEntry>> = {
  相容论: {
    term: '相容论',
    en: 'Compatibilism',
    category: '形而上学 · 自由意志',
    definition:
      '主张“物理决定论为真”与“人类拥有自由意志及道德责任”在逻辑上并不矛盾的哲学立场。只要行动者的行为源于其自身的欲望、性格与理性反思，而非外部强制，该行为便是自由的。',
    philosophers: [
      { name: '大卫·休谟', thinkerId: 'hume', weekId: 'W01' },
      { name: '丹尼尔·丹尼特' },
      { name: '哈里·法兰克福' },
    ],
    premiseAndBoundary:
      '相容论要求将“自由”从“本可以违背因果链做出不同选择”重新定义为“按自身未经强迫的意愿去行动”。若司法或伦理坚持“终极起源责任（Ultimate Sourcehood）”，相容论将面临康德与范·因瓦根的激烈挑战。',
    relatedTerms: ['硬决定论', '法兰克福反例', '二阶欲望', '先验自由', '道德责任'],
  },
  拉普拉斯妖: {
    term: '拉普拉斯妖',
    en: "Laplace's Demon",
    category: '科学哲学 · 决定论',
    definition:
      '法国数学家皮埃尔-西蒙·拉普拉斯于 1814 年提出的经典思想实验：若存在一个智者知晓宇宙中所有粒子在某一瞬间的精确位置与动量，并能解算全部牛顿力学方程，那么宇宙的过去与未来都将如当前一般清晰地呈现在它眼前。',
    philosophers: [
      { name: '拉普拉斯' },
      { name: '卡尔·波普尔', thinkerId: 'popper', weekId: 'W01' },
    ],
    premiseAndBoundary:
      '隐含了“经典力学完备性”与“无限算力可观测性”双重前提。混沌理论（对初值极度敏感）、热力学不可逆性与量子力学概率诠释均从科学内部动摇了这一决定论图景。',
    relatedTerms: ['硬决定论', '相容论', '量子非决定论', '可证伪性'],
  },
  硬决定论: {
    term: '硬决定论',
    en: 'Hard Determinism',
    category: '形而上学 · 自由意志',
    definition:
      '同时接受两个命题的激进立场：① 因果决定论为真（一切事件皆由先前状态与自然律唯一决定）；② 决定论与自由意志互不相容。由此必然推出：人类并不真正拥有自由意志，传统意义上的报应式道德责备缺乏根基。',
    philosophers: [
      { name: '霍尔巴赫' },
      { name: '斯宾诺莎' },
      { name: '格雷格·卡鲁索' },
    ],
    premiseAndBoundary:
      '硬决定论有力地冲击了“纯报复性刑罚”，推动司法转向预防与矫治；但其边界在于：若彻底取消主体责任，日常人际信任、承诺与道德情感（如斯特劳森所言“反应性态度”）将难以维系。',
    relatedTerms: ['拉普拉斯妖', '相容论', '自由意志主义', '道德责任'],
  },
  法兰克福反例: {
    term: '法兰克福反例',
    en: 'Frankfurt Cases',
    category: '伦理学 · 道德责任',
    definition:
      '哈里·法兰克福（1969）设计的经典思想实验：假设神经科学家在你脑中植入隐藏芯片，一旦探测到你打算放弃选择 A 就会强制你选 A；但最终你完全出于自身意愿选择了 A，芯片从未启动。这表明即便“你本不可能做出其他选择”，你依然负有道德责任。',
    philosophers: [
      { name: '哈里·法兰克福' },
      { name: '大卫·休谟', thinkerId: 'hume', weekId: 'W01' },
    ],
    premiseAndBoundary:
      '旨在击穿“替代可能性原则（PAP）”。反驳者指出：芯片之所以能提前探测“你打算放弃”，本身已经预设了决定论信号（“闪烁的自由”争议），因此对非相容论者存在循环论证嫌疑。',
    relatedTerms: ['相容论', '二阶欲望', '道德责任', '自由意志主义'],
  },
  自由意志主义: {
    term: '自由意志主义（形而上学）',
    en: 'Metaphysical Libertarianism',
    category: '形而上学 · 自由意志',
    definition:
      '与政治哲学的自由至上主义不同，形而上学自由意志主义主张：决定论与自由意志不相容，但人类确实拥有真实的“本可以另作选择”的自由，因此严格物理决定论必然为假（常诉诸行动者因果或量子非决定性）。',
    philosophers: [
      { name: '康德', thinkerId: 'kant', weekId: 'W01' },
      { name: '罗伯特·凯恩' },
    ],
    premiseAndBoundary:
      '直面最大的难题是“运气反驳（Luck Objection）”：如果大脑在完全相同的历史与心理状态下可以随机选 A 或选 B，那这种分叉究竟是主体的掌控，还是像掷骰子一样的纯粹偶然？',
    relatedTerms: ['先验自由', '量子非决定论', '硬决定论', '相容论'],
  },
  二阶欲望: {
    term: '二阶欲望',
    en: 'Second-Order Volition',
    category: '心灵哲学 · 行动理论',
    definition:
      '法兰克福区分了“一阶欲望”（想要做某事，如想抽烟）与“二阶欲望”（想要拥有或摆脱某种一阶欲望，如“我希望自己不想抽烟”）。人格自由不在于脱离因果，而在于行动与你经反思认同的二阶意志保持一致。',
    philosophers: [{ name: '哈里·法兰克福' }],
    premiseAndBoundary:
      '能精准解释“心甘情愿的瘾君子”与“痛苦挣扎的戒瘾者”的自由差异；但批评者追问：如果连二阶欲望也是早年教养或基因操纵的产物，更高阶的认同是否会陷入无限倒退？',
    relatedTerms: ['相容论', '法兰克福反例', '道德责任'],
  },
  道德责任: {
    term: '道德责任',
    en: 'Moral Responsibility',
    category: '伦理学 · 法哲学',
    definition:
      '判断一个行动者是否正当配得赞扬、责备、奖赏或惩罚的规范基础。现代争论聚焦于：道德责任究竟要求“形而上学的绝对起源自由”，还是只需“对理由具有回应能力（Reasons-Responsiveness）”？',
    philosophers: [
      { name: '康德', thinkerId: 'kant', weekId: 'W01' },
      { name: '彼得·斯特劳森' },
      { name: '汉娜·阿伦特', thinkerId: 'arendt', weekId: 'W03' },
    ],
    premiseAndBoundary:
      '在刑法与公共政策中，道德责任直接决定我们把犯罪视为“应受报应的恶行”还是“需被治理的结构性风险”；但过度消解个体责任又会导致科层制下“平庸之恶”的集体卸责。',
    relatedTerms: ['法兰克福反例', '平庸之恶', '先验自由', '相容论'],
  },
  先验自由: {
    term: '先验自由',
    en: 'Transcendental Freedom',
    category: '德国古典哲学 · 认识论',
    definition:
      '康德提出的概念：在自然现象界一切受物理因果必然性支配的同时，理性存在者在本体界（Noumena）拥有“自发开启一条新因果链条”的能力，这正是道德绝对律令得以成立的先验前提。',
    philosophers: [{ name: '康德', thinkerId: 'kant', weekId: 'W01' }],
    premiseAndBoundary:
      '康德承认先验自由无法被科学经验所证实，只能作为实践理性的“公设”。其失效边界在于现象界与本体界的二元割裂极难被当代自然主义心智哲学所接纳。',
    relatedTerms: ['物自体', '绝对律令', '相容论', '自由意志主义'],
  },
  量子非决定论: {
    term: '量子非决定论',
    en: 'Quantum Indeterminism',
    category: '科学哲学 · 物理学',
    definition:
      '依据量子力学哥本哈根诠释，微观粒子的波函数坍缩遵循内在的概率分布而非经典确定性轨迹。部分学者试图借此打破拉普拉斯式决定论的铁幕。',
    philosophers: [{ name: '卡尔·波普尔', thinkerId: 'popper', weekId: 'W01' }],
    premiseAndBoundary:
      '“非决定”不等于“自主可控”——微观随机性既可能在宏观神经尺度被退相干平均掉，即便放大到决策层面，纯随机选择也只是失控而非自由。',
    relatedTerms: ['拉普拉斯妖', '自由意志主义', '硬决定论'],
  },
  归纳问题: {
    term: '归纳问题',
    en: 'Problem of Induction',
    category: '认识论 · W01',
    definition:
      '大卫·休谟提出的根本质疑：无论太阳在过去升起过多少万次，我们都无法在逻辑上必然推出“明天太阳一定会升起”——因为“未来将与过去相似”这一自然齐一性前提本身无法在不循环论证的情况下被证明。',
    philosophers: [
      { name: '大卫·休谟', thinkerId: 'hume', weekId: 'W01' },
      { name: '卡尔·波普尔', thinkerId: 'popper', weekId: 'W01' },
    ],
    premiseAndBoundary:
      '终结了朴素经验主义对“绝对证实”的幻想；在金融与复杂系统中尤为致命（如塔勒布“火鸡与黑天鹅”寓言）。但实践科学仍依赖贝叶斯概率更新与可证伪性框架运作。',
    relatedTerms: ['可证伪性', '休谟铡刀', '范式转移', '反脆弱'],
  },
  休谟铡刀: {
    term: '休谟铡刀',
    en: "Hume's Guillotine (Is-Ought Gap)",
    category: '认识论与伦理学 · W01',
    definition:
      '从纯事实陈述（“是什么 / Is”）无法在逻辑上直接推导出规范价值判断（“应当如何 / Ought”）。任何从数据、自然演化或历史趋势直接推出道德义务的论证，都暗中偷渡了未经言明的价值前提。',
    philosophers: [
      { name: '大卫·休谟', thinkerId: 'hume', weekId: 'W01' },
      { name: '马克斯·韦伯', thinkerId: 'weber', weekId: 'W05' },
    ],
    premiseAndBoundary:
      '拆穿“社会达尔文主义”与“技术决定论”的利刃；但新亚里士多德主义（麦金太尔、菲利帕·富特）认为，带有功能目的的概念（如“好医生”“健康心脏”）本身就融合了事实与价值。',
    relatedTerms: ['归纳问题', '功利主义', '绝对律令'],
  },
  可证伪性: {
    term: '可证伪性',
    en: 'Falsifiability',
    category: '科学哲学 · W01',
    definition:
      '卡尔·波普尔提出的科学与伪科学划界标准：一个理论之所以科学，不在于它能找到多少佐证，而在于它敢于做出冒风险的预测——明确说出“只要观测到 X 发生，我的理论即告破产”。',
    philosophers: [
      { name: '卡尔·波普尔', thinkerId: 'popper', weekId: 'W01' },
      { name: '托马斯·库恩', thinkerId: 'kuhn', weekId: 'W01' },
    ],
    premiseAndBoundary:
      '能瞬间识别“怎么解释都对”的阴谋论与伪科学；但库恩与拉卡托斯指出：真实科学史中遇到反常往往先修补辅助假设而非立刻抛弃核心理论（迪昂-蒯因论题）。',
    relatedTerms: ['归纳问题', '范式转移', '不可通约性'],
  },
  范式转移: {
    term: '范式转移',
    en: 'Paradigm Shift',
    category: '科学哲学 · W01',
    definition:
      '托马斯·库恩指出，科学并非线性累积真理，而是在“常规科学（在共识范式内解谜）→ 反常积累 → 危机 → 科学革命（范式切换）”的周期中发生整体世界观重构。',
    philosophers: [{ name: '托马斯·库恩', thinkerId: 'kuhn', weekId: 'W01' }],
    premiseAndBoundary:
      '揭示科学共同体制度与代际更替对认知的影响；但若被过度泛化为“真理纯属权力共识”，则会滑向极端的相对主义。',
    relatedTerms: ['可证伪性', '不可通约性', '语言游戏'],
  },
  不可通约性: {
    term: '不可通约性',
    en: 'Incommensurability',
    category: '科学哲学 · W01',
    definition:
      '新旧科学范式（如牛顿力学与广义相对论）不仅结论不同，连“质量”“空间”等核心术语的定义与评判问题的标准都截然不同，因此缺乏一个绝对中立的“公共词典”做逐词翻译。',
    philosophers: [{ name: '托马斯·库恩', thinkerId: 'kuhn', weekId: 'W01' }],
    premiseAndBoundary:
      '提醒跨流派辩论前必须先核对术语定义；但不可通约不等于完全不可比较——理论在预测精度、问题覆盖面与简洁性上仍可进行理性权衡。',
    relatedTerms: ['范式转移', '语言游戏', '可证伪性'],
  },
  语言游戏: {
    term: '语言游戏',
    en: 'Language-Games',
    category: '语言哲学 · W01',
    definition:
      '后期维特根斯坦的核心洞察：语词的意义不在于指称某个永恒的抽象本质，而在于它在具体生活形式与社会规则中的“使用”。许多哲学死结源于把某套语言游戏的规则硬套进另一套语境。',
    philosophers: [{ name: '维特根斯坦', thinkerId: 'wittgenstein', weekId: 'W01' }],
    premiseAndBoundary:
      '极擅消解假问题与概念混用（例如把政治权力的“自由”与物理学的“决定”混为一谈）；但过度强调语境自足也可能削弱跨文化的普遍规范批判。',
    relatedTerms: ['不可通约性', '相容论', '文化霸权'],
  },
  物自体: {
    term: '物自体',
    en: 'Thing-in-Itself (Ding an sich)',
    category: '德国古典哲学 · W01',
    definition:
      '康德区分了经由人类感性时空与知性范畴整理后的“现象界”，以及独立于我们认知框架之外的“物自体”。人类理性只能可靠地认识现象界，却永远无法直接触及物自体。',
    philosophers: [
      { name: '康德', thinkerId: 'kant', weekId: 'W01' },
      { name: '黑格尔', thinkerId: 'hegel', weekId: 'W03' },
    ],
    premiseAndBoundary:
      '为科学客观性划定了边界并防止独断形而上学；但黑格尔反击称：既然你已经声称物自体“不可知”，那你就已经在思想中界定了它——绝对的界限本身是自相矛盾的。',
    relatedTerms: ['先验自由', '归纳问题', '主奴辩证法'],
  },
  功利主义: {
    term: '功利主义',
    en: 'Utilitarianism',
    category: '伦理学 · W02',
    definition:
      '以行为后果带来的整体幸福净值（最大多数人的最大幸福）作为衡量善恶唯一尺度的后果论伦理学。',
    philosophers: [
      { name: '边沁', thinkerId: 'bentham', weekId: 'W02' },
      { name: '约翰·密尔', thinkerId: 'mill', weekId: 'W02' },
    ],
    premiseAndBoundary:
      '在公共卫生与灾害资源分配等宏大政策中极其有力；致命漏洞在于忽视个体分离性（Separateness of Persons），可能为了多数人微小的福利而正当化对少数人基本权利的牺牲。',
    relatedTerms: ['绝对律令', '无知之幕', '伤害原则'],
  },
  绝对律令: {
    term: '绝对律令',
    en: 'Categorical Imperative',
    category: '伦理学 · W02',
    definition:
      '康德义务论的最高原则：只按照你同时也能意愿它成为普遍法则的准则行动；并且永远把人（无论自己或他人）当作目的本身，而绝不仅仅当作手段。',
    philosophers: [{ name: '康德', thinkerId: 'kant', weekId: 'W01' }],
    premiseAndBoundary:
      '为不可侵犯的人格尊严筑起绝对防线；但在“面对纳粹敲门是否应该撒谎”这类极端冲突情境中，僵化的无条件禁令会引发难以承受的后果灾难。',
    relatedTerms: ['功利主义', '先验自由', '无知之幕'],
  },
  无知之幕: {
    term: '无知之幕',
    en: 'Veil of Ignorance',
    category: '政治哲学 · W02',
    definition:
      '约翰·罗尔斯在《正义论》中设计的思想实验：假设立约者在不知晓自己将出生在何种阶层、天赋、性别与财富位置的前提下设计社会基本制度，理性人会优先保障最弱势群体的基本自由与机会（差异原则）。',
    philosophers: [
      { name: '约翰·罗尔斯', thinkerId: 'rawls', weekId: 'W02' },
      { name: '罗伯特·诺齐克', thinkerId: 'nozick', weekId: 'W02' },
    ],
    premiseAndBoundary:
      '把“公平”操作化为程序公正；但诺齐克反击称无知之幕预设了天赋属于社会共同资产，桑德尔则质疑脱离一切社群纽带的“无累自我”在现实中根本不存在。',
    relatedTerms: ['功利主义', '自我所有权', '伤害原则'],
  },
  自我所有权: {
    term: '自我所有权',
    en: 'Self-Ownership',
    category: '政治哲学 · W02',
    definition:
      '诺齐克从洛克自然权利引申出的自由至上主义基石：每个个体对自己的身体、劳动与合法所得拥有排他性所有权，因此任何出于再分配目的的强制征税本质上近似于强制劳动。',
    philosophers: [
      { name: '罗伯特·诺齐克', thinkerId: 'nozick', weekId: 'W02' },
      { name: '约翰·洛克', thinkerId: 'locke', weekId: 'W04' },
    ],
    premiseAndBoundary:
      '极力防范国家父权主义侵蚀个人边界；但前提脆弱之处在于：现实市场中的初始财产占有几乎无一干净（充满殖民、垄断与历史暴力），且个人成就高度依赖公共基础设施。',
    relatedTerms: ['无知之幕', '消极自由', '伤害原则'],
  },
  伤害原则: {
    term: '伤害原则',
    en: 'Harm Principle',
    category: '自由主义 · W02',
    definition:
      '约翰·密尔在《论自由》中划定的国家干预红线：文明社会对个人违背其意愿行使权力的唯一正当目的，是防止对他人的伤害；仅涉及自身的道德瑕疵或愚蠢不能构成强制理由。',
    philosophers: [{ name: '约翰·密尔', thinkerId: 'mill', weekId: 'W02' }],
    premiseAndBoundary:
      '现代言论与个人生活方式自由的护城河；但边界争议在于“何谓伤害”——情绪冒犯、信息茧房成瘾与间接公共医疗负担算不算对他人构成可干预的伤害？',
    relatedTerms: ['消极自由', '多数人暴政', '功利主义'],
  },
  主奴辩证法: {
    term: '主奴辩证法',
    en: 'Master-Slave Dialectic',
    category: '历史哲学 · W03',
    definition:
      '黑格尔在《精神现象学》中揭示的承认悖论：主人虽迫使奴隶服从，却因奴隶丧失独立性而无法获得真正平等的“承认”；反而是奴隶在持续改造自然物的劳动中磨砺出主体力量与自由意识，实现主奴位置的动态翻转。',
    philosophers: [
      { name: '黑格尔', thinkerId: 'hegel', weekId: 'W03' },
      { name: '卡尔·马克思', thinkerId: 'marx', weekId: 'W03' },
      { name: '尼采', thinkerId: 'nietzsche', weekId: 'W03' },
    ],
    premiseAndBoundary:
      '核心前提是“支配者仍依赖被支配者的真实劳动”；在高度自动化与 AI 替代人工的时代，若底层劳动的不可替代杠杆被削弱，黑格尔式的劳动翻转机制将面临严峻挑战。',
    relatedTerms: ['劳动异化', '文化霸权', '技术封建主义'],
  },
  劳动异化: {
    term: '劳动异化',
    en: 'Alienation of Labor',
    category: '政治经济学 · W03',
    definition:
      '马克思指出，在资本主义雇佣分工下，劳动者与自己的劳动产品、劳动过程、类本质以及他人发生四重疏离——本应确证人的创造活动反而变成支配自身的陌生异己力量。',
    philosophers: [{ name: '卡尔·马克思', thinkerId: 'marx', weekId: 'W03' }],
    premiseAndBoundary:
      '极擅解释当代流水线与白领“狗屁工作”的意义枯竭；但批评者追问：复杂现代社会的高效率分工本身是否必然伴随一定程度的功能疏离，并非消除私有制即可自动消失？',
    relatedTerms: ['主奴辩证法', '虚构商品', '景观社会'],
  },
  平庸之恶: {
    term: '平庸之恶',
    en: 'Banality of Evil',
    category: '政治哲学 · W03',
    definition:
      '汉娜·阿伦特在观察纳粹官僚艾希曼受审后提出的概念：人类历史上最骇人的制度性恶行，往往并非出自嗜血狂魔，而是出自缺乏独立反思、只求高效执行上级指令与科层 KPI 的“普通守法职员”。',
    philosophers: [
      { name: '汉娜·阿伦特', thinkerId: 'arendt', weekId: 'W03' },
      { name: '马克斯·韦伯', thinkerId: 'weber', weekId: 'W05' },
    ],
    premiseAndBoundary:
      '揭示了官僚工具理性与去责任化的系统性危险；但历史学者后来指出艾希曼本人仍有隐蔽的意识形态狂热，因此不能把所有体制罪恶都简化为“纯无思想的机械服从”。',
    relatedTerms: ['道德责任', '全景敞视', '寡头铁律'],
  },
  全景敞视: {
    term: '全景敞视主义',
    en: 'Panopticism',
    category: '权力理论 · W03',
    definition:
      '米歇尔·福柯借边沁监狱建筑模型揭示现代微观权力的核心技术：通过制造“你随时可能正在被凝视、却不知何时被凝视”的不对称可见性，让被规训者主动将监视内化为自我审查。',
    philosophers: [
      { name: '米歇尔·福柯', thinkerId: 'foucault', weekId: 'W03' },
      { name: '边沁', thinkerId: 'bentham', weekId: 'W02' },
    ],
    premiseAndBoundary:
      '精准预言了算法评分、全天候打卡与社交媒体的自我规训；但过度强调无处不在的微观权力，容易模糊“法治约束下的现代治理”与“赤裸极权暴政”的制度等级差。',
    relatedTerms: ['平庸之恶', '文化霸权', '技术封建主义'],
  },
  利维坦: {
    term: '利维坦',
    en: 'Leviathan',
    category: '政治哲学 · W04',
    definition:
      '霍布斯用《圣经》海怪比喻垄断合法暴力与主权的现代国家：个体为逃离“所有人对所有人的战争”之自然状态，通过契约让渡自卫权，换取绝对主权者保障基本生命与和平秩序。',
    philosophers: [
      { name: '托马斯·霍布斯', thinkerId: 'hobbes', weekId: 'W04' },
      { name: '约翰·洛克', thinkerId: 'locke', weekId: 'W04' },
    ],
    premiseAndBoundary:
      '道出了“先有秩序、后谈繁荣”的残酷现实；但洛克一针见血地反问：为防备狐狸与臭鼬而把自己交给一头不受约束的狮子，难道不是更致命的危险吗？',
    relatedTerms: ['三权分立', '消极自由', '安全困境'],
  },
  三权分立: {
    term: '三权分立与制衡',
    en: 'Separation of Powers',
    category: '宪政理论 · W04',
    definition:
      '孟德斯鸠提出的宪政核心机制：一切拥有权力的人都容易滥用权力，防止滥权的唯一可靠办法不是寄望于统治者美德，而是将立法、行政与司法分离，以权力约束权力。',
    philosophers: [
      { name: '孟德斯鸠', thinkerId: 'montesquieu', weekId: 'W04' },
      { name: '托克维尔', thinkerId: 'tocqueville', weekId: 'W04' },
    ],
    premiseAndBoundary:
      '极大降低了极权风险；但在高度党争极化或面临突发危机（如战争、大萧条）时，过度制衡也可能演化为“否决政治（Vetocracy）”与决策瘫痪。',
    relatedTerms: ['利维坦', '多数人暴政', '寡头铁律'],
  },
  消极自由: {
    term: '消极自由',
    en: 'Negative Liberty',
    category: '政治哲学 · W04',
    definition:
      '以赛亚·伯林区分的两种自由之一：指“免于他人强制干涉的自由”（Freedom From）。伯林警示，历史上许多暴政恰恰打着“帮助你实现真正理性自我”的积极自由旗号摧毁了人的基本防线。',
    philosophers: [{ name: '以赛亚·伯林', thinkerId: 'berlin', weekId: 'W04' }],
    premiseAndBoundary:
      '守住了个人不受侵扰的私域底线；但阿马蒂亚·森与共和主义者反驳：缺乏教育、健康与基本生计的穷人即便无人明面干涉，也同样没有实质选择能力。',
    relatedTerms: ['伤害原则', '自我所有权', '无知之幕'],
  },
  多数人暴政: {
    term: '多数人暴政',
    en: 'Tyranny of the Majority',
    category: '民主理论 · W04',
    definition:
      '托克维尔与密尔共同警惕的民主内生病变：当多数票的政治权威与社会舆论压力合流，不仅在法律上压制少数派权利，更在思想领域制造令人窒息的从众审查。',
    philosophers: [
      { name: '托克维尔', thinkerId: 'tocqueville', weekId: 'W04' },
      { name: '约翰·密尔', thinkerId: 'mill', weekId: 'W02' },
    ],
    premiseAndBoundary:
      '说明“选举民主”必须与“宪政法治、少数派权利保障”配对；但过度借防范多数人暴政之名设置门槛，也可能沦为既得利益少数派阻挠社会改革的盾牌。',
    relatedTerms: ['三权分立', '伤害原则', '寡头铁律'],
  },
  寡头铁律: {
    term: '寡头统治铁律',
    en: 'Iron Law of Oligarchy',
    category: '组织社会学 · W05',
    definition:
      '罗伯特·米歇尔斯断言：“谁说组织，谁就说寡头。”任何大型现代组织（即便初衷是最激进的民主政党或工会）只要追求行动效率，就必然滋生专职官僚层，而官僚层的首要利益终将转向维护自身席位。',
    philosophers: [
      { name: '米歇尔斯', thinkerId: 'michels', weekId: 'W05' },
      { name: '马克斯·韦伯', thinkerId: 'weber', weekId: 'W05' },
    ],
    premiseAndBoundary:
      '穿透“屠龙者变恶龙”与大公司官僚僵化的组织规律；但其边界在于：若将其视为绝对宿命，就会忽视透明监督、任期轮换与退出机制（赫希曼）所能延缓寡头化的制度空间。',
    relatedTerms: ['搭便车困境', '平庸之恶', '三权分立'],
  },
  搭便车困境: {
    term: '搭便车困境',
    en: 'Free-Rider Problem',
    category: '公共选择 · W05',
    definition:
      '曼瑟尔·奥尔森在《集体行动的逻辑》中揭示：大群体共享公共利益时，每个理性个体都倾向于坐享其成而不愿承担行动成本，导致人数庞大的多数群体往往输给组织紧密的少数利益集团。',
    philosophers: [
      { name: '奥尔森', thinkerId: 'olson', weekId: 'W05' },
      { name: '埃莉诺·奥斯特罗姆', thinkerId: 'ostrom', weekId: 'W05' },
    ],
    premiseAndBoundary:
      '打破“只要利益一致就会自动团结”的天真幻想；但奥斯特罗姆通过全球田野研究证明，在清晰边界、互监与分级惩戒的小型社群中，多中心自治可以突破集体行动僵局。',
    relatedTerms: ['寡头铁律', '纳什均衡', '交易成本'],
  },
  安全困境: {
    term: '安全困境',
    en: 'Security Dilemma',
    category: '国际政治 · W06',
    definition:
      '无政府国际体系下的悲剧结构：一国出于纯粹防御目的增强军备或巩固联盟，在缺乏他国意图透明度的条件下必然被邻国解读为进攻威胁，诱发军备竞赛，最终令双方都比原先更不安全。',
    philosophers: [
      { name: '修昔底德', thinkerId: 'thucydides', weekId: 'W06' },
      { name: '肯尼思·沃尔兹', thinkerId: 'waltz', weekId: 'W06' },
      { name: '约翰·米尔斯海默', thinkerId: 'mearsheimer', weekId: 'W06' },
    ],
    premiseAndBoundary:
      '说明大国冲突不必源于领导人邪恶而源于结构恐惧；但在攻防可清晰区分、存在可信核威慑或深度经贸相互依赖时，安全困境的烈度可以得到显著缓和。',
    relatedTerms: ['利维坦', '纳什均衡', '可信承诺'],
  },
  交易成本: {
    term: '交易成本',
    en: 'Transaction Costs',
    category: '新制度经济学 · W07',
    definition:
      '罗纳德·科斯发现：使用市场价格机制并非免费，搜寻信息、谈判签约与监督履约都需耗费成本。企业的边界正由“内部层级协调成本”与“外部市场交易成本”的边际平衡所决定。',
    philosophers: [
      { name: '罗纳德·科斯', thinkerId: 'coase', weekId: 'W07' },
      { name: '道格拉斯·诺斯', thinkerId: 'north', weekId: 'W09' },
    ],
    premiseAndBoundary:
      '解释了为何市场经济内部存在庞大的计划型大企业；但在现实中，信息不对称与财富分配差异会让“零交易成本下产权明晰即可高效协商（科斯定理）”的理想前提经常落空。',
    relatedTerms: ['柠檬市场', '路径依赖', '搭便车困境'],
  },
  纳什均衡: {
    term: '纳什均衡',
    en: 'Nash Equilibrium',
    category: '博弈论 · W07',
    definition:
      '在给定其他参与者策略不变的前提下，没有任何一方可以通过单方面改变策略获得更高收益的稳定状态。关键洞察在于：个体理性叠加出的纳什均衡（如囚徒困境、职场内卷）往往远劣于集体合作解。',
    philosophers: [
      { name: '约翰·纳什', thinkerId: 'nash', weekId: 'W07' },
      { name: '托马斯·谢林', thinkerId: 'schelling', weekId: 'W07' },
    ],
    premiseAndBoundary:
      '一次性博弈与重复博弈结果截然不同；此外，多均衡世界里最终收敛到哪一个均衡，高度依赖历史焦点的文化共识（谢林点）与可信承诺机制。',
    relatedTerms: ['可信承诺', '搭便车困境', '安全困境'],
  },
  可信承诺: {
    term: '可信承诺',
    en: 'Credible Commitment',
    category: '战略博弈 · W07',
    definition:
      '托马斯·谢林在《冲突的战略》中指出，廉价口头威胁毫无威慑力，只有通过“破釜沉舟”主动切断自己退路或绑定制约机制，让对手相信你在触发条件后不得不兑现承诺，威慑才真正生效。',
    philosophers: [{ name: '托马斯·谢林', thinkerId: 'schelling', weekId: 'W07' }],
    premiseAndBoundary:
      '前提是对手是理性收益计算者且信息传导无误；一旦对手非理性、裁判被俘获或博弈方承受成本极度不对称，边缘威慑策略极易引发灾难性失控。',
    relatedTerms: ['纳什均衡', '安全困境', '路径依赖'],
  },
  柠檬市场: {
    term: '柠檬市场与逆向选择',
    en: 'Market for Lemons',
    category: '信息经济学 · W07',
    definition:
      '乔治·阿克洛夫以二手车市场揭示：当卖方比买方掌握更多质量信息时，买方只能按平均质量出价，这会把优质卖家逐出市场，引发劣币驱逐良币直至整个市场萎缩崩溃。',
    philosophers: [{ name: '阿克洛夫', thinkerId: 'akerlof', weekId: 'W07' }],
    premiseAndBoundary:
      '直接反驳了“完全自由放任市场总能自动出清”的神话，论证了品牌声誉、第三方认证与质保制度的经济合理性；但过度认证又可能催生新的寻租与准入垄断。',
    relatedTerms: ['交易成本', '虚构商品', '位置商品'],
  },
  虚构商品: {
    term: '虚构商品',
    en: 'Fictitious Commodities',
    category: '经济社会学 · W08',
    definition:
      '卡尔·波兰尼在《大转型》中提出：土地、劳动力与货币并非为了在市场出售而被生产出来的商品，若强行将其完全交给自律市场定价，必将撕裂社会肌理并引发剧烈的社会自我保护反向运动。',
    philosophers: [{ name: '卡尔·波兰尼', thinkerId: 'polanyi', weekId: 'W08' }],
    premiseAndBoundary:
      '一针见血地戳穿了“市场脱嵌于社会”的乌托邦幻觉；但波兰尼也警示，历史上的社会反向保护既可能走向温和的福利国家，也可能滑向法西斯主义等极端威权形态。',
    relatedTerms: ['劳动异化', '节俭悖论', '明斯基时刻'],
  },
  节俭悖论: {
    term: '节俭悖论',
    en: 'Paradox of Thrift',
    category: '宏观经济学 · W08',
    definition:
      '凯恩斯揭示的合成谬误：对单个家庭而言，经济不景气时削减开支、增加储蓄是理性的自保；但若全社会同时紧缩消费，总需求断崖下跌将导致失业潮与收入锐减，最终反而令全社会总储蓄下降。',
    philosophers: [
      { name: '凯恩斯', thinkerId: 'keynes', weekId: 'W08' },
      { name: '哈耶克', thinkerId: 'hayek', weekId: 'W08' },
    ],
    premiseAndBoundary:
      '在流动性陷阱与需求不足衰退期极为准确；但在充分就业、供给瓶颈或高通胀周期中，盲目刺激总需求只会制造滞胀与债务泡沫。',
    relatedTerms: ['明斯基时刻', '虚构商品', '路径依赖'],
  },
  明斯基时刻: {
    term: '明斯基时刻',
    en: 'Minsky Moment',
    category: '金融政治经济学 · W08',
    definition:
      '海曼·明斯基的金融不稳定假说：长期经济繁荣本身会诱使投资者与银行不断加杠杆（从对冲融资滑向投机融资乃至庞氏融资），直到资产价格稍有回调便触发踩踏式去杠杆与流动性崩盘。',
    philosophers: [{ name: '海曼·明斯基', thinkerId: 'minsky', weekId: 'W08' }],
    premiseAndBoundary:
      '打破了“危机只来自外部冲击”的错觉，揭示稳定本身滋生不稳定；但其弱点在于难以精确预测泡沫破裂的具体时点与央行最后贷款人干预的承受上限。',
    relatedTerms: ['节俭悖论', '反脆弱', '路径依赖'],
  },
  路径依赖: {
    term: '路径依赖',
    en: 'Path Dependence',
    category: '制度变迁 · W09',
    definition:
      '道格拉斯·诺斯将技术领域的锁定效应引入制度史：一旦社会进入某条特定制度轨道，既有利益集团、互补基础设施与认知心智模型会产生递增报酬，使得即便更优替代方案存在也极难转向。',
    philosophers: [
      { name: '道格拉斯·诺斯', thinkerId: 'north', weekId: 'W09' },
      { name: '阿西莫格鲁', thinkerId: 'acemoglu', weekId: 'W09' },
    ],
    premiseAndBoundary:
      '解释了为何糟糕制度能存续数百年；但若夸大锁定效应，容易陷入“历史宿命论”，低估关键历史节点（Critical Junctures）与外部危机促成制度跃迁的可能。',
    relatedTerms: ['交易成本', '寡头铁律', '技术封建主义'],
  },
  文化霸权: {
    term: '文化霸权',
    en: 'Cultural Hegemony',
    category: '批判理论 · W10',
    definition:
      '安东尼奥·葛兰西提出：统治秩序得以稳固不仅靠国家机器的暴力强制，更靠教育、媒介与日常文化将特定阶层的价值观塑造成仿佛天经地义的“社会常识”，使被统治者自愿认同既有秩序。',
    philosophers: [{ name: '葛兰西', thinkerId: 'gramsci', weekId: 'W10' }],
    premiseAndBoundary:
      '解释了为何物质不平等未必引发反抗，并提示“常识争夺战”的长期性；但需警惕把一切大众审美与日常享受都贴上“被洗脑”的标签而忽视基层行动者的能动性。',
    relatedTerms: ['景观社会', '位置商品', '全景敞视'],
  },
  景观社会: {
    term: '景观社会',
    en: 'Society of the Spectacle',
    category: '媒介哲学 · W10',
    definition:
      '居伊·德波指出，在晚期消费与媒介资本主义中，真实生活被源源不断的影像奇观所取代——“景观”并非单纯的图片堆砌，而是以影像为中介的人与人之间的异化社会关系。',
    philosophers: [{ name: '居伊·德波', thinkerId: 'debord', weekId: 'W10' }],
    premiseAndBoundary:
      '极具前瞻性地描绘了短视频算法、人设消费与注意力经济；但纯否定式的美学批判很难给出可落地的制度替代方案，容易滑向犬儒旁观。',
    relatedTerms: ['文化霸权', '位置商品', '劳动异化'],
  },
  位置商品: {
    term: '位置商品',
    en: 'Positional Goods',
    category: '政治经济学 · W10',
    definition:
      '弗雷德·赫希提出：一类价值本质上取决于稀缺排名的商品（如顶尖名校学位、核心学区、稀缺圈层准入）。随着总体经济增长，大众均可竞逐它们，导致拥挤成本飙升与“集体站起来看戏却谁也没看得更清”的内卷。',
    philosophers: [
      { name: '弗雷德·赫希' },
      { name: '布迪厄', thinkerId: 'bourdieu', weekId: 'W10' },
    ],
    premiseAndBoundary:
      '彻底解释了为何物质极大丰富后焦虑反而加剧——核心壁垒在于普通人难以复制的稀缺获取门槛；不适用于纯功能性、可无限复制的非排他公共品。',
    relatedTerms: ['文化霸权', '景观社会', '纳什均衡'],
  },
  技术封建主义: {
    term: '技术封建主义',
    en: 'Technofeudalism',
    category: '当代前沿 · W11',
    definition:
      '雅尼斯·瓦鲁法基斯等学者提出的假说：超大算力与算法平台不再像传统资本家那样在竞争市场中赚取利润，而是化身为掌控数字领地（云资本）的领主，向商家与用户征收无法绕过的数字地租。',
    philosophers: [
      { name: '瓦鲁法基斯', thinkerId: 'varoufakis', weekId: 'W11' },
      { name: '肖莎娜·祖博夫', thinkerId: 'zuboff', weekId: 'W11' },
    ],
    premiseAndBoundary:
      '敏锐捕捉了平台垄断与云算力抽租的新特征；但反驳者指出，巨头之间仍面临激烈的跨界资本竞争、金融估值约束与开源模型颠覆，尚未彻底脱离资本主义利润逻辑。',
    relatedTerms: ['全景敞视', '主奴辩证法', '路径依赖'],
  },
  反脆弱: {
    term: '反脆弱',
    en: 'Antifragility',
    category: '复杂系统 · W12',
    definition:
      '纳西姆·塔勒布提出的概念：区别于一碰就碎的“脆弱”和仅仅扛住冲击的“强韧”，“反脆弱”系统能从波动、错误与小型冲击中获得正向收益（如免疫系统、试错式进化与杠铃策略）。',
    philosophers: [{ name: '塔勒布', thinkerId: 'taleb', weekId: 'W12' }],
    premiseAndBoundary:
      '在黑天鹅频发与模型易失效的复杂时代提供了极佳的生存与决策指南；但前提是单次试错的下行风险必须有硬上限（不能一次击穿生死线），否则波动只会带来毁灭而非反脆弱。',
    relatedTerms: ['归纳问题', '明斯基时刻', '可证伪性'],
  },
};

export interface ProseToken {
  readonly text: string;
  readonly termKey?: string;
}

const SORTED_GLOSSARY_KEYS = Object.keys(CONCEPT_GLOSSARY).sort((a, b) => b.length - a.length);

/**
 * Splits Chinese philosophical prose into plain text segments and clickable glossary term tokens.
 * Longest-match-first prevents partial-word collision.
 */
export function tokenizeHighlightedTerms(text: string): readonly ProseToken[] {
  if (!text) return [];
  const escaped = SORTED_GLOSSARY_KEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escaped.length === 0) return [{ text }];
  const regex = new RegExp(`(${escaped.join('|')})`, 'g');
  const parts = text.split(regex);
  return parts
    .filter((p) => p.length > 0)
    .map((part) => (CONCEPT_GLOSSARY[part] ? { text: part, termKey: part } : { text: part }));
}

export function getConceptEntry(term: string): ConceptGlossaryEntry {
  const exact = CONCEPT_GLOSSARY[term];
  if (exact) return exact;
  return {
    term,
    en: 'Philosophical Concept',
    category: '概念边界卡',
    definition: `“${term}”是当前讨论中的关键分析概念。建议结合原典语境界定其核心内涵、适用边界以及对手学派的反例。`,
    philosophers: [],
    premiseAndBoundary: '点击下方“收入我的概念卡”，写下你对这一概念隐含前提与失效边界的独立判断。',
    relatedTerms: ['相容论', '归纳问题', '休谟铡刀', '无知之幕'],
  };
}

/**
 * Flagship Socratic Showcase Thread: "自由意志与决定论"
 */
export const FLAGSHIP_FREE_WILL_THREAD = {
  id: 'free-will-determinism',
  title: '自由意志与决定论',
  subtitle: '形而上学 · 道德责任与因果链条',
  initialTurns: [
    {
      id: 'fw-turn-1',
      turnIndex: 1,
      modeLabel: '苏格拉底式追问 · 第 1 轮',
      logicNodeTitle: '命题：物理因果链条是否锁死自由意志',
      logicNodeKind: 'thesis',
      userQuestion:
        '如果宇宙中一切事件都严格遵循物理因果律，人类的「自由意志」是否只是一种错觉？',
      coreIntuition:
        '物理因果律的必然性并不必然摧毁自由意志；真正的分歧在于我们如何定义“自由”。如果自由意味着“按照自己经反思认同的内在欲望而非外在强迫去行动”，那么决定论与自由意志完全可以共存。',
      paragraphs: [
        '这一困境在哲学史上被称为“决定论与自由意志的冲突”。如果我们接受经典物理学描绘的图景——给定宇宙在某一瞬间的完整物理状态与自然律，未来便如同拉普拉斯妖所预见的那样唯一确定——那么硬决定论者会主张：人类不过是因果链条中精密却被动的齿轮，所谓的“选择”只是大脑对既有物理过程的滞后叙事。',
        '然而，以大卫·休谟和当代分析哲学家为代表的相容论则指出了这一推论中的概念滑坡。他们认为，日常与伦理语境中的“自由”并非指“无因之果”或“能够违背物理定律”，而是指行动者免于外部强制（如胁迫或神经病变），能够依据自身的性格、信念与二阶欲望去行动。',
        '为了进一步剥离“本可以做出不同选择”这一直觉，哈里·法兰克福提出了著名的法兰克福反例：即便某个神经科学家在你大脑中植入隐藏芯片，确保你只能做出选择 A，但只要你最终是出于自身意愿主动选了 A（芯片从未触发），你依然应对此承担完全的道德责任。',
      ],
      quote: {
        text: '所谓自由，只能是指按照意志的决定而行动或不行动的能力；也就是说，如果我们选择静止，我们就可以静止；如果我们选择运动，我们就可以运动。',
        source: '大卫·休谟，《人类理解研究》，1748',
      },
      counterPerspectives: [
        {
          title: '康德的先验自由批判',
          body: '康德尖锐地嘲讽休谟式的相容论为“可怜的诡辩”（wretched subterfuge）。他认为，如果我们的欲望与性格本身也是过去物理因果的产物，那么“按自己的欲望行动”就像一只被拧紧发条的钟表按自身机制走动一样，依然只是自动机的自由，无法支撑真正的道德责任与绝对律令；真正的道德主体必须预设本体界的先验自由。',
        },
        {
          title: '量子非决定论的质疑与运气反驳',
          body: '即便现代物理学在微观尺度引入了量子非决定论，打破了经典拉普拉斯妖，自由意志主义者仍面临致命反问：“随机性”并不等于“自由意志”——如果我的选择像掷骰子一样随机发生，我同样无法对自己的行为负责。',
        },
      ],
      nextBridge: '引申追问：如果决定论动摇了“报应式责罚”，现代刑法与 AI 时代的道德责任应如何重构？',
      defaultCounterExpanded: false,
    },
  ] as readonly SocraticTurn[],
} as const;

/**
 * Converts any of the 84 PPE Daily Propositions into a rich Agora Socratic Answer Card
 * while preserving 100% of its original proposition, context, rebuttals, and nextTopic bridge.
 */
export function buildDailyPropositionTurn(
  week: WeekModule,
  dp: DailyProposition,
  thinker: ThinkerItem,
): SocraticTurn {
  const propSummary = thinker.propositions.join(' ');
  return {
    id: `prop-${dp.id}`,
    turnIndex: dp.day,
    modeLabel: `${week.id} · Day ${dp.day}/7 · ${week.theme}`,
    logicNodeTitle: `D${dp.day} · ${dp.proposition.slice(0, 18)}${dp.proposition.length > 18 ? '…' : ''}`,
    logicNodeKind: 'thesis',
    userQuestion: dp.proposition,
    coreIntuition: `${thinker.name}（${thinker.work}）切入的核心焦点：${thinker.summary}`,
    paragraphs: [
      `【问题背景与边界】${dp.context}`,
      `【原典核心推演】在${thinker.domain}的框架下，${thinker.name}将这一争论锚定在两个关键判断上：${propSummary} 请先检验该论证背后的隐含前提——在何种历史或制度条件下它成立，又在何种边界条件下失效？`,
    ],
    quote: {
      text: thinker.quote,
      source: `${thinker.name}（${thinker.en}），${thinker.work}`,
    },
    counterPerspectives: dp.rebuttals.map((r) => ({
      title: `${r.from} · ${r.angle}`,
      body: r.text,
    })),
    nextBridge: `${dp.leadsTo}（下一主题：${dp.nextTopic}）`,
    defaultCounterExpanded: false,
    propId: dp.id,
    thinkerId: thinker.id,
  };
}

/**
 * Generates contextual Socratic follow-up turns for the 3 bottom buttons:
 * "质疑此前提" | "对比其他流派" | "联系现实案例"
 */
export function buildFollowUpTurn(
  kind: SocraticFollowUpKind,
  sourceTurn: SocraticTurn,
  nextIndex: number,
  activeWeek?: WeekModule,
): SocraticTurn {
  const isFreeWill = sourceTurn.id.startsWith('fw-');

  if (isFreeWill) {
    if (kind === 'challenge') {
      return {
        id: `fw-fu-${Date.now()}`,
        turnIndex: nextIndex,
        modeLabel: '苏格拉底追问 · 质疑此前提',
        logicNodeTitle: '追问：二阶欲望本身难道不被因果决定？',
        logicNodeKind: 'antithesis',
        userQuestion:
          '质疑此前提：如果连我的性格、偏好与“二阶欲望”都是基因、家庭与物理因果塑造的结果，相容论凭什么说这种行动是真正属于我的自由？',
        coreIntuition:
          '你正好击中了相容论最痛的软肋——“操纵论证”（Manipulation Argument）。如果一个外部科学家像编程一样植入了你的整套二阶欲望，你仍满足相容论的全部内部一致条件，却很难说你是自由的。',
        paragraphs: [
          '哲学家德克·佩雷布姆（Derk Pereboom）用著名的“四案例操纵论证”步步紧逼：案例一中神经科学家实时遥控你的大脑并植入相容论要求的所有理性反思与二阶欲望；案例四中把科学家替换为盲目的自然演化与童年环境。如果案例一里你没有道德责任，那仅仅因为因果源头从“科学家”换成了“无意识物理法则”，责任就能凭空出现吗？',
          '面对这一追击，当代相容论分化出两条防线：历史相容论者补充了一条负面条件——你的欲望形成过程不能经历“绕过理性审视的外部篡改”；而硬决定论者则借机宣告，既然没有任何人能像先验自由所设想的那样“自我创造”，我们就应当放弃报应式责备。',
        ],
        quote: {
          text: '一个人可以做他所意愿的，但他不能意愿他所意愿的。',
          source: '阿图尔·叔本华，《论意志的自由》，1839',
        },
        counterPerspectives: [
          {
            title: '斯特劳森的“反应性态度”反击',
            body: '彼得·斯特劳森反驳称：把人际感激、愤慨与道德责任完全建立在某个形而上学假设上，本身就是理性主义的傲慢。即便决定论为真，人类社会在实践上也绝不可能彻底放弃将彼此视为负责任的行动者。',
          },
        ],
        nextBridge: '下一步思辨：若人类无法创造自己的初始偏好，现代刑法应转向纯预防机制吗？',
        defaultCounterExpanded: false,
      };
    }

    if (kind === 'compare') {
      return {
        id: `fw-fu-${Date.now()}`,
        turnIndex: nextIndex,
        modeLabel: '苏格拉底追问 · 对比其他流派',
        logicNodeTitle: '交锋：硬决定论 vs 相容论 vs 自由意志主义',
        logicNodeKind: 'followup',
        userQuestion:
          '对比其他流派：硬决定论、相容论与形而上学自由意志主义，究竟各自付出了怎样的哲学代价？',
        coreIntuition:
          '自由意志之争构成一个经典的“三难三角”：每个流派都在保住某项强烈直觉的同时，被迫牺牲另一项看似自明的信念。',
        paragraphs: [
          '硬决定论保住了最严整的自然主义科学因果观，却付出了令人震颤的规范代价——彻底放弃“活该受罚”与终极道德功过；自由意志主义保住了“在决定关头我本可以另作选择”的强烈体验与先验自由，却必须直面物理封闭性与量子非决定论下的“随机运气难题”。',
          '相容论则像一位务实的语言哲学家（颇具维特根斯坦语言游戏的神韵）：它指出日常道德与法治实践原本就不需要超自然的因果豁免权，只需区分“理性自愿”与“外部强迫”即可；代价则是永远难以安抚人们对“更深一层终极自由”的形而上学渴求。',
        ],
        quote: {
          text: '我们不是在真空中凭空创造自由，而是在自然因果的缝隙与理性反思的结构中演进出值得追求的自由品种。',
          source: '丹尼尔·丹尼特，《肘部空间：值得拥有的自由意志品种》，1984',
        },
        counterPerspectives: [
          {
            title: '康德式“双视角”路径的第三条路',
            body: '康德试图拒绝在科学与自由之间二选一：在理论认知（科学观察）视角下，我们必须假定因果律无例外；但在实践行动（做出抉择）视角下，行动者不得不将自己视为自由的——这两种语言游戏承担着不同的理性职能。',
          },
        ],
        nextBridge: '可点击右侧概念卡中的「先验自由」或「硬决定论」，继续横向跳转概念谱系。',
        defaultCounterExpanded: false,
      };
    }

    return {
      id: `fw-fu-${Date.now()}`,
      turnIndex: nextIndex,
      modeLabel: '苏格拉底追问 · 联系现实案例',
      logicNodeTitle: '现实锚点：神经科学、算法推荐与刑法归责',
      logicNodeKind: 'followup',
      userQuestion:
        '联系现实案例：在神经影像扫描与算法精准操纵注意力的时代，自由意志争论如何直接改写司法审判与数字治理？',
      coreIntuition:
        '哲学概念并非书斋游戏——一旦法庭采纳脑损伤决定论辩护，或平台用算法微调重塑用户偏好，相容论与硬决定论的分界便直接变成了制度设计红线。',
      paragraphs: [
        '在现代刑法中，一个经典案例是因额叶脑瘤突发异常冲动、切除肿瘤后行为恢复正常的被告人。这迫使法律人追问：如果脑瘤引起的冲动可以减免道德责任，那么长期贫困、童年创伤与基因缺陷共同塑造的神经回路，在因果本质上与脑瘤究竟有何区别？',
        '更逼近当下的则是算法平台与景观社会：当推荐引擎利用多巴胺反馈循环隐秘地改写你的“一阶欲望”乃至“二阶欲望”时，即便没有任何人拿枪指着你，你还能说自己拥有相容论意义上的消极自由吗？这恰恰把形而上学追问引向了政治哲学与技术封建主义。',
      ],
      quote: {
        text: '最深层的权力不是禁止你做想做的事，而是提前塑造你想要什么。',
        source: '史蒂文·卢克斯，《权力：一种激进的观点》，1974',
      },
      counterPerspectives: [
        {
          title: '过度去责任化的制度风险',
          body: '法哲学家警示：如果把一切越轨行为都归因于算法诱导或神经决定，不仅会削弱法律的边际威慑力，还可能把公民降格为只需“治疗与管控”的客体，反而打开了全景敞视式父权干预的大门。',
        },
      ],
      nextBridge: '推荐跳转左栏「W11 AI 与平台帝国」或「W04 国家与自由」，用政治经济学继续解剖偏好塑造。',
      defaultCounterExpanded: false,
    };
  }

  // Contextual follow-up for any of the 84 PPE Weekly Daily Propositions
  const wkLabel = activeWeek ? `${activeWeek.id} ${activeWeek.title}` : '当前思辨命题';
  if (kind === 'challenge') {
    return {
      id: `ppe-fu-${Date.now()}`,
      turnIndex: nextIndex,
      modeLabel: `苏格拉底追问 · 质疑此前提（${wkLabel}）`,
      logicNodeTitle: `质疑前提：${sourceTurn.userQuestion.slice(0, 14)}…`,
      logicNodeKind: 'antithesis',
      userQuestion: `质疑此前提：围绕「${sourceTurn.userQuestion}」，这一命题暗中偷渡了哪两个未经证明的隐含前提？`,
      coreIntuition:
        '任何看似雄辩的政治哲学或经济学命题，只要把它放进极端边界条件中挤压，隐藏在定义背后的前提就会立刻显形。',
      paragraphs: [
        '第一层拷问来自休谟铡刀与定义边界：命题是否把某个特定历史阶段（如高度信息透明的理想市场或稳定的宪政共同体）下的经验规律，悄悄升格为了放之四海而皆准的普遍必然？一旦遭遇交易成本飙升、监管俘获或路径依赖，推论链条是否立刻断裂？',
        '第二层拷问来自反事实检验与可证伪性：请试着写下一个具体的反例条件——“如果现实中出现 X 现象，我就必须承认原命题失效”。如果你发现无论现实如何演变，这套理论总能自圆其说，那么它很可能已经滑向了不可证伪的意识形态修辞。',
      ],
      quote: {
        text: '一个无法被任何可设想事件所反驳的理论，是非科学的。不可反驳性不是一个理论的美德，而是它的缺陷。',
        source: '卡尔·波普尔，《猜想与反驳》，1963',
      },
      counterPerspectives: [
        {
          title: '过度怀疑论的陷阱',
          body: '需警惕将“指出隐含前提”等同于“彻底推翻理论”——社会科学模型本就是对复杂现实的有意简化。真正高阶的思辨不是宣称“一切皆相对”，而是精确标定出该理论的有效适用区间。',
        },
      ],
      nextBridge: '可在底部悬浮输入框选择「概念辨析」，直接写下你识别出的隐含前提并沉淀为概念边界卡。',
      defaultCounterExpanded: false,
    };
  }

  if (kind === 'compare') {
    const thinkerList = activeWeek?.thinkers.slice(0, 4).map((t) => `${t.name}（${t.domain}）`).join('、') ?? '对立学派';
    return {
      id: `ppe-fu-${Date.now()}`,
      turnIndex: nextIndex,
      modeLabel: `苏格拉底追问 · 对比其他流派（${wkLabel}）`,
      logicNodeTitle: '流派对撞：本周核心思想家交锋坐标',
      logicNodeKind: 'followup',
      userQuestion: `对比其他流派：如果把这一命题放到本周思想星图（${thinkerList}）的交叉火力下，不同学派会如何撕裂它？`,
      coreIntuition:
        '同一问题在认识论、政治权力与政治经济学三套透镜下会呈现截然不同的因果主线，分歧的根源往往在于各派把不同变量设为了“外生常量”。',
      paragraphs: [
        '站在制度与权力透镜下，学者优先追问：谁制定规则？谁承担风险？这往往会揭示隐藏在表面共识背后的寡头铁律、搭便车困境或文化霸权。',
        '而站在经济学与博弈论透镜下，分析则转向边际激励与纳什均衡：哪怕出发点无比崇高，如果激励结构与人类理性自利背道而驰，政策在执行中就会催生柠檬市场般的逆向选择。建议切换到顶部「星图」或「辩论树」，直接观察本周思想家之间的对撞虚线与继承实线。',
      ],
      quote: {
        text: '不同的范式并非只是对同一组事实给出不同答案，它们甚至决定了哪些问题才配被称为问题。',
        source: '托马斯·库恩，《科学革命的结构》，1962',
      },
      counterPerspectives: [
        {
          title: '警惕“折中主义”的和稀泥',
          body: '对比多流派的目的是看清各自无法调和的硬冲突，而非轻率地得出“双方各有一半道理”。试着被迫选边站队，再去承受对手最强硬的反击。',
        },
      ],
      nextBridge: '提示：点击顶部「星图」即可用 BFS 寻路工具找出任意两位思想家之间的最短思想交锋链路。',
      defaultCounterExpanded: false,
    };
  }

  return {
    id: `ppe-fu-${Date.now()}`,
    turnIndex: nextIndex,
    modeLabel: `苏格拉底追问 · 联系现实案例（${wkLabel}）`,
    logicNodeTitle: '现实投射：AI、金融与组织博弈中的映射',
    logicNodeKind: 'followup',
    userQuestion: `联系现实案例：今天现实世界中的哪类冲突最直观地暴露了「${sourceTurn.userQuestion.slice(0, 26)}…」的张力？`,
    coreIntuition:
      '把原典概念拉回当代现实，检验它能否穿透新闻表象：从平台算法抽租、宏观周期波动到职场组织内卷，底层结构仍在反复重演。',
    paragraphs: [
      '尝试用“三步落地检验法”审视这一命题：① 制度与权力层——现实中是否存在类似全景敞视或监管俘获的不对称结构？② 激励与稀缺层——参与者是否陷入了位置商品竞争或个体理性导致集体受损的纳什均衡？③ 极端风险层——当遭遇明斯基时刻或黑天鹅冲击时，这套主张能否保持反脆弱？',
      '你可以在底部输入框写下你身边的 1 个真实案例（如学术评价体系、AI 替代冲击或行业周期），将其沉淀到右栏概念卡或「卡片」抽屉的三色边注【命/前/漏】中。',
    ],
    quote: {
      text: '哲学家们只是用不同的方式解释世界，问题在于改变世界。',
      source: '卡尔·马克思，《关于费尔巴哈的提纲》，1845',
    },
    counterPerspectives: [
      {
        title: '警惕“拿锤子看什么都像钉子”',
        body: '现实案例往往同时混杂技术变迁、地缘政治与制度偶然，绝不可用单一理论强行裁剪事实；保留反例和解释盲区，才是真正成熟的研究者心态。',
      },
    ],
    nextBridge: '点击卡片底部「复制对抗 Prompt」，即可把本轮论点无缝带入 AI 对话继续深度交锋。',
    defaultCounterExpanded: false,
  };
}

/**
 * Generates an interactive Socratic response when the user submits from the Floating Rounded Composer
 * under one of the 4 Quick Modes: 概念辨析 | 思想实验 | 流派交锋 | 原典精读
 */
export function buildComposerTurn(
  userInput: string,
  mode: QuickModeId,
  nextIndex: number,
  topicTitle: string,
): SocraticTurn {
  const shortTitle = userInput.length > 18 ? `${userInput.slice(0, 17)}…` : userInput;

  if (mode === '概念辨析') {
    return {
      id: `usr-${Date.now()}`,
      turnIndex: nextIndex,
      modeLabel: `概念辨析 · 第 ${nextIndex} 轮`,
      logicNodeTitle: `辨析：${shortTitle}`,
      logicNodeKind: 'followup',
      userQuestion: userInput,
      coreIntuition:
        '概念辨析的第一步是拒绝模糊的日常同义词：先划定“必要条件”与“充分条件”，再检验它在休谟铡刀两侧（事实描述 vs 价值规范）分别扮演什么角色。',
      paragraphs: [
        `针对你提出的「${userInput}」，如果我们沿用维特根斯坦语言游戏的诊断视角，绝大多数陷入僵局的争论，根源都在于双方在同一个词下混用了两套截然不同的定义（例如在“自由意志”讨论中混同了“免于强迫的消极自由”与“不受物理因果制约的先验自由”）。`,
        `请试着用一句话完成三元界定：① 该概念在「${topicTitle}」中最核心的判准是什么？② 与它最容易混淆的近邻概念区别在哪？③ 一旦超出什么边界条件，这个概念就会失去解释力？点击正文任意高亮术语，即可在右侧打开概念卡片继续对照。`,
      ],
      quote: {
        text: '哲学的目的就是使思想在逻辑上清晰。哲学不是一门学说，而是一项活动。',
        source: '路德维希·维特根斯坦，《逻辑哲学论》，1921',
      },
      counterPerspectives: [
        {
          title: '警惕“定义即论证”的本质主义陷阱',
          body: '卡尔·波普尔提醒我们：不要试图通过给语词下“唯一正确定义”来解决实质问题。定义只是从左向右阅读的缩写标签，真正的战场在于定义之后做出的可证伪经验判断或规范推演。',
        },
      ],
      nextBridge: '可将此条概念辨析直接收入右上角「卡片」抽屉，建立你的长期概念边界卡。',
      defaultCounterExpanded: false,
    };
  }

  if (mode === '思想实验') {
    return {
      id: `usr-${Date.now()}`,
      turnIndex: nextIndex,
      modeLabel: `思想实验 · 第 ${nextIndex} 轮`,
      logicNodeTitle: `实验：${shortTitle}`,
      logicNodeKind: 'antithesis',
      userQuestion: userInput,
      coreIntuition:
        '好的思想实验就像物理学中的真空斜面：它剥离次要噪声，把潜藏的道德直觉或逻辑矛盾逼到退无可退的角落。',
      paragraphs: [
        `顺着你的设问「${userInput}」，我们可以参照法兰克福反例与无知之幕的构造方法，设置一组“控制变量对照实验”：保持所有外部结果完全一致，只改变其中唯一一个关键变量（例如意图来源、信息对称度或是否存在替代选项）。`,
        '如果我们的直觉判断在对照中突然发生翻转，那就证明被改变的那个变量才是真正的规范支点；反之，如果直觉毫无波动，则说明原先以为至关重要的原则（如传统替代可能性原则）其实只是冗余假设。',
      ],
      quote: {
        text: '哲学思想实验不是对幻想世界的猜测，而是检验我们既有概念体系承重极限的压力测试。',
        source: '思想实验方法论 · 参照罗尔斯与法兰克福',
      },
      counterPerspectives: [
        {
          title: '“直觉泵”的失真风险',
          body: '丹尼尔·丹尼特警示：过于离奇的思想实验（如脑中芯片、瞬移克隆）可能抽空了人类道德直觉演化所依赖的现实背景，导致我们在真空中得出荒谬的假直觉。',
        },
      ],
      nextBridge: '试着追问：如果在你的思想实验中把“一次性博弈”改为“重复博弈”，结论是否会反转？',
      defaultCounterExpanded: false,
    };
  }

  if (mode === '原典精读') {
    return {
      id: `usr-${Date.now()}`,
      turnIndex: nextIndex,
      modeLabel: `原典精读 · 第 ${nextIndex} 轮`,
      logicNodeTitle: `精读：${shortTitle}`,
      logicNodeKind: 'followup',
      userQuestion: userInput,
      coreIntuition:
        '精读原典切忌只摘抄金句：必须用三色边注法【命/前/漏】还原作者当时究竟在反驳哪一位具体对手、立论依赖哪条隐蔽前提。',
      paragraphs: [
        `围绕你提交的精读焦点「${userInput}」，建议按“三色边注法”立刻解剖：①【命】用不超过两句话复述核心命题，确保不借用作者的修辞黑话；②【前】标出文本未明说却赖以成立的制度或人性前提；③【漏】站在最强对手（如休谟对笛卡尔、康德对相容论、波兰尼对自律市场）的立场找出一条致命反例。`,
        '如果你已经识别出具体的原典段落漏洞，点击顶部「卡片」打开三色边注本即可一键落盘，并同步到 4-Sheet Excel 个人学习档案。',
      ],
      quote: {
        text: '读经典不是为了背诵已死的答案，而是为了旁听人类最顶尖头脑在危机时刻如何彼此交锋。',
        source: 'Agora 原典精读规范 · 三色边注法',
      },
      counterPerspectives: [
        {
          title: '时代错置（Anachronism）警示',
          body: '剑桥学派思想史家昆廷·斯金纳提醒：脱离作者所处的具体政治危机与论战语境去硬套当代词汇，往往会误读原典真正想解决的问题。',
        },
      ],
      nextBridge: '点击顶部「时间轴」，可把该原典放回跨世纪历史泳道中查看前后思想谱系。',
      defaultCounterExpanded: false,
    };
  }

  // Default: 流派交锋
  return {
    id: `usr-${Date.now()}`,
    turnIndex: nextIndex,
    modeLabel: `流派交锋 · 第 ${nextIndex} 轮`,
    logicNodeTitle: `交锋：${shortTitle}`,
    logicNodeKind: 'antithesis',
    userQuestion: userInput,
    coreIntuition:
      '你已经亮出论点——现在进入严酷的苏格拉底反击：任何未经最强对手拷打的直觉，都只停留在“意见”而非“经受过检验的判断”。',
    paragraphs: [
      `针对你的立论「${userInput}」，反方审问官会立刻从两个方向包抄：① 逻辑一致性检验——如果你接受这一判断，是否被迫同时接受它在极端情形下的反直觉推论？这就像功利主义面对少数人牺牲、或硬决定论面对刑罚废除时的两难。`,
      '② 结构与激励检验——在充满信息不对称与路径依赖的现实社会里，你的方案是否暗中预设了“完美理性的行动者”或“毫无私利的中立裁判”？一旦把官僚自利（寡头铁律）或集体行动僵局（搭便车困境）放回方程，你的论点还站得住脚吗？',
    ],
    quote: {
      text: '只懂得自己这一方论点的人，其实对这一方也所知甚少。他必须能够从真正相信相反观点的人那里听到最强有力的辩护。',
      source: '约翰·斯图亚特·密尔，《论自由》，1859',
    },
    counterPerspectives: [
      {
        title: '下一轮立场修正邀请',
        body: '不必固守第一反应的立场：如果反方的攻击确实击穿了你的某条前提，试着给出“修正后的有边界条件版本”——这正是进入辩论树长出新综合分支的最佳时刻。',
      },
    ],
    nextBridge: '可点击下方按钮复制完整对抗 Prompt 交给 AI 深挖，或切入「辩论树」将其挂接为新分支。',
    defaultCounterExpanded: false,
  };
}
