import { useCallback, useEffect, useState } from 'react';
import type { LlmPublicConfig } from '../types/atlas';

export interface LlmConfigPatch {
  readonly provider?: string;
  readonly baseUrl?: string;
  readonly model?: string;
  readonly apiKey?: string;
  readonly clearKey?: boolean;
  readonly useProxy?: boolean;
  readonly proxyUrl?: string;
  readonly temperature?: number;
}

export interface LlmTestResult {
  readonly ok: boolean;
  readonly latencyMs?: number;
  readonly model?: string;
  readonly reply?: string;
  readonly error?: string;
}

export interface LlmConfigState {
  readonly config: LlmPublicConfig;
  readonly loading: boolean;
  readonly saving: boolean;
  readonly reload: () => Promise<void>;
  readonly saveConfig: (patch: LlmConfigPatch) => Promise<boolean>;
  readonly testConnection: (patch: LlmConfigPatch) => Promise<LlmTestResult>;
}

const DEFAULT_PUBLIC_CONFIG: LlmPublicConfig = {
  provider: 'deepseek',
  baseUrl: 'https://api.deepseek.com/v1',
  model: 'deepseek-chat',
  hasKey: false,
  apiKeyMasked: '',
  ready: false,
  useProxy: false,
  proxyUrl: 'http://127.0.0.1:10081',
  temperature: 0.7,
  presets: [],
};

export function useLlmConfig(onToast?: (msg: string) => void): LlmConfigState {
  const [config, setConfig] = useState<LlmPublicConfig>(DEFAULT_PUBLIC_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/llm/config', { cache: 'no-store' });
      if (!res.ok) return;
      const data: LlmPublicConfig = await res.json();
      setConfig(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const saveConfig = useCallback(
    async (patch: LlmConfigPatch): Promise<boolean> => {
      try {
        setSaving(true);
        const res = await fetch('/api/llm/config', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        });
        const data = await res.json();
        if (data.ok && data.config) {
          setConfig(data.config);
          onToast?.('API 配置已加密隔离保存至本地');
          return true;
        }
        onToast?.(`保存失败：${data.error ?? '未知错误'}`);
        return false;
      } catch (e) {
        onToast?.(`保存失败：${e instanceof Error ? e.message : String(e)}`);
        return false;
      } finally {
        setSaving(false);
      }
    },
    [onToast],
  );

  const testConnection = useCallback(async (patch: LlmConfigPatch): Promise<LlmTestResult> => {
    try {
      const res = await fetch('/api/llm/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      return (await res.json()) as LlmTestResult;
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : '测试请求失败' };
    }
  }, []);

  return { config, loading, saving, reload, saveConfig, testConnection };
}
