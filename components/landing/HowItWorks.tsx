
const steps = [
  {
    number: "01",
    title: "Create a meeting",
    description:
      "Start an instant meeting or schedule one for a later time.",
  },
  {
    number: "02",
    title: "Share the invitation",
    description:
      "Send your meeting link to friends, teammates or colleagues.",
  },
  {
    number: "03",
    title: "Connect and collaborate",
    description:
      "Everyone joins and gets together for a seamless conversation.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative overflow-hidden py-24">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/[0.07] blur-[100px]" />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">

        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold tracking-[0.2em] text-blue-400 uppercase">
            Get started in seconds
          </span>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Connecting is
            <span className="gradient-text"> this simple.</span>
          </h2>

          <p className="mt-5 text-sm text-slate-400 sm:text-base">
            No complicated setup. Just three simple steps to start
            collaborating.
          </p>
        </div>

        <div className="mt-16 grid gap-10 md:grid-cols-3">
          {steps.map((step, index) => (
            <div key={step.number} className="relative text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/20 bg-gradient-to-br from-blue-500/15 to-purple-500/10 text-xl font-bold text-blue-300">
                {step.number}
              </div>

              <h3 className="mt-6 text-lg font-semibold text-white">
                {step.title}
              </h3>

              <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-slate-400">
                {step.description}
              </p>

              {index !== steps.length - 1 && (
                <div className="absolute left-[calc(50%+65px)] top-8 hidden h-px w-[calc(100%-130px)] border-t border-dashed border-blue-400/30 md:block" />
              )}
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
