import Image from "next/image";

const features = [
  {
    number: "01",
    title: "Crystal-clear video",
    description:
      "Connect face-to-face with smooth, high-quality video and audio experiences.",
    image: "/Crystal-clear-video-logo.png",
  },
  {
    number: "02",
    title: "Screen sharing",
    description:
      "Share your screen, present ideas and collaborate with your team effortlessly.",
    image: "/Screen-sharing-logo.png",
  },
  {
    number: "03",
    title: "Real-time messaging",
    description:
      "Keep conversations flowing with instant messages during your meetings.",
    image: "/Real-Time-Messaging-Chat-Icon.png",
  },
  {
    number: "04",
    title: "Simple meeting access",
    description:
      "Invite anyone with a meeting link. Guests can join without creating an account.",
    image: "/Join-Meeting-Access-Icon.png",
  },
  {
    number: "05",
    title: "Easy scheduling",
    description:
      "Plan meetings in advance and keep your important conversations organized.",
    image: "/Easy-Scheduling-Calendar-Icon.png",
  },
  {
    number: "06",
    title: "Secure collaboration",
    description:
      "Protect your meetings with controlled access and secure participant connections.",
    image: "/Secure-Team-Icon.png",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="border-t border-white/[0.05] bg-[#0b1222] py-24"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <span className="text-xs font-bold tracking-[0.2em] text-blue-400 uppercase">
            Everything you need
          </span>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Meetings made
            <span className="gradient-text"> effortless.</span>
          </h2>

          <p className="mt-5 text-sm leading-7 text-slate-400 sm:text-base">
            Everything you need to bring people together, share ideas and
            make collaboration happen.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.number}
              className="glass-card group rounded-2xl p-7 transition duration-300 hover:-translate-y-1 hover:border-blue-400/30"
            >
              <div className="flex items-center justify-between">
                <Image
                  src={feature.image}
                  alt={feature.title}
                  width={56}
                  height={56}
                  className="h-14 w-14 rounded-full object-cover transition duration-300 group-hover:scale-110"
                />

                <span className="text-xs font-medium text-slate-600">
                  {feature.number}
                </span>
              </div>

              <h3 className="mt-7 text-lg font-semibold text-white">
                {feature.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-400">
                {feature.description}
              </p>

              <div className="mt-5 h-px w-10 bg-gradient-to-r from-blue-500 to-transparent transition-all group-hover:w-20" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}