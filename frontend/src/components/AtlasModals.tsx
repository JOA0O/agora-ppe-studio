import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type {
  ConceptCard,
  DebateNodeKind,
  EdgeRelationType,
  ScopedThinker,
} from '../types/atlas';
import { formatYear } from '../utils/graphLayouts';

export interface AtlasModalsProps {
  readonly cardModal: {
    readonly open: boolean;
    readonly editCard?: ConceptCard | null;
    readonly prefillThinker?: ScopedThinker | null;
    readonly defaultWeekId: string;
  };
  readonly debateModal: {
    readonly open: boolean;
    readonly parentId: string | null;
    readonly weekId: string;
  };
  readonly edgeModal: {
    readonly open: boolean;
    readonly thinkers: readonly ScopedThinker[];
    readonly defaultSourceId: string | null;
  };
  readonly onCloseCard: () => void;
  readonly onSaveCard: (payload: Omit<ConceptCard, 'id' | 'updatedAt'>, editId?: string) => void;
  readonly onCloseDebate: () => void;
  readonly onSaveDebate: (payload: {
    readonly parentId: string | null;
    readonly kind: DebateNodeKind;
    readonly speaker: string;
    readonly title: string;
    readonly summary: string;
  }) => void;
  readonly onCloseEdge: () => void;
  readonly onSaveEdge: (payload: {
    readonly source: string;
    readonly target: string;
    readonly type: EdgeRelationType;
    readonly label: string;
  }) => void;
}

