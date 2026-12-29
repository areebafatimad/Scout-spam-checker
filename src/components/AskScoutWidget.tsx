import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  AlertCircle,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { sendToScout } from '../lib/scoutApi';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hi! I am Scout. Ask me anything about suspicious texts, phishing links, OTP scams, or how to stay safe online.',
};

const SUGGESTED_QUESTIONS = [
  'How can I spot a fake bank text?',
  'What should I do if I clicked a scam link?',
  'Why do scammers ask for my OTP code?',
] as const;

interface AskScoutWidgetProps {
  sessionId: string;
}

export function AskScoutWidget({ sessionId }: AskScoutWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorInfo, setErrorInfo] = useState<{ message: string; retryText: string } | null>(null);
  const [inputHint, setInputHint] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const msgCounterRef = useRef(0);

  const makeMessageId = () => {
    msgCounterRef.current += 1;
    return `msg-${msgCounterRef.current}`;
  };

  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading, errorInfo, isOpen]);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const sendMessage = async (rawText: string, options?: { skipAppendUser?: boolean }) => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      setInputHint('Type a question before sending.');
      inputRef.current?.focus();
      return;
    }

    if (isLoading) return;

    setInputHint(null);
    setErrorInfo(null);

    if (!options?.skipAppendUser) {
      setMessages((prev) => [
        ...prev,
        { id: makeMessageId(), role: 'user', text: trimmed },
      ]);
      setInput('');
    }

    setIsLoading(true);

    try {
      // Send the user's text as it is for the Ask Scout chatbot
      const reply = await sendToScout(trimmed, sessionId);
      setMessages((prev) => [
        ...prev,
        { id: makeMessageId(), role: 'assistant', text: reply },
      ]);
    } catch (error) {
      const friendlyMessage =
        error instanceof Error
          ? error.message
          : 'Scout could not answer right now. Please try again.';
      setErrorInfo({ message: friendlyMessage, retryText: trimmed });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!isLoading && input.trim().length > 0) {
        void sendMessage(input);
      } else if (input.trim().length === 0) {
        setInputHint('Type a question before sending.');
      }
    }
  };

  const handleRetry = () => {
    if (!errorInfo || isLoading) return;
    void sendMessage(errorInfo.retryText, { skipAppendUser: true });
  };

  const handleSuggestedClick = (question: string) => {
    if (isLoading) return;
    void sendMessage(question);
  };

  const showSuggestions = messages.length === 1 && !isLoading;

  return (
    <>
      {isOpen && (
        <div
          id="ask-scout-dialog"
          role="dialog"
          aria-modal="false"
          aria-labelledby="ask-scout-title"
          className="fixed bottom-20 right-4 z-50 flex h-[min(560px,calc(100dvh-6.5rem))] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-400/20 bg-[#0D1829] shadow-2xl shadow-black/50 sm:bottom-24 sm:right-6 animate-scout-panel-in"
        >
          {/* Chat header */}
          <div className="flex items-center justify-between gap-3 border-b border-slate-400/15 bg-[#0A1424] px-4 py-3.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#112036] text-[#2DD4BF]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="ask-scout-title"
                  className="font-display text-sm font-bold text-[#F8FAFC] truncate"
                >
                  Ask Scout
                </h2>
                <p className="text-xs text-[#94A3B8] truncate">
                  Questions about spam and scams
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label="Close Ask Scout chat"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#CBD5E1] transition-colors hover:bg-slate-400/10 hover:text-[#F8FAFC] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Messages area */}
          <div
            className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5"
            aria-live="polite"
            aria-relevant="additions"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                    msg.role === 'user'
                      ? 'bg-[#14B8A6] font-medium text-[#042F2E] rounded-br-md'
                      : 'border border-slate-400/15 bg-[#112036] text-[#F1F5F9] rounded-bl-md'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {showSuggestions && (
              <div className="pt-1 space-y-2">
                <p className="text-xs font-medium text-[#94A3B8]">
                  Suggested questions
                </p>
                <div className="flex flex-col gap-2">
                  {SUGGESTED_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => handleSuggestedClick(question)}
                      className="w-full rounded-xl border border-slate-400/20 bg-[#08111F] px-3.5 py-2.5 text-left text-xs leading-snug text-[#CBD5E1] transition-colors duration-150 hover:border-[#2DD4BF]/50 hover:text-[#5EEAD4] cursor-pointer"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Typing indicator */}
            {isLoading && (
              <div className="flex justify-start" role="status" aria-label="Scout is typing">
                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-slate-400/15 bg-[#112036] px-4 py-3">
                  <span className="typing-dot h-2 w-2 rounded-full bg-[#2DD4BF]" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-[#2DD4BF]" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-[#2DD4BF]" />
                </div>
              </div>
            )}

            {/* Error state with Retry */}
            {errorInfo && !isLoading && (
              <div
                role="alert"
                className="rounded-xl border border-amber-400/30 bg-amber-950/35 p-3.5"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs leading-relaxed text-amber-100 whitespace-pre-wrap">
                      {errorInfo.message}
                    </p>
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="mt-2.5 inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-amber-300/40 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-100 transition-colors hover:bg-amber-400/20 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Retry
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input composer */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-slate-400/15 bg-[#0A1424] p-3"
          >
            {inputHint && (
              <p className="mb-1.5 px-1 text-xs text-amber-300" role="alert">
                {inputHint}
              </p>
            )}
            <div className="flex items-end gap-2">
              <label htmlFor="ask-scout-input" className="sr-only">
                Ask Scout a question about spam or scams
              </label>
              <textarea
                ref={inputRef}
                id="ask-scout-input"
                rows={1}
                value={input}
                disabled={isLoading}
                onChange={(event) => {
                  setInput(event.target.value);
                  if (inputHint) setInputHint(null);
                }}
                onKeyDown={handleTextareaKeyDown}
                placeholder="Ask about a scam or safety tip..."
                className="max-h-24 min-h-[42px] flex-1 resize-none rounded-xl border border-slate-400/20 bg-[#08111F] px-3.5 py-2.5 text-sm leading-snug text-[#F1F5F9] placeholder-[#64748B] transition-colors focus:border-[#2DD4BF] focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isLoading || input.trim().length === 0}
                aria-label="Send message"
                className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-[#14B8A6] text-[#042F2E] transition-colors duration-150 hover:bg-[#2DD4BF] disabled:cursor-not-allowed disabled:bg-[#14B8A6]/40 disabled:text-[#042F2E]/70 cursor-pointer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Floating launcher button */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="ask-scout-dialog"
        aria-label={isOpen ? 'Close Ask Scout chat' : 'Open Ask Scout chat'}
        className="fixed bottom-4 right-4 z-50 inline-flex h-12 items-center gap-2 rounded-full bg-[#14B8A6] px-4 text-sm font-semibold text-[#042F2E] shadow-lg shadow-black/40 transition-all duration-150 hover:bg-[#2DD4BF] sm:bottom-6 sm:right-6 sm:h-13 sm:px-5 whitespace-nowrap cursor-pointer"
      >
        {isOpen ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <MessageSquare className="h-5 w-5" aria-hidden="true" />
        )}
        <span>Ask Scout</span>
      </button>
    </>
  );
}
