const STEPS = [
  {
    number: '01.',
    title: 'Paste the message',
    description:
      'Copy the suspicious text message into the checker box. You can include up to 1,000 characters, or tap an example to try it out.',
  },
  {
    number: '02.',
    title: 'Scout checks for scam clues',
    description:
      'Scout sends the text for review and looks for common warning signs like fake prizes, odd links, urgent threats, or code requests.',
  },
  {
    number: '03.',
    title: 'Read the verdict and next step',
    description:
      'Get a clear result explaining whether it looks like spam or normal, why it was flagged, and what you should do next.',
  },
] as const;

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-t border-slate-400/12 bg-[#0A1424] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-3xl">
            How it works
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-[#CBD5E1]">
            Three quick steps to double-check a text before you reply or click.
          </p>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-8 border-t border-slate-400/15 pt-10 md:grid-cols-3 md:gap-10">
          {STEPS.map((step) => (
            <li key={step.number} className="flex flex-col">
              <span className="font-mono text-sm font-medium tabular-nums text-[#2DD4BF]">
                {step.number}
              </span>
              <h3 className="mt-3 font-display text-xl font-semibold text-[#F8FAFC]">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
