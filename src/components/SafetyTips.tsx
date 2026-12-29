import { Clock, Gift, KeyRound, Link2Off } from 'lucide-react';

const SAFETY_TIPS = [
  {
    id: 'links',
    title: 'Pause before opening links',
    description:
      'Scammers use shortened or look-alike links to imitate banks and delivery services. Open the official app or type the website yourself instead.',
    icon: Link2Off,
  },
  {
    id: 'otps',
    title: 'Guard your OTPs and codes',
    description:
      'A one-time password is only for you. Real banks, support teams, and friends will never ask you to read or forward a verification code.',
    icon: KeyRound,
  },
  {
    id: 'prizes',
    title: 'Question surprise prizes',
    description:
      'Texts claiming you won cash, gift cards, or phones from contests you never entered are designed to trick you into paying fees or sharing details.',
    icon: Gift,
  },
  {
    id: 'urgent',
    title: 'Slow down on urgent requests',
    description:
      'Phrases like "account locked" or "act within 24 hours" create panic. Verify the request through a trusted number or official website first.',
    icon: Clock,
  },
] as const;

export function SafetyTips() {
  return (
    <section
      id="safety-tips"
      className="border-t border-slate-400/12 bg-[#08111F] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-3xl">
            Safety tips
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-[#CBD5E1]">
            Keep these four habits in mind whenever an unexpected text arrives.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6">
          {SAFETY_TIPS.map((tip) => {
            const Icon = tip.icon;
            return (
              <article
                key={tip.id}
                className="flex flex-col rounded-2xl border border-slate-400/15 bg-[#0D1829] p-6 transition-colors duration-150 hover:border-[#2DD4BF]/35"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#112036] text-[#2DD4BF]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                    {tip.title}
                  </h3>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                  {tip.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
