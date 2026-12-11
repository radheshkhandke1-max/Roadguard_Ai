
import { ShieldCheck, ArrowUpRight } from "lucide-react";

export default function WelcomeBanner() {
  return (
    <section className="relative mb-8 overflow-hidden rounded-2xl bg-[#202321] shadow-lg">
      {/* Decorative background */}
      <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-amber-400/10" />
      <div className="absolute -right-8 -top-16 h-56 w-56 rounded-full border border-amber-400/10" />
      <div className="absolute bottom-0 right-0 h-40 w-40 rounded-full bg-amber-500/10 blur-3xl" />

      <div className="relative z-10 flex flex-col justify-between gap-8 p-6 sm:p-9 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1.5">
            <ShieldCheck size={15} className="text-amber-400" />
            <span className="text-[10px] font-bold tracking-[1.8px] text-amber-300">
              ROADGUARD AI
            </span>
          </div>

          <p className="mb-2 text-sm font-medium text-[#C9C7BE]">
            YOUR JOURNEY TO SAFER ROADS STARTS HERE
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F0E7] sm:text-4xl">
            Welcome back,{" "}
            <span className="text-[#F5A623]">Radhesh!</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#C9C7BE] sm:text-base">
            Together for safer roads and an accident-free tomorrow.
            Stay informed, monitor road conditions and make every
            journey safer with intelligent road monitoring.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#F5A623]">
            Smarter Roads. Safer Journeys.
            <ArrowUpRight size={17} />
          </div>
        </div>

        <div className="relative hidden h-44 w-56 shrink-0 items-center justify-center lg:flex">
          <div className="absolute h-40 w-40 rounded-full border border-amber-400/20" />
          <div className="absolute h-28 w-28 rounded-full border border-amber-400/20" />
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-amber-300/20 bg-[#34372F] shadow-xl">
            <ShieldCheck size={42} className="text-[#F5A623]" />
          </div>
        </div>
      </div>

      <div className="h-1 w-full bg-gradient-to-r from-[#F5A623] via-[#D88A18] to-transparent" />
    </section>
  );
}
