import { useState } from 'react';
import { ArrowDown, ShieldCheck } from 'lucide-react';

interface HeroProps {
  onCheckClick: () => void;
}

const HERO_IMAGE_SRC = '/src/assets/images/scout_hero_shield_1798567907334.jpg';

export function Hero({ onCheckClick }: HeroProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-slate-400/10 bg-[#08111F]"
    >
      {/* Subtle architectural grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 75% 35%, rgba(45, 212, 191, 0.22), transparent 48%), linear-gradient(rgba(148, 163, 184, 0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.14) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 56px 56px, 56px 56px',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-7">
            <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-[#F8FAFC] max-w-2xl">
              Check suspicious texts before you tap.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#CBD5E1] sm:text-lg">
              Paste any SMS to see if it looks like spam or a scam, understand why, and know the safest next step.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onCheckClick}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#14B8A6] px-6 py-3 text-base font-semibold text-[#042F2E] transition-colors duration-150 hover:bg-[#2DD4BF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Check a message
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[240px] w-full overflow-hidden rounded-2xl border border-slate-400/15 bg-[#0D1829]">
              {!imageError ? (
                <img
                  src={HERO_IMAGE_SRC}
                  alt="Geometric dark navy shield representing Scout message safety"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover aspect-[4/3] lg:aspect-auto"
                />
              ) : (
                <div className="flex h-full min-h-[240px] w-full flex-col items-center justify-center bg-gradient-to-br from-[#0D1829] via-[#112036] to-[#0B2A32] p-8 text-center">
                  <ShieldCheck className="h-14 w-14 text-[#2DD4BF]" aria-hidden="true" />
                  <p className="mt-4 text-sm font-medium text-[#CBD5E1]">
                    Scout: Spam Checker
                  </p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08111F]/40 via-transparent to-transparent"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
