import React, { useRef } from 'react';
import { Download, FileSpreadsheet, Package, Upload, X } from 'lucide-react';
import {
  ACCENT_SWATCHES,
  DEBATE_STYLE_OPTIONS,
  PROMPT_VAR_HINT,
  THEME_OPTIONS,
} from '../data/uiConfig';
import type { CurriculumPack, DebateStyleId, UserSettings } from '../types/atlas';

export interface SettingsDrawerProps {
  readonly open: boolean;
  readonly pack: CurriculumPack;
  readonly settings: UserSettings;
  readonly onClose: () => void;
  readonly onUpdateSetting: <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => void;
  readonly onSwitchDebateStyle: (style: DebateStyleId) => void;
  readonly onExportExcel: () => void;
  readonly onImportPackFile: (file: File) => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  open,
  pack,
  settings,
  onClose,
  onUpdateSetting,
  onSwitchDebateStyle,
  onExportExcel,
  onImportPackFile,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-ink/35 backdrop-blur-[2px]" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-label="个性化设置与开源课包引擎"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-[560px] max-w-[100vw] flex-col border-l border-hairline bg-sheet dark:bg-sheet shadow-observatory"
      >
        <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
          <h2 className="font-serif text-[17px] font-semibold text-ink dark:text-ink">
            个性化设置 & 开源课包引擎
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-control border border-hairline bg-parchment dark:bg-parchment px-2.5 py-1 text-xs text-softInk dark:text-softInk hover:border-hairlineStrong hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
            <span>关闭</span>
          </button>
        </div>

