
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Car,
  Bike,
  PersonStanding,
  AlertTriangle,
  Phone,
  CloudRain,
  Moon,
  Siren,
  CheckCircle2,
  Info,
  Eye,
  HeartPulse,
  Sun,
  ChevronRight,
  Lightbulb,
} from "lucide-react";

const safetyCategories = [
  {
    icon: Car,
    title: "Safe Driving",
    subtitle: "Responsible driving habits",
    number: "01",
    color: "bg-blue-50 text-blue-700",
    tips: [
      "Always wear your seat belt.",
      "Follow speed limits and traffic signals.",
      "Maintain a safe distance from other vehicles.",
      "Never use a mobile phone while driving.",
    ],
  },
  {
    icon: Bike,
    title: "Two-Wheeler Safety",
    subtitle: "Protect every ride",
    number: "02",
    color: "bg-cyan-50 text-cyan-700",
    tips: [
      "Always wear a certified helmet.",
      "Avoid overspeeding and sudden turns.",
      "Use indicators before changing direction.",
      "Wear visible clothing at night.",
    ],
  },
  {
    icon: PersonStanding,
    title: "Pedestrian Safety",
    subtitle: "Stay safe on every crossing",
    number: "03",
    color: "bg-emerald-50 text-emerald-700",
    tips: [
      "Use designated pedestrian crossings.",
      "Look both ways before crossing.",
      "Avoid using headphones while crossing roads.",
      "Walk on footpaths wherever available.",
    ],
  },
];

const conditions = [
  {
    icon: CloudRain,
    title: "Rainy Conditions",
    description:
      "Reduce speed, maintain extra distance and avoid sudden braking on wet roads.",
    tag: "Low visibility",
    color: "bg-blue-50 text-blue-700",
  },
  {
    icon: Moon,
    title: "Night Driving",
    description:
      "Use appropriate headlights, stay alert and avoid driving when tired.",
    tag: "Reduced visibility",
    color: "bg-indigo-50 text-indigo-700",
  },
  {
    icon: AlertTriangle,
    title: "Accident-Prone Areas",
    description:
      "Reduce speed, observe warning signs and remain attentive near dangerous road sections.",
    tag: "Extra caution",
    color: "bg-orange-50 text-orange-700",
  },
];

const reminders = [
  {
    icon: Eye,
    title: "Stay Alert",
    description: "Observe your surroundings.",
    color: "bg-blue-50 text-blue-700",
  },
  {
    icon: HeartPulse,
    title: "Protect Lives",
    description: "Make responsible choices.",
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    icon: Sun,
    title: "Plan Ahead",
    description: "Prepare for road conditions.",
    color: "bg-amber-50 text-amber-700",
  },
];

