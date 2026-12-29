import { useMemo, useRef } from 'react';
import { AskScoutWidget } from './components/AskScoutWidget';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';
import { SafetyTips } from './components/SafetyTips';
import { SpamChecker } from './components/SpamChecker';
import { createSessionId } from './lib/scoutApi';

export default function App() {
  const checkerSessionId = useMemo(() => createSessionId('checker'), []);
  const chatSessionId = useMemo(() => createSessionId('chat'), []);
  const checkerInputRef = useRef<HTMLTextAreaElement | null>(null);

  const handleJumpToChecker = () => {
    const checkerSection = document.getElementById('checker');
    checkerSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      checkerInputRef.current?.focus({ preventScroll: true });
    }, 320);
  };

  return (
    <div className="min-h-screen bg-[#08111F] text-[#F1F5F9]">
      <Header onCheckClick={handleJumpToChecker} />
      <main>
        <Hero onCheckClick={handleJumpToChecker} />
        <SpamChecker sessionId={checkerSessionId} textareaRef={checkerInputRef} />
        <HowItWorks />
        <SafetyTips />
      </main>
      <Footer />
      <AskScoutWidget sessionId={chatSessionId} />
    </div>
  );
}
