import { ScoutLogo } from './ScoutLogo';

export function Footer() {
  return (
    <footer className="border-t border-slate-400/15 bg-[#060D18] py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex flex-col gap-2.5">
          <a href="#top" className="w-fit rounded-md" aria-label="Back to top">
            <ScoutLogo />
          </a>
          <p className="text-sm leading-relaxed text-[#CBD5E1]">
            Results can be wrong. Never share OTPs, PINs or passwords.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-6 text-sm text-[#94A3B8]">
          <a
            href="#checker"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#5EEAD4]"
          >
            Checker
          </a>
          <a
            href="#how-it-works"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#5EEAD4]"
          >
            How it works
          </a>
          <a
            href="#safety-tips"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#5EEAD4]"
          >
            Safety tips
          </a>
        </nav>
      </div>
    </footer>
  );
}
