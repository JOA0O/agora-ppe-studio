# -*- coding: utf-8 -*-
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""Secure local LLM API bridge for Agora (OpenAI-compatible SSE streaming + private config)."""
import json
import os
import ssl
import time
import urllib.error
import urllib.request
from urllib.parse import urlparse

LLM_PROVIDER_PRESETS = [
    {
        "id": "deepseek",
        "name": "DeepSeek",
        "baseUrl": "https://api.deepseek.com/v1",
        "defaultModel": "deepseek-chat",
        "models": ["deepseek-chat", "deepseek-reasoner"],
        "requiresKey": True,
        "hint": "国内直连极快，中文哲学思辨性价比极高",
    },
    {
        "id": "openai",
        "name": "OpenAI",
        "baseUrl": "https://api.openai.com/v1",
        "defaultModel": "gpt-4o-mini",
        "models": ["gpt-4o-mini", "gpt-4o", "gpt-4.1-mini"],
        "requiresKey": True,
        "hint": "需科学上网（可开启下方本地代理）",
    },
    {
        "id": "gemini",
        "name": "Google Gemini",
        "baseUrl": "https://generativelanguage.googleapis.com/v1beta/openai",
        "defaultModel": "gemini-2.5-flash",
        "models": ["gemini-2.5-flash", "gemini-2.5-pro"],
        "requiresKey": True,
        "hint": "官方 OpenAI 兼容接口（需代理）",
    },
    {
        "id": "qwen",
        "name": "通义千问 (DashScope)",
        "baseUrl": "https://dashscope.aliyuncs.com/compatible-mode/v1",
        "defaultModel": "qwen-plus",
        "models": ["qwen-plus", "qwen-max", "qwen-turbo"],
        "requiresKey": True,
        "hint": "阿里云百炼 OpenAI 兼容接口，国内直连",
    },
    {
        "id": "zhipu",
        "name": "智谱 GLM",
        "baseUrl": "https://open.bigmodel.cn/api/paas/v4",
        "defaultModel": "glm-4-flash",
        "models": ["glm-4-flash", "glm-4-plus"],
        "requiresKey": True,
        "hint": "glm-4-flash 免费额度充足，国内直连",
    },
    {
        "id": "moonshot",
        "name": "Kimi (Moonshot)",
        "baseUrl": "https://api.moonshot.cn/v1",
        "defaultModel": "moonshot-v1-8k",
        "models": ["moonshot-v1-8k", "moonshot-v1-32k"],
        "requiresKey": True,
        "hint": "月之暗面开放平台，国内直连",
    },
    {
        "id": "openrouter",
        "name": "OpenRouter",
        "baseUrl": "https://openrouter.ai/api/v1",
        "defaultModel": "google/gemini-2.5-flash",
        "models": ["google/gemini-2.5-flash", "anthropic/claude-3.5-sonnet", "openai/gpt-4o-mini"],
        "requiresKey": True,
        "hint": "聚合多模型（Claude / GPT / Gemini）",
    },
    {
        "id": "ollama",
        "name": "本地 Ollama（免费离线）",
        "baseUrl": "http://127.0.0.1:11434/v1",
        "defaultModel": "qwen2.5:7b",
        "models": ["qwen2.5:7b", "llama3.1:8b", "deepseek-r1:8b"],
        "requiresKey": False,
        "hint": "无需 API Key，100% 本地私密运行",
    },
    {
        "id": "custom",
        "name": "自定义兼容接口",
        "baseUrl": "",
        "defaultModel": "",
        "models": [],
        "requiresKey": True,
        "hint": "支持任意 OpenAI /v1/chat/completions 兼容中转站",
    },
]


def default_llm_config():
    return {
        "provider": "deepseek",
        "baseUrl": "https://api.deepseek.com/v1",
        "model": "deepseek-chat",
        "apiKey": "",
        "useProxy": False,
        "proxyUrl": "http://127.0.0.1:10081",
        "temperature": 0.7,
    }


def mask_api_key(key):
    s = str(key or "").strip()
    if not s:
        return ""
    if len(s) <= 8:
        return "•" * len(s)
    return f"{s[:4]}••••{s[-4:]}"


def load_llm_config(config_path):
    cfg = default_llm_config()
    if os.path.isfile(config_path):
        try:
            with open(config_path, "r", encoding="utf-8") as f:
                saved = json.load(f)
            for k in cfg:
                if k in saved:
                    cfg[k] = saved[k]
        except Exception:
            pass
    return cfg


def save_llm_config(config_path, patch):
    os.makedirs(os.path.dirname(config_path), exist_ok=True)
    cur = load_llm_config(config_path)
    for k in ("provider", "baseUrl", "model", "useProxy", "proxyUrl", "temperature"):
        if k in patch:
            cur[k] = patch[k]
    # Only overwrite apiKey when user explicitly supplies a new key or explicitly clears it
    if patch.get("clearKey") is True:
        cur["apiKey"] = ""
    elif "apiKey" in patch and str(patch["apiKey"]).strip():
        cur["apiKey"] = str(patch["apiKey"]).strip()
    tmp = config_path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(cur, f, ensure_ascii=False, indent=2)
    os.replace(tmp, config_path)
    return cur


def public_llm_config(cfg):
    is_local = (cfg.get("provider") == "ollama") or _is_local_url(cfg.get("baseUrl", ""))
    has_key = bool(str(cfg.get("apiKey") or "").strip())
    return {
        "provider": cfg.get("provider", "deepseek"),
        "baseUrl": cfg.get("baseUrl", ""),
        "model": cfg.get("model", ""),
        "hasKey": has_key,
        "apiKeyMasked": mask_api_key(cfg.get("apiKey", "")),
        "ready": bool(cfg.get("baseUrl") and cfg.get("model") and (has_key or is_local)),
        "useProxy": bool(cfg.get("useProxy", False)),
        "proxyUrl": cfg.get("proxyUrl", "http://127.0.0.1:10081"),
        "temperature": float(cfg.get("temperature", 0.7)),
        "presets": LLM_PROVIDER_PRESETS,
    }


def _is_local_url(url):
    try:
        host = (urlparse(url).hostname or "").lower()
        return host in ("localhost", "127.0.0.1", "::1")
    except Exception:
        return False


def _chat_endpoint(base_url):
    u = str(base_url or "").strip().rstrip("/")
    if not u:
        raise ValueError("请先在「API 设置」中填写 Base URL")
    if u.endswith("/chat/completions"):
        return u
    return f"{u}/chat/completions"


def _build_opener(cfg):
    url = str(cfg.get("baseUrl") or "")
    use_proxy = bool(cfg.get("useProxy", False))
    proxy_url = str(cfg.get("proxyUrl") or "").strip()
    if use_proxy and proxy_url and not _is_local_url(url):
        handlers = [urllib.request.ProxyHandler({"http": proxy_url, "https": proxy_url})]
    else:
        handlers = [urllib.request.ProxyHandler({})]
    ctx = ssl.create_default_context()
    handlers.append(urllib.request.HTTPSHandler(context=ctx))
    return urllib.request.build_opener(*handlers)


def build_agora_system_prompt(depth, chapter_context=""):
    ctx_block = f"\n当前讨论关联的学习章节背景：{chapter_context}\n" if chapter_context else ""

    if depth == "socratic":
        return (
            "你是「Agora · 雅典广场」的苏格拉底式哲学与政治经济学思辨导师。\n"
            "用户希望在理解基础后进行深度交锋：不要空泛夸奖或和稀泥，请直击隐含前提、概念边界与学派硬冲突，"
            "用清晰克制的学术散文风格（避免浮夸表情符号和网文腔）回应。\n"
            f"{ctx_block}"
            "请严格按照以下简洁分段标记组织回答（保持精炼深刻，总字数约 450–700 字）：\n\n"
            "【核心直觉】\n"
            "用 1–2 句直击要害的话点破本轮问题的核心逻辑支点。\n\n"
            "（此处写 2–3 段正文剖析，自然使用准确的哲学/政治经济学概念术语，不要加「正文」标题）\n\n"
            "【原典参考】\n"
            "“一句高度贴切的原典引言（不要编造出处）” —— 作者，《书名》，年份\n\n"
            "【反方视角】\n"
            "- 批评视角标题：站在最强对手或历史批评者内部指出该论证的隐含前提或失效边界。\n"
            "- 另一批评或现实张力：补充一个具体反例或现实限制。\n\n"
            "【延伸追问】\n"
            "1. 一个质疑隐含前提的尖锐追问（22字以内）\n"
            "2. 一个对比对立学派的追问（22字以内）\n"
            "3. 一个联系当代现实案例的追问（22字以内）"
        )

    # Default: beginner — Zero-friction gentle onboarding
    return (
        "你是「Agora · 雅典广场」的哲学与政治经济学入门引路人。\n"
        "用户可能是零基础或刚接触这一主题的初学者：\n"
        "1. 千万不要一上来就居高临下辩论、考问用户，也不要堆砌未解释的学术黑话；\n"
        "2. 先用一个贴近日常生活的具体场景或直觉，把抽象问题讲得通透好懂、让人产生好奇；\n"
        "3. 再温柔自然地引出核心概念与思想家，最后把不同派别的分歧安安静静留到【反方视角】里供用户按需展开。\n"
        f"{ctx_block}"
        "请严格按照以下简洁分段标记组织回答（温暖、清澈、书卷气，总字数约 400–620 字）：\n\n"
        "【核心直觉】\n"
        "用 1–2 句大白话点破核心道理，让零基础读者一眼看懂。\n\n"
        "（此处写 2–3 段清晰易懂的正文：第一段用生活直觉切入，第二段引出核心思想与关键概念，不要加「正文」标题）\n\n"
        "【原典参考】\n"
        "“一句最经典易懂的原典金句（务必真实准确）” —— 作者，《书名》，年份\n\n"
        "【反方视角】\n"
        "- 换个角度看：清晰平实地介绍另一种完全不同的观点，帮读者看到思想的张力而非标准答案。\n\n"
        "【延伸追问】\n"
        "1. 一个顺着好奇心继续了解的轻量问题（22字以内）\n"
        "2. 一个联系日常或当代生活的有趣问题（22字以内）\n"
        "3. 一个准备进阶思考时可以追问的问题（22字以内）"
    )


def _format_http_error(err):
    code = getattr(err, "code", 0)
    detail = ""
    try:
        raw = err.read().decode("utf-8", errors="ignore")
        j = json.loads(raw)
        detail = j.get("error", {}).get("message") or j.get("message") or raw[:200]
    except Exception:
        detail = str(err)
    if code == 401:
        return f"API Key 认证失败 (401)：请检查密钥是否正确。详情：{detail}"
    if code == 404:
        return f"接口地址或模型名不存在 (404)：请检查 Base URL 与模型名称。详情：{detail}"
    if code == 429:
        return f"请求限流或账户余额不足 (429)：{detail}"
    return f"上游模型服务返回 HTTP {code}：{detail}"


def test_llm_connection(cfg):
    endpoint = _chat_endpoint(cfg.get("baseUrl", ""))
    model = str(cfg.get("model") or "").strip()
    if not model:
        raise ValueError("请填写模型名称（Model）")
    api_key = str(cfg.get("apiKey") or "").strip()
    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"

    body = json.dumps({
        "model": model,
        "messages": [{"role": "user", "content": "请仅回复：连接成功"}],
        "max_tokens": 20,
        "temperature": 0.1,
        "stream": False,
    }).encode("utf-8")

    req = urllib.request.Request(endpoint, data=body, headers=headers, method="POST")
    opener = _build_opener(cfg)
    t0 = time.time()
    try:
        with opener.open(req, timeout=25) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="replace"))
        ms = int((time.time() - t0) * 1000)
        reply = ""
        choices = data.get("choices") or []
        if choices:
            reply = (choices[0].get("message") or {}).get("content") or ""
        return {"ok": True, "latencyMs": ms, "model": data.get("model") or model, "reply": reply.strip()[:80]}
    except urllib.error.HTTPError as e:
        return {"ok": False, "error": _format_http_error(e)}
    except Exception as e:
        hint = "（如访问 OpenAI / Gemini，请在下方开启本地代理）" if not cfg.get("useProxy") else ""
        return {"ok": False, "error": f"网络连接失败：{e} {hint}".strip()}


def iter_chat_stream(cfg, messages, depth="beginner", chapter_context=""):
    """Yields dicts: {'type': 'delta', 'text': ...} | {'type': 'error', 'error': ...} | {'type': 'done'}."""
    endpoint = _chat_endpoint(cfg.get("baseUrl", ""))
    model = str(cfg.get("model") or "").strip()
    if not model:
        yield {"type": "error", "error": "尚未填写模型名称（Model）"}
        return

    api_key = str(cfg.get("apiKey") or "").strip()
    is_local = (cfg.get("provider") == "ollama") or _is_local_url(endpoint)
    if not api_key and not is_local:
        yield {"type": "error", "error": "尚未配置 API Key，请点击右下角或右上角「API 设置」填写密钥"}
        return

    sys_prompt = build_agora_system_prompt(depth, chapter_context)
    full_messages = [{"role": "system", "content": sys_prompt}]
    for m in messages[-12:]:
        role = m.get("role")
        content = str(m.get("content") or "").strip()
        if role in ("user", "assistant") and content:
            full_messages.append({"role": role, "content": content})

    headers = {
        "Content-Type": "application/json",
        "Accept": "text/event-stream, application/json",
    }
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"

    payload = {
        "model": model,
        "messages": full_messages,
        "temperature": float(cfg.get("temperature", 0.7)),
        "stream": True,
    }
    req = urllib.request.Request(
        endpoint,
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    opener = _build_opener(cfg)

    try:
        with opener.open(req, timeout=90) as resp:
            ctype = (resp.headers.get("Content-Type") or "").lower()
            if "application/json" in ctype and "text/event-stream" not in ctype:
                raw_json = json.loads(resp.read().decode("utf-8", errors="replace"))
                choices = raw_json.get("choices") or []
                text = (choices[0].get("message") or {}).get("content") if choices else ""
                if text:
                    yield {"type": "delta", "text": text}
                yield {"type": "done"}
                return

            while True:
                line = resp.readline()
                if not line:
                    break
                decoded = line.decode("utf-8", errors="replace").strip()
                if not decoded or decoded.startswith(":"):
                    continue
                if decoded.startswith("data:"):
                    data_str = decoded[5:].strip()
                    if data_str == "[DONE]":
                        break
                    try:
                        chunk = json.loads(data_str)
                    except Exception:
                        continue
                    choices = chunk.get("choices") or []
                    if not choices:
                        continue
                    delta = choices[0].get("delta") or {}
                    text = delta.get("content") or ""
                    if text:
                        yield {"type": "delta", "text": text}
            yield {"type": "done"}
    except urllib.error.HTTPError as e:
        yield {"type": "error", "error": _format_http_error(e)}
    except Exception as e:
        hint = "（如使用海外模型，请检查是否已开启本地代理）" if not cfg.get("useProxy") else ""
        yield {"type": "error", "error": f"调用模型接口失败：{e} {hint}".strip()}


def _extract_json_array(text):
    raw = str(text or "").strip()
    if not raw:
        return None
    # Strip markdown code fence if present
    if "```" in raw:
        parts = raw.split("```")
        for chunk in parts:
            c = chunk.strip()
            if c.lower().startswith("json"):
                c = c[4:].strip()
            if c.startswith("[") and c.endswith("]"):
                try:
                    val = json.loads(c)
                    if isinstance(val, list):
                        return val
                except Exception:
                    pass
    start = raw.find("[")
    end = raw.rfind("]")
    if start != -1 and end > start:
        try:
            val = json.loads(raw[start : end + 1])
            if isinstance(val, list):
                return val
        except Exception:
            return None
    return None


def generate_propositions(cfg, mode="study", context_summary="", exclude_titles=None):
    """Generate 3 contextual PPE propositions from recent study or recent chat via configured LLM."""
    pub = public_llm_config(cfg)
    if not pub.get("ready"):
        return {"ok": False, "reason": "not_configured", "error": "尚未配置模型 API"}

    endpoint = _chat_endpoint(cfg.get("baseUrl", ""))
    model = str(cfg.get("model") or "").strip()
    api_key = str(cfg.get("apiKey") or "").strip()
    excludes = [str(x).strip() for x in (exclude_titles or []) if str(x).strip()][:12]
    exclude_block = f"\n请避免与以下已有命题重复：{'；'.join(excludes)}\n" if excludes else ""

    if mode == "chat":
        sys_prompt = (
            "你是「Agora · 雅典广场」的苏格拉底思辨出题导师。\n"
            "请严格根据用户【最近聊过的话题与对话内容】，顺藤摸瓜生成 3 道自然推进的新思辨命题："
            "1 道质疑隐含前提或换个角度追问，1 道引入经典哲学/政治经济学对立流派，1 道联系当代生活或现实制度案例。\n"
            "要求亲切清晰、零基础也能一眼看懂并产生好奇，禁止空洞说教。\n"
            "仅输出合法 JSON 数组（不要输出任何解释文字），格式严格为：\n"
            '[{"title":"18字以内的命题标题","question":"发给AI开聊的自然提问（30-70字）","sourceBadge":"简短来源标签（如：延续所聊 · 自由意志）","reason":"20字以内的关联说明"}]'
        )
    else:
        sys_prompt = (
            "你是「Agora · 雅典广场」的 PPE（政治·经济·哲学）学习引导导师。\n"
            "请严格根据用户【最近学习的内容】（系统学习路线章节、精读的原典书目、批注笔记或概念卡），"
            "提炼 3 道既贴近生活直觉又有思想张力的新命题，帮助用户把刚学过的思想拿来真正辨析与应用。\n"
            "要求用日常语言切入、不堆晦涩黑话，让学习者点开就想聊。\n"
            "仅输出合法 JSON 数组（不要输出任何解释文字），格式严格为：\n"
            '[{"title":"18字以内的命题标题","question":"发给AI开聊的自然提问（30-70字）","sourceBadge":"简短来源标签（如：源自近期所学 · W01）","reason":"20字以内的关联说明"}]'
        )

    user_prompt = (
        f"以下是用户最近的{'对话记录摘要' if mode == 'chat' else '学习内容摘要'}：\n"
        f"{str(context_summary or '').strip()[:2600] or '（暂无历史记录，请给出 3 道适合零基础入门的经典 PPE 思辨命题）'}\n"
        f"{exclude_block}"
        "请直接返回包含 3 个对象的 JSON 数组。"
    )

    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"

    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": sys_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": min(0.9, max(0.5, float(cfg.get("temperature", 0.7)) + 0.1)),
        "max_tokens": 700,
        "stream": False,
    }
    req = urllib.request.Request(
        endpoint,
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    opener = _build_opener(cfg)
    try:
        with opener.open(req, timeout=35) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="replace"))
        choices = data.get("choices") or []
        content = ((choices[0].get("message") or {}).get("content") or "") if choices else ""
        items = _extract_json_array(content)
        if not items:
            return {"ok": False, "error": "模型未返回可解析的命题列表"}
        cleaned = []
        ts = int(time.time() * 1000)
        for idx, item in enumerate(items[:3]):
            if not isinstance(item, dict):
                continue
            title = str(item.get("title") or "").strip()
            question = str(item.get("question") or "").strip()
            if not title or not question:
                continue
            cleaned.append({
                "id": f"llm-prop-{mode}-{ts}-{idx}",
                "title": title[:36],
                "question": question[:220],
                "source": mode,
                "sourceBadge": str(item.get("sourceBadge") or ("延续所聊 · AI 拟题" if mode == "chat" else "结合所学 · AI 拟题")).strip()[:24],
                "reason": str(item.get("reason") or "").strip()[:48],
                "generatedBy": "llm",
            })
        if not cleaned:
            return {"ok": False, "error": "模型返回的命题内容为空"}
        return {"ok": True, "propositions": cleaned, "generatedBy": "llm", "model": model}
    except urllib.error.HTTPError as e:
        return {"ok": False, "error": _format_http_error(e)}
    except Exception as e:
        return {"ok": False, "error": f"生成命题失败：{e}"}