export const AtlasModals: React.FC<AtlasModalsProps> = ({
  cardModal,
  debateModal,
  edgeModal,
  onCloseCard,
  onSaveCard,
  onCloseDebate,
  onSaveDebate,
  onCloseEdge,
  onSaveEdge,
}) => {
  const [quarter, setQuarter] = useState('W01');
  const [mastery, setMastery] = useState('精读中');
  const [thinker, setThinker] = useState('');
  const [thinkerId, setThinkerId] = useState('');
  const [work, setWork] = useState('');
  const [concept, setConcept] = useState('');
  const [proposition, setProposition] = useState('');
  const [boundary, setBoundary] = useState('');
  const [adversaries, setAdversaries] = useState('');
  const [realCase, setRealCase] = useState('');

  const [dKind, setDKind] = useState<DebateNodeKind>('rebuttal');
  const [dSpeaker, setDSpeaker] = useState('我的反驳');
  const [dTitle, setDTitle] = useState('');
  const [dSummary, setDSummary] = useState('');

  const [eSource, setESource] = useState('');
  const [eTarget, setETarget] = useState('');
  const [eType, setEType] = useState<EdgeRelationType>('opposes');
  const [eLabel, setELabel] = useState('');

  useEffect(() => {
    if (!cardModal.open) return;
    if (cardModal.editCard) {
      const c = cardModal.editCard;
      setQuarter(c.quarter);
      setMastery(c.mastery);
      setThinker(c.thinker);
      setThinkerId(c.thinkerId);
      setWork(c.work);
      setConcept(c.concept);
      setProposition(c.proposition);
      setBoundary(c.boundary);
      setAdversaries(c.adversaries);
      setRealCase(c.realCase);
    } else {
      const t = cardModal.prefillThinker;
      setQuarter(t ? t.weekId : cardModal.defaultWeekId);
      setMastery('精读中');
      setThinker(t ? t.name : '');
      setThinkerId(t ? t.id : '');
      setWork(t ? t.work : '');
      setConcept('');
      setProposition('');
      setBoundary('');
      setAdversaries('');
      setRealCase('');
    }
  }, [cardModal]);

  useEffect(() => {
    if (!debateModal.open) return;
    setDKind('rebuttal');
    setDSpeaker(`我 · ${debateModal.weekId}`);
    setDTitle('');
    setDSummary('');
  }, [debateModal]);

  useEffect(() => {
    if (!edgeModal.open) return;
    const first = edgeModal.defaultSourceId || edgeModal.thinkers[0]?.id || '';
    const second = edgeModal.thinkers.find((t) => t.id !== first)?.id || first;
    setESource(first);
    setETarget(second);
    setEType('opposes');
    setELabel('');
  }, [edgeModal]);

  const inputClass =
    'w-full rounded-control border border-hairlineStrong bg-paper dark:bg-paper px-3 py-1.5 text-ink dark:text-ink outline-none focus:border-academy';

  return (
    <>
      {/* Card Modal */}
      {cardModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]" onClick={onCloseCard}>
          <div onClick={(e) => e.stopPropagation()} className="flex max-h-[88vh] w-full max-w-[540px] flex-col overflow-hidden rounded-panel border border-hairline bg-sheet dark:bg-sheet shadow-observatory">
            <div className="flex items-center justify-between border-b border-hairline px-5 py-3.5">
              <h3 className="font-serif text-[16px] font-semibold text-ink dark:text-ink">
                {cardModal.editCard ? `编辑概念边界卡 · ${cardModal.editCard.id}` : '新建概念边界卡'}
              </h3>
              <button type="button" onClick={onCloseCard} className="rounded-md p-1 text-graphite hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="custom-scroll flex-1 space-y-3 overflow-y-auto px-5 py-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block font-semibold text-academy">所属周次</span>
                  <input value={quarter} onChange={(e) => setQuarter(e.target.value)} className={inputClass} />
                </label>
                <label className="block">
                  <span className="mb-1 block font-semibold text-academy">掌握度</span>
                  <select value={mastery} onChange={(e) => setMastery(e.target.value)} className={inputClass}>
                    <option>精读中</option>
                    <option>待原典校验</option>
                    <option>已拆解</option>
                    <option>已内化</option>
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block font-semibold text-academy">思想家</span>
                  <input value={thinker} onChange={(e) => setThinker(e.target.value)} className={inputClass} />
                </label>
                <label className="block">
                  <span className="mb-1 block font-semibold text-academy">原典著作</span>
                  <input value={work} onChange={(e) => setWork(e.target.value)} className={inputClass} />
                </label>
              </div>
              <label className="block">
                <span className="mb-1 block font-semibold text-academy">核心概念 *</span>
                <input value={concept} onChange={(e) => setConcept(e.target.value)} placeholder="如：相容论 / 归纳问题 / 位置商品" className={inputClass} />
              </label>
              <label className="block">
                <span className="mb-1 block font-semibold text-academy">核心命题（≤3 句）</span>
                <textarea value={proposition} onChange={(e) => setProposition(e.target.value)} className={`min-h-[60px] ${inputClass}`} />
              </label>
              <label className="block">
                <span className="mb-1 block font-semibold text-academy">隐含前提与失效边界</span>
                <textarea value={boundary} onChange={(e) => setBoundary(e.target.value)} className={`min-h-[64px] ${inputClass}`} />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block font-semibold text-academy">主要对手</span>
                  <input value={adversaries} onChange={(e) => setAdversaries(e.target.value)} className={inputClass} />
                </label>
                <label className="block">
                  <span className="mb-1 block font-semibold text-academy">现实锚点案例</span>
                  <input value={realCase} onChange={(e) => setRealCase(e.target.value)} className={inputClass} />
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-hairline px-5 py-3">
              <button type="button" onClick={onCloseCard} className="rounded-control border border-hairline bg-parchment px-3.5 py-1.5 text-xs text-softInk hover:text-ink">取消</button>
              <button
                type="button"
                onClick={() => {
                  if (!concept.trim()) return;
                  onSaveCard(
                    { quarter, mastery, thinker, thinkerId, work, concept: concept.trim(), proposition, boundary, adversaries, realCase },
                    cardModal.editCard?.id,
                  );
                }}
                className="rounded-control bg-academy px-4 py-1.5 text-xs font-medium text-onAcademy hover:opacity-90"
              >
                保存卡片
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Debate Branch Modal */}
      {debateModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]" onClick={onCloseDebate}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[480px] overflow-hidden rounded-panel border border-hairline bg-sheet dark:bg-sheet shadow-observatory">
            <div className="flex items-center justify-between border-b border-hairline px-5 py-3.5">
              <h3 className="font-serif text-[16px] font-semibold text-ink dark:text-ink">在 {debateModal.weekId} 辩论树长出新分支</h3>
              <button type="button" onClick={onCloseDebate} className="rounded-md p-1 text-graphite hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 px-5 py-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block font-semibold text-academy">分支类型</span>
                  <select value={dKind} onChange={(e) => setDKind(e.target.value as DebateNodeKind)} className={inputClass}>
                    <option value="rebuttal">反击 / 质疑</option>
                    <option value="synthesis">立场修正 / 综合</option>
                    <option value="claim">新立论断言</option>
                    <option value="open">待深挖引申</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block font-semibold text-academy">发言者 / 标签</span>
                  <input value={dSpeaker} onChange={(e) => setDSpeaker(e.target.value)} className={inputClass} />
                </label>
              </div>
              <label className="block">
                <span className="mb-1 block font-semibold text-academy">分支核心命题 *</span>
                <input value={dTitle} onChange={(e) => setDTitle(e.target.value)} placeholder="一句话概括你的反驳或引申..." className={inputClass} />
              </label>
              <label className="block">
                <span className="mb-1 block font-semibold text-academy">论证展开</span>
                <textarea value={dSummary} onChange={(e) => setDSummary(e.target.value)} placeholder="写下关键理由、反例或原典依据..." className={`min-h-[72px] ${inputClass}`} />
              </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-hairline px-5 py-3">
              <button type="button" onClick={onCloseDebate} className="rounded-control border border-hairline bg-parchment px-3.5 py-1.5 text-xs text-softInk hover:text-ink">取消</button>
              <button
                type="button"
                onClick={() => {
                  if (!dTitle.trim()) return;
                  onSaveDebate({
                    parentId: debateModal.parentId,
                    kind: dKind,
                    speaker: dSpeaker.trim() || '我',
                    title: dTitle.trim(),
                    summary: dSummary.trim() || dTitle.trim(),
                  });
                }}
                className="rounded-control bg-academy px-4 py-1.5 text-xs font-medium text-onAcademy hover:opacity-90"
              >
                加入辩论树
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edge Modal */}
      {edgeModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]" onClick={onCloseEdge}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[460px] overflow-hidden rounded-panel border border-hairline bg-sheet dark:bg-sheet shadow-observatory">
            <div className="flex items-center justify-between border-b border-hairline px-5 py-3.5">
              <h3 className="font-serif text-[16px] font-semibold text-ink dark:text-ink">添加思想交锋连线</h3>
              <button type="button" onClick={onCloseEdge} className="rounded-md p-1 text-graphite hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 px-5 py-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block font-semibold text-academy">起点思想家</span>
                  <select value={eSource} onChange={(e) => setESource(e.target.value)} className={inputClass}>
                    {edgeModal.thinkers.map((t) => (
                      <option key={t.id} value={t.id}>{t.name} ({formatYear(t.year)})</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block font-semibold text-academy">终点思想家</span>
                  <select value={eTarget} onChange={(e) => setETarget(e.target.value)} className={inputClass}>
                    {edgeModal.thinkers.map((t) => (
                      <option key={t.id} value={t.id}>{t.name} ({formatYear(t.year)})</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="mb-1 block font-semibold text-academy">关系类型</span>
                <select value={eType} onChange={(e) => setEType(e.target.value as EdgeRelationType)} className={inputClass}>
                  <option value="opposes">对撞 / 反驳（暗陶土虚线）</option>
                  <option value="extends">继承 / 延伸（学术蓝实线）</option>
                  <option value="synthesizes">综合 / 对话（赭金实线）</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block font-semibold text-academy">交锋核心一句话 *</span>
                <input value={eLabel} onChange={(e) => setELabel(e.target.value)} placeholder="如：经验论挑战先验必然性" className={inputClass} />
              </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-hairline px-5 py-3">
              <button type="button" onClick={onCloseEdge} className="rounded-control border border-hairline bg-parchment px-3.5 py-1.5 text-xs text-softInk hover:text-ink">取消</button>
              <button
                type="button"
                onClick={() => {
                  if (!eLabel.trim() || eSource === eTarget) return;
                  onSaveEdge({ source: eSource, target: eTarget, type: eType, label: eLabel.trim() });
                }}
                className="rounded-control bg-academy px-4 py-1.5 text-xs font-medium text-onAcademy hover:opacity-90"
              >
                加入星图
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AtlasModals;
