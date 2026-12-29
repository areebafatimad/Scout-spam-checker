import { useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Loader2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Info,
  Trash2,
} from 'lucide-react';
import {
  parseScoutReply,
  sendToScout,
  type ParsedScoutReply,
} from '../lib/scoutApi';

const MAX_LENGTH = 1000;

interface ExampleMessage {
  id: string;
  label: string;
  text: string;
}

const EXAMPLE_MESSAGES: ExampleMessage[] = [
  {
    id: 'prize',
    label: 'Prize scam',
    text: 'CONGRATS! You have won a $1,000 gift card in our monthly draw. Claim your prize within 24 hours before it expires: http://claim-gift-now.example/win',
  },
  {
    id: 'otp',
    label: 'OTP scam',
    text: 'Alert: A login attempt was detected on your bank account. To stop it, reply immediately with the 6-digit verification code we just sent to your phone.',
  },
  {
    id: 'normal',
    label: 'Normal message',
    text: 'Hey Sam, just checking if we are still meeting for coffee at 3 PM near Central Station. Let me know if you are running late!',
  },
];

interface SpamCheckerProps {
  sessionId: string;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
}

export function SpamChecker({ sessionId, textareaRef }: SpamCheckerProps) {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [lastAttemptText, setLastAttemptText] = useState<string | null>(null);
  const [parsedReply, setParsedReply] = useState<ParsedScoutReply | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const charCount = message.length;
  const isNearLimit = charCount >= 900;

  const runCheck = async (rawInput: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      setValidationError('Paste or type a text message before checking.');
      textareaRef.current?.focus();
      return;
    }

    setValidationError(null);
    setRequestError(null);
    setParsedReply(null);
    setIsLoading(true);
    setLastAttemptText(trimmed);

    try {
      const reply = await sendToScout(`Check this message: ${trimmed}`, sessionId);
      setParsedReply(parseScoutReply(reply));
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    } catch (error) {
      const friendlyMessage =
        error instanceof Error
          ? error.message
          : 'Something went wrong while checking that message. Please try again.';
      setRequestError(friendlyMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isLoading) return;
    void runCheck(message);
  };

  const handleClear = () => {
    setMessage('');
    setValidationError(null);
    setRequestError(null);
    setParsedReply(null);
    setLastAttemptText(null);
    textareaRef.current?.focus();
  };

  const handleExampleClick = (exampleText: string) => {
    if (isLoading) return;
    setMessage(exampleText.slice(0, MAX_LENGTH));
    setValidationError(null);
    setRequestError(null);
    setParsedReply(null);
    textareaRef.current?.focus();
  };

  const handleRetry = () => {
    if (isLoading) return;
    void runCheck(lastAttemptText ?? message);
  };

  return (
    <section id="checker" className="py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-3xl">
            Spam checker
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-[#CBD5E1]">
            Paste an SMS message below and Scout will tell you whether it looks risky or normal.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-400/15 bg-[#0D1829] p-5 sm:p-8">
          <form onSubmit={handleSubmit} noValidate>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="sms-input"
                className="text-sm font-medium text-[#E2E8F0]"
              >
                Text message to check
              </label>
              <span
                className={`font-mono text-xs tabular-nums ${
                  charCount >= MAX_LENGTH
                    ? 'text-[#FCA5A5]'
                    : isNearLimit
                      ? 'text-[#FCD34D]'
                      : 'text-[#94A3B8]'
                }`}
                aria-live="polite"
              >
                {charCount.toLocaleString()} / {MAX_LENGTH.toLocaleString()}
              </span>
            </div>

            <textarea
              ref={textareaRef}
              id="sms-input"
              rows={5}
              maxLength={MAX_LENGTH}
              value={message}
              disabled={isLoading}
              onChange={(event) => {
                setMessage(event.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="Paste the SMS text you received here..."
              aria-invalid={Boolean(validationError)}
              aria-describedby={validationError ? 'sms-error' : 'sms-hint'}
              className="mt-2.5 w-full resize-y rounded-xl border border-slate-400/20 bg-[#08111F] px-4 py-3.5 text-base leading-relaxed text-[#F1F5F9] placeholder-[#64748B] transition-colors duration-150 focus:border-[#2DD4BF] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />

            {validationError ? (
              <p
                id="sms-error"
                role="alert"
                className="mt-2 flex items-center gap-2 text-sm text-[#FCA5A5]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {validationError}
              </p>
            ) : (
              <p id="sms-hint" className="mt-2 text-xs text-[#94A3B8]">
                Avoid pasting real passwords, PINs, or active one-time codes.
              </p>
            )}

            {/* Example messages */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-medium text-[#94A3B8]">
                Try an example:
              </span>
              {EXAMPLE_MESSAGES.map((example) => (
                <button
                  key={example.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleExampleClick(example.text)}
                  className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-400/20 bg-[#112036] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors duration-150 hover:border-[#2DD4BF]/50 hover:text-[#5EEAD4] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {example.label}
                </button>
              ))}
            </div>

            {/* Primary & secondary actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-400/12 pt-5">
              <button
                type="submit"
                disabled={isLoading || message.trim().length === 0}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#14B8A6] px-6 py-2.5 text-sm font-semibold text-[#042F2E] transition-colors duration-150 hover:bg-[#2DD4BF] disabled:cursor-not-allowed disabled:bg-[#14B8A6]/40 disabled:text-[#042F2E]/70 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Checking...
                  </>
                ) : (
                  'Check message'
                )}
              </button>

              <button
                type="button"
                onClick={handleClear}
                disabled={isLoading}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-400/20 bg-transparent px-4 py-2.5 text-sm font-medium text-[#CBD5E1] transition-colors duration-150 hover:border-slate-300/35 hover:text-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Clear
              </button>
            </div>
          </form>

          {/* Loading state */}
          {isLoading && (
            <div
              role="status"
              aria-live="polite"
              className="mt-6 rounded-xl border border-[#2DD4BF]/25 bg-[#112036] p-5 animate-scout-fade-up"
            >
              <div className="flex items-center gap-3 text-sm text-[#CBD5E1]">
                <Loader2
                  className="h-5 w-5 animate-spin text-[#2DD4BF] shrink-0"
                  aria-hidden="true"
                />
                <span>Scout is reviewing your message. This may take a few seconds.</span>
              </div>
            </div>
          )}

          {/* Error state with Retry */}
          {requestError && !isLoading && (
            <div
              ref={resultRef}
              role="alert"
              className="mt-6 rounded-xl border border-amber-400/30 bg-amber-950/30 p-5 animate-scout-fade-up"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <AlertCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-amber-300"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-display text-base font-semibold text-amber-100">
                      Could not complete check
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-amber-200/90 whitespace-pre-wrap">
                      {requestError}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-amber-300/40 bg-amber-400/10 px-4 py-2 text-sm font-medium text-amber-100 transition-colors hover:bg-amber-400/20 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Retry
                </button>
              </div>
            </div>
          )}

          {/* Result Card */}
          {parsedReply && !isLoading && (
            <div ref={resultRef} className="mt-6 animate-scout-fade-up">
              <ResultCard parsed={parsedReply} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ResultCard({ parsed }: { parsed: ParsedScoutReply }) {
  const toneStyles = {
    spam: {
      container: 'border-red-400/35 bg-red-950/30',
      icon: ShieldAlert,
      iconColor: 'text-red-300',
      headingColor: 'text-red-100',
      labelColor: 'text-red-300',
      bodyColor: 'text-red-50/95',
      divider: 'border-red-400/20',
      headingText: 'Spam warning',
    },
    normal: {
      container: 'border-emerald-400/35 bg-emerald-950/30',
      icon: ShieldCheck,
      iconColor: 'text-emerald-300',
      headingColor: 'text-emerald-100',
      labelColor: 'text-emerald-300',
      bodyColor: 'text-emerald-50/95',
      divider: 'border-emerald-400/20',
      headingText: 'Looks normal',
    },
    neutral: {
      container: 'border-slate-400/25 bg-[#112036]',
      icon: Info,
      iconColor: 'text-[#5EEAD4]',
      headingColor: 'text-[#F8FAFC]',
      labelColor: 'text-[#5EEAD4]',
      bodyColor: 'text-[#E2E8F0]',
      divider: 'border-slate-400/15',
      headingText: 'Scout reply',
    },
  } as const;

  const style = toneStyles[parsed.tone];
  const Icon = style.icon;

  if (!parsed.structured) {
    return (
      <div
        role="region"
        aria-label="Spam check result"
        className={`rounded-xl border p-5 sm:p-6 ${style.container}`}
      >
        <div className="flex items-center gap-2.5">
          <Icon className={`h-5 w-5 shrink-0 ${style.iconColor}`} aria-hidden="true" />
          <h3 className={`font-display text-lg font-semibold ${style.headingColor}`}>
            {style.headingText}
          </h3>
        </div>
        <p className={`mt-3 text-sm leading-relaxed whitespace-pre-wrap sm:text-base ${style.bodyColor}`}>
          {parsed.raw}
        </p>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Spam check result"
      className={`rounded-xl border p-5 sm:p-6 ${style.container}`}
    >
      <div className="flex items-start gap-3">
        <Icon className={`mt-0.5 h-6 w-6 shrink-0 ${style.iconColor}`} aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className={`text-xs font-semibold ${style.labelColor}`}>
            Result
          </p>
          <h3 className={`mt-0.5 font-display text-xl font-bold leading-snug whitespace-pre-wrap ${style.headingColor}`}>
            {parsed.result}
          </h3>
        </div>
      </div>

      {(parsed.why || parsed.whatToDo) && (
        <div className={`mt-5 grid grid-cols-1 gap-5 border-t pt-5 sm:grid-cols-2 ${style.divider}`}>
          {parsed.why && (
            <div>
              <h4 className={`text-xs font-semibold ${style.labelColor}`}>
                Why
              </h4>
              <p className={`mt-1.5 text-sm leading-relaxed whitespace-pre-wrap ${style.bodyColor}`}>
                {parsed.why}
              </p>
            </div>
          )}

          {parsed.whatToDo && (
            <div>
              <h4 className={`text-xs font-semibold ${style.labelColor}`}>
                What to do
              </h4>
              <p className={`mt-1.5 text-sm leading-relaxed whitespace-pre-wrap ${style.bodyColor}`}>
                {parsed.whatToDo}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