export default function Safety() {
  return (
    <div className="min-h-screen bg-[#f5f8fc] text-[#172b4d]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-3.5 md:px-9">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10213d] text-cyan-300 shadow-sm">
              <ShieldCheck size={22} />
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight text-[#10213d]">
                RoadGuard <span className="text-cyan-600">AI</span>
              </p>
              <p className="text-[9px] font-bold uppercase tracking-[1.7px] text-slate-400">
                Intelligent Road Safety
              </p>
            </div>
          </Link>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            <ArrowLeft size={16} />
            <span>Dashboard</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-12 px-5 py-8 md:px-9 md:py-10">
        {/* Hero */}
        <section className="relative isolate overflow-hidden rounded-[28px] bg-[#10213d] px-7 py-10 text-white shadow-xl shadow-blue-950/10 md:px-12 md:py-14">
          <div className="absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full border-[45px] border-white/[0.04]" />
          <div className="absolute -bottom-36 right-48 -z-10 h-72 w-72 rounded-full border-[35px] border-cyan-300/[0.06]" />
          <div className="absolute right-10 top-10 -z-10 h-40 w-40 rounded-full bg-cyan-400/[0.04] blur-3xl" />

          <div className="grid items-center gap-10 lg:grid-cols-[1.5fr_0.8fr]">
            <div className="max-w-3xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3.5 py-2 text-xs font-bold uppercase tracking-[1.5px] text-cyan-200">
                <ShieldCheck size={15} />
                Road Safety Awareness
              </div>

              <h1 className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">
                Safer Roads Begin With Smarter Decisions.
              </h1>

              <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
                Learn essential road safety practices, understand risky
                driving conditions and make every journey safer.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#safety-guidelines"
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-cyan-950/20 transition hover:-translate-y-0.5 hover:bg-cyan-400"
                >
                  Explore Guidelines
                  <ArrowUpRight size={17} />
                </a>

                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Go to Dashboard
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            <div className="hidden justify-center lg:flex">
              <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-white/10 bg-white/[0.04]">
                <div className="flex h-48 w-48 items-center justify-center rounded-full border border-cyan-300/20 bg-white/[0.05]">
                  <div className="flex h-32 w-32 items-center justify-center rounded-[32px] bg-cyan-400/10 text-cyan-300">
                    <ShieldCheck size={78} strokeWidth={1.3} />
                  </div>
                </div>

                <div className="absolute bottom-5 right-0 rounded-xl border border-white/10 bg-[#17345c] px-4 py-3 shadow-xl">
                  <p className="text-xs font-bold text-white">Safety First</p>
                  <p className="mt-1 text-[10px] text-cyan-200">
                    Every journey matters
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Guidelines */}
        <section id="safety-guidelines" className="scroll-mt-28">
          <div className="mb-7 flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[2px] text-cyan-700">
                Essential Guidelines
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#10213d] md:text-3xl">
                Road Safety for Everyone
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Simple practices that can help prevent road accidents.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
              <CheckCircle2 size={16} className="text-emerald-600" />
              Everyday safety practices
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {safetyCategories.map((category) => {
              const Icon = category.icon;

              return (
                <article
                  key={category.title}
                  className="group rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-950/5 md:p-7"
                >
                  <div className="flex items-start justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${category.color}`}>
                      <Icon size={24} />
                    </div>
                    <span className="text-sm font-bold tracking-wider text-slate-300">
                      {category.number}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-[#10213d]">
                    {category.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-400">
                    {category.subtitle}
                  </p>

                  <div className="my-5 border-t border-slate-100" />

                  <div className="space-y-4">
                    {category.tips.map((tip) => (
                      <div key={tip} className="flex items-start gap-3">
                        <CheckCircle2
                          size={17}
                          className="mt-0.5 shrink-0 text-emerald-600"
                        />
                        <p className="text-sm leading-6 text-slate-600">
                          {tip}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs font-semibold text-blue-700 opacity-80 transition group-hover:opacity-100">
                    <ShieldCheck size={15} />
                    Make safety a habit
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Driving conditions */}
        <section>
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[2px] text-cyan-700">
              Driving Conditions
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#10213d] md:text-3xl">
              Stay Alert in Every Situation
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Different road conditions require different safety precautions.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {conditions.map((condition) => {
              const Icon = condition.icon;

              return (
                <article
                  key={condition.title}
                  className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-950/5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${condition.color}`}>
                      <Icon size={22} />
                    </div>

                    <span className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide ${condition.color}`}>
                      {condition.tag}
                    </span>
                  </div>

                  <h3 className="mt-5 font-bold text-[#10213d]">
                    {condition.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {condition.description}
                  </p>

                  <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500">
                    <AlertTriangle size={14} className="text-amber-500" />
                    Take extra precautions
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Safety reminders */}
        <section>
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[2px] text-cyan-700">
              Daily Reminders
            </p>
            <h2 className="mt-2 text-xl font-extrabold tracking-tight text-[#10213d]">
              Small Actions. Safer Journeys.
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {reminders.map((reminder) => {
              const Icon = reminder.icon;

              return (
                <div
                  key={reminder.title}
                  className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md"
                >
                  <div className={`rounded-xl p-3 ${reminder.color}`}>
                    <Icon size={22} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#10213d]">
                      {reminder.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {reminder.description}
                    </p>
                  </div>
                  <ChevronRight size={17} className="ml-auto text-slate-300" />
                </div>
              );
            })}
          </div>
        </section>

        {/* Emergency support and safety reminder */}
        <section className="grid gap-5 md:grid-cols-2">
          <div className="relative overflow-hidden rounded-2xl border border-red-100 bg-white p-7 shadow-sm">
            <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-red-50" />

            <div className="relative">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-red-50 p-3 text-red-600">
                  <Siren size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-red-600">
                    Emergency Support
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold text-[#10213d]">
                    Emergency Assistance
                  </h2>
                </div>
              </div>

              <p className="mt-5 text-sm leading-7 text-slate-500">
                In India, call the emergency response number 112 if you
                need urgent assistance from emergency services.
              </p>

              <a
                href="tel:112"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-700"
              >
                <Phone size={17} />
                Call 112
              </a>

              <p className="mt-3 text-xs text-slate-400">
                Use only for genuine emergencies.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
                <Info size={24} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-cyan-700">
                  Safety Reminder
                </p>
                <h2 className="mt-1 text-lg font-extrabold text-[#10213d]">
                  Every Decision Matters
                </h2>
              </div>
            </div>

            <p className="mt-5 text-sm leading-7 text-slate-500">
              Road safety is a shared responsibility. Follow traffic
              regulations, respect other road users and never compromise
              safety for speed or convenience.
            </p>

            <div className="mt-6 flex items-start gap-3 rounded-xl bg-[#f1f6fc] p-4">
              <Lightbulb size={19} className="mt-0.5 shrink-0 text-cyan-700" />
              <p className="text-sm font-bold leading-6 text-[#10213d]">
                Every safe decision makes a difference. Drive responsibly.
              </p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 py-6 text-center sm:flex-row sm:text-left">
          <Link to="/" className="text-sm font-extrabold text-[#10213d]">
            RoadGuard <span className="text-cyan-600">AI</span>
          </Link>

          <p className="text-xs text-slate-400">
            © 2026 RoadGuard AI – Intelligent Road Safety Platform
          </p>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-cyan-700"
          >
            Back to Dashboard
            <ArrowUpRight size={14} />
          </Link>
        </footer>
      </main>
    </div>
  );
}