        <div className="custom-scroll flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {/* 1. Theme & Accent */}
          <div className="rounded-card border border-hairline bg-parchment/55 dark:bg-parchment/55 p-4">
            <h3 className="mb-3 text-xs font-semibold tracking-wider text-academy dark:text-academy">
              1. 视觉主题与主强调色
            </h3>
            <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {THEME_OPTIONS.map((th) => {
                const isActive = settings.theme === th.id;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => onUpdateSetting('theme', th.id)}
                    className={
                      isActive
                        ? 'rounded-control border border-academy bg-academy/10 px-2.5 py-2.5 text-center transition-all'
                        : 'rounded-control border border-hairline bg-sheet dark:bg-sheet px-2.5 py-2.5 text-center transition-all hover:border-hairlineStrong'
                    }
                  >
                    <div className="text-xs font-semibold text-ink dark:text-ink">{th.name}</div>
                    <div className="mt-0.5 font-mono text-[9.5px] text-graphite dark:text-graphite">{th.desc}</div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs text-graphite dark:text-graphite">强调色：</span>
              {ACCENT_SWATCHES.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.label}
                  onClick={() => onUpdateSetting('accentColor', sw.hex)}
                  style={{ backgroundColor: sw.hex }}
                  className={
                    settings.accentColor.toLowerCase() === sw.hex.toLowerCase()
                      ? 'h-6 w-6 rounded-full ring-2 ring-ink ring-offset-2 ring-offset-sheet transition-transform'
                      : 'h-6 w-6 rounded-full opacity-80 transition-transform hover:scale-110 hover:opacity-100'
                  }
                />
              ))}
              <input
                type="color"
                aria-label="自定义强调色"
                value={settings.accentColor}
                onChange={(e) => onUpdateSetting('accentColor', e.target.value)}
                className="h-6 w-7 cursor-pointer rounded border-none bg-transparent"
              />
            </div>
          </div>

          {/* 2. AI Persona & Prompt Template */}
          <div className="rounded-card border border-hairline bg-parchment/55 dark:bg-parchment/55 p-4">
            <h3 className="mb-2.5 text-xs font-semibold tracking-wider text-academy dark:text-academy">
              2. AI 辩论陪练人格 & 提示词模板定制
            </h3>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {DEBATE_STYLE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSwitchDebateStyle(opt.id)}
                  className={
                    settings.debateStyle === opt.id
                      ? 'rounded-full bg-academy px-3 py-1 text-xs font-medium text-onAcademy'
                      : 'rounded-full border border-hairline bg-sheet dark:bg-sheet px-3 py-1 text-xs text-softInk dark:text-softInk hover:text-ink'
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <textarea
              key={settings.debateStyle}
              defaultValue={settings.customPrompt}
              onBlur={(e) => onUpdateSetting('customPrompt', e.target.value)}
              className="min-h-[116px] w-full resize-y rounded-control border border-hairlineStrong bg-sheet dark:bg-sheet px-3 py-2 font-mono text-[11.5px] leading-relaxed text-softInk dark:text-softInk outline-none focus:border-academy"
            />
            <div className="mt-1.5 font-mono text-[10.5px] text-graphite dark:text-graphite">{PROMPT_VAR_HINT}</div>
          </div>

          {/* 3. Study & Physics Controls */}
          <div className="rounded-card border border-hairline bg-parchment/55 dark:bg-parchment/55 p-4">
            <h3 className="mb-2 text-xs font-semibold tracking-wider text-academy dark:text-academy">
              3. 学习机制与星图物理调校
            </h3>
            <div className="divide-y divide-hairline text-xs text-softInk dark:text-softInk">
              <label className="flex cursor-pointer items-center justify-between py-2">
                <span>每日命题“先表态再看反击”盲测提示</span>
                <input
                  type="checkbox"
                  checked={settings.blindFirst}
                  onChange={(e) => onUpdateSetting('blindFirst', e.target.checked)}
                  className="h-4 w-4 accent-academy"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between py-2">
                <span>星图圆章内显示历史年份</span>
                <input
                  type="checkbox"
                  checked={settings.showYears}
                  onChange={(e) => onUpdateSetting('showYears', e.target.checked)}
                  className="h-4 w-4 accent-academy"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between py-2">
                <span>节点下方显示思想家英文名</span>
                <input
                  type="checkbox"
                  checked={settings.showEnglish}
                  onChange={(e) => onUpdateSetting('showEnglish', e.target.checked)}
                  className="h-4 w-4 accent-academy"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between py-2">
                <span>对撞虚线开启微动画</span>
                <input
                  type="checkbox"
                  checked={settings.animateEdges}
                  onChange={(e) => onUpdateSetting('animateEdges', e.target.checked)}
                  className="h-4 w-4 accent-academy"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between py-2">
                <span>巡游与聚焦时开启平滑镜头飞行</span>
                <input
                  type="checkbox"
                  checked={settings.autoFlyCamera}
                  onChange={(e) => onUpdateSetting('autoFlyCamera', e.target.checked)}
                  className="h-4 w-4 accent-academy"
                />
              </label>
            </div>

            <div className="mt-3 space-y-2.5 border-t border-hairline pt-3 text-xs text-softInk dark:text-softInk">
              <div className="flex items-center gap-3">
                <span className="w-20 shrink-0 text-graphite">节点缩放</span>
                <input
                  type="range"
                  min={0.75}
                  max={1.35}
                  step={0.05}
                  value={settings.nodeScale}
                  onChange={(e) => onUpdateSetting('nodeScale', parseFloat(e.target.value))}
                  className="flex-1 accent-academy"
                />
                <span className="w-10 text-right font-mono">{Math.round(settings.nodeScale * 100)}%</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-20 shrink-0 text-graphite">物理斥力</span>
                <input
                  type="range"
                  min={14000}
                  max={44000}
                  step={2000}
                  value={settings.physicsRepulsion}
                  onChange={(e) => onUpdateSetting('physicsRepulsion', parseInt(e.target.value, 10))}
                  className="flex-1 accent-academy"
                />
                <span className="w-10 text-right font-mono">{Math.round(settings.physicsRepulsion / 1000)}k</span>
              </div>
            </div>
          </div>

          {/* 4. Open-Source Pack & Data Management */}
          <div className="rounded-card border border-hairline bg-parchment/55 dark:bg-parchment/55 p-4">
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-academy dark:text-academy">
              <Package className="h-3.5 w-3.5" />
              4. 开源课包与个人档案隔离管理
            </h3>
            <p className="mb-3 text-xs leading-relaxed text-softInk dark:text-softInk">
              当前课包：<strong className="text-ink dark:text-ink">{pack.name}</strong>（v{pack.version} ·{' '}
              {pack.license ?? 'MITNC-1.1'}）。个人进度与笔记存于 <code className="text-academy">user_data/user_profile.json</code>（已由{' '}
              <code>.gitignore</code> 隔离），可直接推送开源仓库。
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onExportExcel}
                className="inline-flex items-center gap-1.5 rounded-control bg-academy px-3 py-1.5 text-xs font-medium text-onAcademy hover:opacity-90"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>同步导出 5-Sheet Excel（含PDF笔记）</span>
              </button>
              <a
                href={`/api/pack/export?packId=${encodeURIComponent(pack.packId)}`}
                className="inline-flex items-center gap-1.5 rounded-control border border-hairlineStrong bg-sheet dark:bg-sheet px-3 py-1.5 text-xs font-medium text-softInk dark:text-softInk hover:border-academy hover:text-academy"
              >
                <Download className="h-3.5 w-3.5" />
                <span>导出纯净开源课包 JSON</span>
              </a>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-control border border-hairlineStrong bg-sheet dark:bg-sheet px-3 py-1.5 text-xs font-medium text-softInk dark:text-softInk hover:border-academy hover:text-academy"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>导入自定义 JSON 课包</span>
              </button>
              <a
                href="/api/user/export"
                className="inline-flex items-center gap-1.5 rounded-control border border-hairline bg-sheet dark:bg-sheet px-3 py-1.5 text-xs font-medium text-graphite hover:border-hairlineStrong hover:text-ink"
              >
                <span>备份个人存档 JSON</span>
              </a>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onImportPackFile(f);
                e.target.value = '';
              }}
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default SettingsDrawer;
