import type { SocraticCounterItem } from '../types/atlas';

export interface ParsedSocraticOutput {
  readonly coreIntuition: string;
  readonly paragraphs: readonly string[];
  readonly quote?: { readonly text: string; readonly source: string };
  readonly counterPerspectives: readonly SocraticCounterItem[];
  readonly followUps: readonly string[];
}

/**
 * Incrementally parses streaming or completed LLM responses into Agora's structured
 * editorial card blocks (Core Intuition, Serif Prose, Primary Quote, Counter-Perspective, Follow-ups).
 * Gracefully degrades to clean serif paragraphs if a model ignores custom markers.
 */
export function parseSocraticStream(rawText: string): ParsedSocraticOutput {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return {
      coreIntuition: '',
      paragraphs: [],
      counterPerspectives: [],
      followUps: [],
    };
  }

  type SectionKey = 'prose' | 'intuition' | 'quote' | 'counter' | 'followup';
  let current: SectionKey = 'prose';

  const buckets: Record<SectionKey, string[]> = {
    intuition: [],
    prose: [],
    quote: [],
    counter: [],
    followup: [],
  };

  const lines = normalized.split('\n');
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    const mIntuition = trimmed.match(/^(?:#{1,3}\s*)?(?:\*\*)?【核心直觉】(?:\*\*)?[:：]?\s*(.*)$/);
    if (mIntuition) {
      current = 'intuition';
      if (mIntuition[1].trim()) buckets.intuition.push(mIntuition[1].trim());
      continue;
    }

    const mQuote = trimmed.match(/^(?:#{1,3}\s*)?(?:\*\*)?【原典参考】(?:\*\*)?[:：]?\s*(.*)$/);
    if (mQuote) {
      current = 'quote';
      if (mQuote[1].trim()) buckets.quote.push(mQuote[1].trim());
      continue;
    }

    const mCounter = trimmed.match(/^(?:#{1,3}\s*)?(?:\*\*)?【(?:反方视角|换个角度看|历史批评)】(?:\*\*)?[:：]?\s*(.*)$/);
    if (mCounter) {
      current = 'counter';
      if (mCounter[1].trim()) buckets.counter.push(mCounter[1].trim());
      continue;
    }

    const mFollow = trimmed.match(/^(?:#{1,3}\s*)?(?:\*\*)?【(?:延伸追问|推荐追问|进一步思考)】(?:\*\*)?[:：]?\s*(.*)$/);
    if (mFollow) {
      current = 'followup';
      if (mFollow[1].trim()) buckets.followup.push(mFollow[1].trim());
      continue;
    }

    // Once intuition paragraph ends at a blank line, subsequent paragraphs belong to main serif prose
    if (current === 'intuition' && trimmed === '' && buckets.intuition.length > 0) {
      current = 'prose';
      continue;
    }

    buckets[current].push(rawLine);
  }

  const coreIntuition = buckets.intuition.join(' ').replace(/\s+/g, ' ').trim();

  const paragraphs = buckets.prose
    .join('\n')
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n+/g, ' ').replace(/^\*\*|\*\*$/g, '').trim())
    .filter((p) => p.length > 0);

  // Parse citation quote ("..." —— Author, Book, Year)
  let quote: { readonly text: string; readonly source: string } | undefined;
  const quoteJoined = buckets.quote.join(' ').trim();
  if (quoteJoined) {
    const splitMatch = quoteJoined.match(/^([\s\S]+?)\s*(?:——|—|--)\s*(.+)$/);
    if (splitMatch) {
      const qText = splitMatch[1].trim().replace(/^[“"「『]+|[”"」』]+$/g, '');
      const qSrc = splitMatch[2].trim();
      if (qText) quote = { text: qText, source: qSrc };
    } else {
      const qText = quoteJoined.replace(/^[“"「『]+|[”"」』]+$/g, '');
      if (qText) quote = { text: qText, source: '原典摘录' };
    }
  }

  // Parse counter perspectives bullet lines
  const counterPerspectives: SocraticCounterItem[] = [];
  for (const line of buckets.counter) {
    const clean = line.trim().replace(/^[-*•\d.]+\s*/, '');
    if (!clean) continue;
    const colonIdx = clean.search(/[:：]/);
    if (colonIdx > 0 && colonIdx <= 22) {
      const title = clean.slice(0, colonIdx).replace(/\*\*/g, '').trim();
      const body = clean.slice(colonIdx + 1).replace(/\*\*/g, '').trim();
      if (body) {
        counterPerspectives.push({ title, body });
        continue;
      }
    }
    counterPerspectives.push({
      title: '换个角度看',
      body: clean.replace(/\*\*/g, ''),
    });
  }

  // Parse 1..3 follow-up questions
  const followUps: string[] = [];
  for (const line of buckets.followup) {
    const clean = line
      .trim()
      .replace(/^(?:\d+[.、)）]|[-*•])\s*/, '')
      .replace(/^[「"“]|[」"”]$/g, '')
      .trim();
    if (clean && clean.length >= 4 && followUps.length < 3) {
      followUps.push(clean);
    }
  }

  return {
    coreIntuition,
    paragraphs,
    quote,
    counterPerspectives,
    followUps,
  };
}
