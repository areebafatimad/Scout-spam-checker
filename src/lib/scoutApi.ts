export const SCOUT_WEBHOOK_URL = 'https://areebaddd.app.n8n.cloud/webhook/spam-chat';
export const SCOUT_TIMEOUT_MS = 60_000;

export type ScoutErrorKind = 'timeout' | 'empty' | 'network' | 'http' | 'invalid';

export class ScoutRequestError extends Error {
  readonly kind: ScoutErrorKind;

  constructor(kind: ScoutErrorKind, message: string) {
    super(message);
    this.name = 'ScoutRequestError';
    this.kind = kind;
  }
}

export function createSessionId(prefix: 'checker' | 'chat'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  const randomPart = Math.random().toString(36).slice(2, 12);
  const timePart = Date.now().toString(36);
  return `${prefix}-${timePart}-${randomPart}`;
}

export async function sendToScout(message: string, sessionId: string): Promise<string> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => {
    controller.abort();
  }, SCOUT_TIMEOUT_MS);

  try {
    const response = await fetch(SCOUT_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        sessionId,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new ScoutRequestError(
        'http',
        'Scout could not check that right now. Please try again in a moment.'
      );
    }

    let data: unknown;
    try {
      data = await response.json();
    } catch {
      throw new ScoutRequestError(
        'invalid',
        'Scout sent back an unexpected response. Please try again.'
      );
    }

    const reply =
      data && typeof data === 'object' && 'reply' in data && typeof data.reply === 'string'
        ? data.reply.trim()
        : '';

    if (!reply) {
      throw new ScoutRequestError(
        'empty',
        'Scout returned an empty reply. Please try again.'
      );
    }

    return reply;
  } catch (error) {
    if (error instanceof ScoutRequestError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ScoutRequestError(
        'timeout',
        'Scout took longer than 60 seconds to respond. Please try again.'
      );
    }
    throw new ScoutRequestError(
      'network',
      'We could not reach Scout. Check your connection and try again.'
    );
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export type VerdictTone = 'spam' | 'normal' | 'neutral';

export interface ParsedScoutReply {
  structured: boolean;
  tone: VerdictTone;
  result?: string;
  why?: string;
  whatToDo?: string;
  raw: string;
}

function classifyVerdict(resultText: string): VerdictTone {
  const normalized = resultText.toLowerCase().replace(/[*_`~]/g, '').trim();

  // Check explicit negative/unsafe phrases before positive keywords
  const explicitSpamPatterns = [
    /\bnot\s+(?:safe|normal|legitimate|real|genuine)\b/,
    /\bunsafe\b/,
    /\bspam\b/,
    /\bscam\b/,
    /\bphish(?:ing)?\b/,
    /\bsmish(?:ing)?\b/,
    /\bfraud(?:ulent)?\b/,
    /\bsuspicious\b/,
    /\bmalicious\b/,
    /\bhigh\s+risk\b/,
    /\bdanger(?:ous)?\b/,
  ];

  // Check "not spam" / "not a scam" before general spam patterns
  const safeNegations = [
    /\bnot\s+(?:a\s+)?(?:spam|scam|phishing|fraud)\b/,
    /\bno\s+signs?\s+of\s+(?:spam|scam|phishing)\b/,
    /\blooks?\s+normal\b/,
    /\bappears?\s+normal\b/,
    /\bseems?\s+normal\b/,
    /\blikely\s+normal\b/,
    /\bprobably\s+normal\b/,
  ];

  for (const pattern of safeNegations) {
    if (pattern.test(normalized)) {
      return 'normal';
    }
  }

  for (const pattern of explicitSpamPatterns) {
    if (pattern.test(normalized)) {
      return 'spam';
    }
  }

  const normalPatterns = [
    /\bnormal\b/,
    /\bsafe\b/,
    /\blegitimate\b/,
    /\bbenign\b/,
    /\blow\s+risk\b/,
    /\bclean\b/,
  ];

  for (const pattern of normalPatterns) {
    if (pattern.test(normalized)) {
      return 'normal';
    }
  }

  return 'neutral';
}

function stripOuterMarkdown(value: string): string {
  return value
    .replace(/^\s*[*_]{1,2}|[*_]{1,2}\s*$/g, '')
    .trim();
}

export function parseScoutReply(rawReply: string): ParsedScoutReply {
  const raw = rawReply.trim();
  const lines = raw.split(/\r?\n/);

  const sections: { result: string[]; why: string[]; whatToDo: string[] } = {
    result: [],
    why: [],
    whatToDo: [],
  };

  let currentKey: keyof typeof sections | null = null;
  let matchedHeadingCount = 0;

  const headingRegex = /^(?:#{1,6}\s*)?(?:[-*•]\s*)?(?:\*{1,2}|_{1,2})?(Result|Why|What\s+to\s+do)(?:\*{1,2}|_{1,2})?\s*[:\-—]\s*(.*)$/i;
  const standaloneHeadingRegex = /^(?:#{1,6}\s*)?(?:\*{1,2}|_{1,2})?(Result|Why|What\s+to\s+do)(?:\*{1,2}|_{1,2})?\s*$/i;

  for (const line of lines) {
    const inlineMatch = line.match(headingRegex);
    const standaloneMatch = !inlineMatch ? line.match(standaloneHeadingRegex) : null;
    const match = inlineMatch || standaloneMatch;

    if (match) {
      const label = match[1].toLowerCase().replace(/\s+/g, ' ');
      if (label === 'result') {
        currentKey = 'result';
      } else if (label === 'why') {
        currentKey = 'why';
      } else if (label === 'what to do') {
        currentKey = 'whatToDo';
      }
      matchedHeadingCount += 1;

      const trailing = inlineMatch && inlineMatch[2] ? inlineMatch[2].trim() : '';
      if (trailing && currentKey) {
        sections[currentKey].push(stripOuterMarkdown(trailing));
      }
      continue;
    }

    if (currentKey) {
      sections[currentKey].push(line);
    }
  }

  const result = sections.result.join('\n').trim();
  const why = sections.why.join('\n').trim();
  const whatToDo = sections.whatToDo.join('\n').trim();

  const isStructured = matchedHeadingCount >= 2 && Boolean(result) && (Boolean(why) || Boolean(whatToDo));

  if (!isStructured) {
    return {
      structured: false,
      tone: 'neutral',
      raw,
    };
  }

  return {
    structured: true,
    tone: classifyVerdict(result),
    result,
    why: why || undefined,
    whatToDo: whatToDo || undefined,
    raw,
  };
}
