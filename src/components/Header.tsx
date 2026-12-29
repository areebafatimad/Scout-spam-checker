import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ScoutLogo } from './ScoutLogo';

interface HeaderProps {
  onCheckClick: () => void;
}

const NAV_LINKS = [
  { label: 'Checker', href: '#checker' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Safety tips', href: '#safety-tips' },
] as const;

export function Header({ onCheckClick }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMobileAction = () => {
    setMobileMenuOpen(false);
    onCheckClick();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-400/15 bg-[#08111F]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark */}
        <a
          href="#top"
          className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2DD4BF] shrink-0"
          aria-label="Scout home"
        >
          <ScoutLogo />
        </a>

        {/* Zone 2: Navigation links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 text-sm font-medium text-[#CBD5E1] transition-colors duration-150 hover:text-[#5EEAD4] underline-offset-8 hover:underline decoration-[#2DD4BF]/60"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onCheckClick}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#14B8A6] px-4 py-2 text-sm font-semibold text-[#042F2E] transition-colors duration-150 hover:bg-[#2DD4BF] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Check a message
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-400/20 text-[#E2E8F0] transition-colors duration-150 hover:border-[#2DD4BF]/50 hover:text-[#5EEAD4] md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-slate-400/15 bg-[#0A1526] px-4 py-4 md:hidden animate-scout-fade-up"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-[#E2E8F0] transition-colors hover:bg-slate-400/10 hover:text-[#5EEAD4]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleMobileAction}
              className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#14B8A6] px-4 py-2.5 text-sm font-semibold text-[#042F2E] transition-colors hover:bg-[#2DD4BF] cursor-pointer"
            >
              Check a message
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
