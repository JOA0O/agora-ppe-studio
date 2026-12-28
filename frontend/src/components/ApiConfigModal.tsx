import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  PlugZap,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import type { LlmConfigPatch, LlmTestResult } from '../hooks/useLlmConfig';
import type { LlmPublicConfig } from '../types/atlas';

export interface ApiConfigModalProps {
  readonly open: boolean;
  readonly config: LlmPublicConfig;
  readonly saving: boolean;
  readonly onClose: () => void;
  readonly onSave: (patch: LlmConfigPatch) => Promise<boolean>;
  readonly onTest: (patch: LlmConfigPatch) => Promise<LlmTestResult>;
}

export const ApiConfigModal: React.FC<ApiConfigModalProps> = ({
  open,
  config,
  saving,
  onClose,
  onSave,
  onTest,
}) => {
  const [provider, setProvider] = useState(config.provider);
  const [baseUrl, setBaseUrl] = useState(config.baseUrl);
  const [model, setModel] = useState(config.model);
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [useProxy, setUseProxy] = useState(config.useProxy);
  const [proxyUrl, setProxyUrl] = useState(config.proxyUrl);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<LlmTestResult | null>(null);

  useEffect(() => {
    if (!open) return;
    setProvider(config.provider);
    setBaseUrl(config.baseUrl);
    setModel(config.model);
    setApiKey('');
    setShowKey(false);
    setUseProxy(config.useProxy);
    setProxyUrl(config.proxyUrl || 'http://127.0.0.1:10081');
    setTestResult(null);
  }, [open, config]);

  if (!open) return null;

  const activePreset = config.presets.find((p) => p.id === provider);

  const handlePickPreset = (presetId: string) => {
    setProvider(presetId);
    setTestResult(null);
    const p = config.presets.find((x) => x.id === presetId);
    if (!p) return;
    if (p.baseUrl) setBaseUrl(p.baseUrl);
    if (p.defaultModel) setModel(p.defaultModel);
    // Suggest proxy for overseas providers, direct for domestic / local Ollama
    setUseProxy(presetId === 'openai' || presetId === 'gemini' || presetId === 'openrouter');
  };

  const buildPatch = (): LlmConfigPatch => ({
    provider,
    baseUrl: baseUrl.trim(),
    model: model.trim(),
    apiKey: apiKey.trim() || undefined,
    useProxy,
    proxyUrl: proxyUrl.trim(),
  });

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await onTest(buildPatch());
    setTestResult(res);
    setTesting(false);
  };

  const handleSave = async () => {
    const ok = await onSave(buildPatch());
    if (ok) onClose();
  };

  const inputClass =
    'w-full rounded-control border border-hairlineStrong bg-paper dark:bg-paper px-3 py-2 text-[13px] text-ink dark:text-ink placeholder:text-graphite/65 outline-none focus:border-academy';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="接入大模型 API 设置"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-[580px] flex-col overflow-hidden rounded-panel border border-hairline bg-sheet dark:bg-sheet shadow-observatory"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
          <div>
            <h2 className="font-serif text-[18px] font-semibold text-ink dark:text-ink">
              接入 AI 模型 API · 开启实时思辨对话
            </h2>
            <p className="mt-0.5 text-[12px] text-graphite dark:text-graphite">
              支持 DeepSeek、OpenAI、Gemini、通义千问、智谱、Kimi 与免费本地 Ollama
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭 API 配置弹窗"
            className="flex h-7 w-7 items-center justify-center rounded-control text-graphite hover:bg-parchment hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="custom-scroll flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {/* Provider Preset Chips */}
          <div className="space-y-2">
            <label className="block text-[12px] font-semibold text-graphite dark:text-graphite">
              1. 选择模型服务商（一键填充接口地址）
            </label>
            <div className="flex flex-wrap gap-1.5">
              {config.presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePickPreset(p.id)}
                  className={
                    provider === p.id
                      ? 'rounded-full bg-academy px-3 py-1 text-[12px] font-medium text-onAcademy transition-all'
                      : 'rounded-full border border-hairline bg-parchment/75 dark:bg-parchment/75 px-3 py-1 text-[12px] text-softInk dark:text-softInk hover:border-hairlineStrong hover:text-ink'
                  }
                >
                  {p.name}
                </button>
              ))}
            </div>
            {activePreset?.hint && (
              <p className="text-[11.5px] text-graphite dark:text-graphite">
                提示：{activePreset.hint}
              </p>
            )}
          </div>

          {/* Base URL + Model */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-[12px] font-semibold text-academy">Base URL</span>
              <input
                type="text"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://api.deepseek.com/v1"
                className={`${inputClass} font-mono text-[12px]`}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[12px] font-semibold text-academy">模型名称 (Model)</span>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="deepseek-chat"
                className={`${inputClass} font-mono text-[12px]`}
              />
            </label>
          </div>

          {/* Quick Model Pills */}
          {activePreset && activePreset.models.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-graphite">常用模型：</span>
              {activePreset.models.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModel(m)}
                  className={
                    model === m
                      ? 'rounded-md border border-academy bg-academy/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-academy'
                      : 'rounded-md border border-hairline bg-parchment/60 px-2 py-0.5 font-mono text-[11px] text-graphite hover:text-ink'
                  }
                >
                  {m}
                </button>
              ))}
            </div>
          )}

          {/* API Key Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-academy">
                API Key {activePreset?.requiresKey === false ? '（本地 Ollama 可留空）' : ''}
              </span>
              {config.hasKey && (
                <span className="font-mono text-[11px] text-sage">
                  已保存：{config.apiKeyMasked}（留空保持不变）
                </span>
              )}
            </div>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={config.hasKey ? '输入新密钥以替换，或留空沿用已保存密钥' : 'sk-...'}
                className={`${inputClass} pr-10 font-mono text-[12px]`}
              />
              <button
                type="button"
                onClick={() => setShowKey((p) => !p)}
                aria-label={showKey ? '隐藏密钥' : '显示密钥'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-graphite hover:text-ink"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Optional Local Proxy */}
          <div className="rounded-card border border-hairline bg-parchment/55 dark:bg-parchment/55 p-3.5 space-y-2.5">
            <label className="flex cursor-pointer items-center justify-between text-[12.5px] font-medium text-ink dark:text-ink">
              <span>通过本地代理转发请求（访问 OpenAI / Gemini / OpenRouter 时开启）</span>
              <input
                type="checkbox"
                checked={useProxy}
                onChange={(e) => setUseProxy(e.target.checked)}
                className="h-4 w-4 accent-academy"
              />
            </label>
            {useProxy && (
              <input
                type="text"
                value={proxyUrl}
                onChange={(e) => setProxyUrl(e.target.value)}
                placeholder="http://127.0.0.1:10081"
                className={`${inputClass} font-mono text-[12px]`}
              />
            )}
          </div>

          {/* Privacy Guarantee Banner */}
          <div className="flex items-start gap-2 rounded-control border border-hairline bg-parchment/40 dark:bg-parchment/40 px-3 py-2 text-[11.5px] leading-relaxed text-graphite dark:text-graphite">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
            <span>
              密钥仅保存在本机 <code>user_data/llm_config.json</code>（与学习备份及 Git 仓库彻底隔离），所有请求由本机 Python 服务直接转发至你指定的模型服务商。
            </span>
          </div>

          {/* Live Test Result */}
          {testResult && (
            <div
              className={
                testResult.ok
                  ? 'flex items-start gap-2 rounded-control border border-sage/40 bg-sage/10 px-3.5 py-2.5 text-[12px] text-sage'
                  : 'flex items-start gap-2 rounded-control border border-terracotta/40 bg-terracotta/10 px-3.5 py-2.5 text-[12px] text-terracotta'
              }
            >
              {testResult.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                {testResult.ok ? (
                  <>
                    <strong>连接成功</strong>（耗时 {testResult.latencyMs} ms · 模型 {testResult.model}）
                    {testResult.reply && <div className="mt-0.5 opacity-90">回复：{testResult.reply}</div>}
                  </>
                ) : (
                  <span>{testResult.error}</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline px-5 py-3.5">
          <button
            type="button"
            disabled={testing}
            onClick={() => void handleTest()}
            className="inline-flex items-center gap-1.5 rounded-control border border-hairlineStrong bg-parchment dark:bg-parchment px-3.5 py-1.5 text-[12.5px] font-medium text-ink dark:text-ink hover:border-academy disabled:opacity-50"
          >
            {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <PlugZap className="h-3.5 w-3.5 text-academy" />}
            <span>{testing ? '测试中...' : '测试连接'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-control border border-hairline bg-parchment px-3.5 py-1.5 text-[12.5px] text-softInk hover:text-ink"
            >
              取消
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="rounded-control bg-academy px-4 py-1.5 text-[12.5px] font-medium text-onAcademy hover:opacity-90 disabled:opacity-50"
            >
              {saving ? '保存中...' : '保存并启用'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ApiConfigModal;
