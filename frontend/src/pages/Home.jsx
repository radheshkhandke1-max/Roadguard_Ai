
import {
  ShieldCheck,
  MapPin,
  Activity,
  BarChart3,
  FileText,
  ArrowRight,
  Navigation,
  Clock,
  CheckCircle2,
  ShieldAlert,
  ChevronRight,
  LocateFixed
} from "lucide-react";

import Navbar from "../components/layout/NAvbar";

export default function Home() {
  const features = [
    {
      icon: LocateFixed,
      title: "Live GPS Tracking",
      description:
        "Monitor your current geographical location using real-time GPS tracking and interactive maps.",
      color: "bg-blue-50 text-blue-700",
    },
    {
      icon: MapPin,
      title: "Accident Hotspots",
      description:
        "Identify accident-prone areas and understand road risk patterns through geographical insights.",
      color: "bg-orange-50 text-orange-600",
    },
    {
      icon: BarChart3,
      title: "Safety Analytics",
      description:
        "Explore accident trends, severity patterns and meaningful road safety statistics.",
      color: "bg-cyan-50 text-cyan-700",
    },
    {
      icon: FileText,
      title: "Accident Reports",
      description:
        "Access organized accident information and reports for better awareness and analysis.",
      color: "bg-indigo-50 text-indigo-700",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Access Your Location",
      description:
        "Allow GPS access to identify your current location and view it on the interactive map.",
    },
    {
      number: "02",
      title: "Explore Road Conditions",
      description:
        "View accident hotspots and geographical safety information.",
    },
    {
      number: "03",
      title: "Make Safer Decisions",
      description:
        "Use accident insights and safety analytics to make more informed travel decisions.",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-slate-50">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-cyan-500"></span>
              <span className="text-xs font-bold tracking-wide text-blue-900">
                SMARTER ROADS. SAFER JOURNEYS.
              </span>
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Making Every Journey Safer with{" "}
              <span className="text-blue-700">
                Intelligent Road Monitoring.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              RoadGuard AI combines GPS location tracking, accident hotspot
              identification and intelligent safety analytics to help people
              understand road risks and make informed travel decisions.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="/register"
                className="inline-flex items-center gap-3 rounded-xl bg-blue-900 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-blue-900/20 transition hover:-translate-y-1 hover:bg-blue-800"
              >
                Get Started
                <ArrowRight size={18} />
              </a>

              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-7 py-4 text-sm font-bold text-slate-700 transition hover:border-blue-600 hover:text-blue-700"
              >
                Explore Features
                <ChevronRight size={18} />
              </a>
            </div>

            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <CheckCircle2 size={17} className="text-cyan-600" />
                Location Awareness
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <CheckCircle2 size={17} className="text-cyan-600" />
                Data-Driven Insights
              </div>
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="relative">
            <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-blue-200/40 blur-3xl"></div>
            <div className="absolute -bottom-10 -left-10 h-64 w-64 rounded-full bg-cyan-200/40 blur-3xl"></div>

            <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-3 shadow-2xl shadow-slate-300/50">
              <div className="relative overflow-hidden rounded-2xl bg-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1200&q=85"
                  alt="Modern road and city landscape"
                  className="h-[430px] w-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-blue-950/80 via-blue-950/10 to-transparent"></div>

                <div className="absolute left-5 top-5 rounded-xl border border-white/30 bg-white/95 p-4 shadow-xl backdrop-blur">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-cyan-100 p-2 text-cyan-700">
                      <Navigation size={21} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        Smart Location
                      </p>
                      <p className="text-sm font-bold text-slate-900">
                        GPS Monitoring
                      </p>
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/20 bg-white/95 p-5 shadow-xl backdrop-blur">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Road Safety Platform
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-slate-900">
                        Intelligent Road Insights
                      </h3>
                    </div>
                    <div className="rounded-xl bg-blue-900 p-3 text-white">
                      <ShieldCheck size={25} />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-slate-200 pt-4 text-xs font-medium text-slate-600">
                    <Activity size={16} className="text-cyan-600" />
                    Location and accident data insights
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[3px] text-blue-700">
              Platform Capabilities
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Everything You Need for Smarter Road Safety
            </h2>
            <p className="mt-5 leading-7 text-slate-600">
              Powerful tools designed to improve road awareness through
              location intelligence and accident data.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <div
                  key={index}
                  className="group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5"
                >
                  <div
                    className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${feature.color}`}
                  >
                    <Icon size={27} />
                  </div>

                  <h3 className="text-lg font-bold text-slate-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {feature.description}
                  </p>

                  <div className="mt-6 flex items-center gap-2 text-sm font-bold text-blue-800">
                    Learn More
                    <ArrowRight
                      size={16}
                      className="transition group-hover:translate-x-1"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="bg-slate-50 px-5 py-24 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-[3px] text-blue-700">
              About RoadGuard AI
            </span>

            <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-4xl">
              Transforming Road Safety Through Intelligent Technology
            </h2>

            <p className="mt-6 leading-8 text-slate-600">
              Road accidents remain an important public safety challenge.
              Understanding where accidents occur and identifying high-risk
              locations can support better awareness and informed decisions.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              RoadGuard AI brings location tracking, accident information,
              geographical analysis and data visualization together in one
              integrated platform.
            </p>

            <a
              href="/register"
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-blue-900 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-blue-800"
            >
              Explore the Platform
              <ArrowRight size={17} />
            </a>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div className="rounded-2xl bg-blue-900 p-7 text-white shadow-lg">
              <MapPin size={30} />
              <h3 className="mt-8 text-xl font-bold">Location Intelligence</h3>
              <p className="mt-3 text-sm leading-6 text-blue-100">
                Understand geographical road safety information.
              </p>
            </div>

            <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <Activity size={30} className="text-cyan-600" />
              <h3 className="mt-8 text-xl font-bold text-slate-900">
                Smart Monitoring
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Monitor location information through GPS technology.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <BarChart3 size={30} className="text-blue-700" />
              <h3 className="mt-8 text-xl font-bold text-slate-900">
                Data Analytics
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Discover patterns through accident data analysis.
              </p>
            </div>

            <div className="mt-10 rounded-2xl bg-cyan-700 p-7 text-white shadow-lg">
              <ShieldCheck size={30} />
              <h3 className="mt-8 text-xl font-bold">Safety Awareness</h3>
              <p className="mt-3 text-sm leading-6 text-cyan-50">
                Support informed and responsible travel decisions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[3px] text-blue-700">
              Simple Process
            </span>
            <h2 className="mt-4 text-3xl font-extrabold text-slate-950 sm:text-4xl">
              How RoadGuard AI Works
            </h2>
          </div>

          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="relative">
                <span className="text-5xl font-extrabold text-blue-100">
                  {step.number}
                </span>
                <h3 className="mt-5 text-xl font-bold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-4 leading-7 text-slate-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SAFETY SECTION */}
      <section className="px-5 pb-24 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-blue-950 px-8 py-14 text-white sm:px-14 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <div className="flex items-center gap-2 text-cyan-300">
                <ShieldAlert size={21} />
                <span className="text-xs font-bold uppercase tracking-[3px]">
                  Road Safety Matters
                </span>
              </div>

              <h2 className="mt-6 text-3xl font-extrabold leading-tight sm:text-4xl">
                Every Safe Journey Begins with Awareness.
              </h2>

              <p className="mt-5 max-w-xl leading-8 text-blue-100">
                Follow traffic rules, respect speed limits, avoid distractions
                and stay aware of your surroundings. Technology can help
                improve awareness, but responsible driving remains essential.
              </p>

              <a
                href="/safety"
                className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-950 transition hover:bg-cyan-100"
              >
                Safety Information
                <ArrowRight size={17} />
              </a>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-6">
                <ShieldCheck size={30} className="text-cyan-300" />
                <h3 className="mt-5 font-bold">Wear Seatbelts</h3>
                <p className="mt-2 text-sm leading-6 text-blue-100">
                  Use appropriate safety equipment.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 p-6">
                <Clock size={30} className="text-cyan-300" />
                <h3 className="mt-5 font-bold">Avoid Speeding</h3>
                <p className="mt-2 text-sm leading-6 text-blue-100">
                  Follow posted speed limits.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 p-6">
                <Activity size={30} className="text-cyan-300" />
                <h3 className="mt-5 font-bold">Stay Alert</h3>
                <p className="mt-2 text-sm leading-6 text-blue-100">
                  Avoid distractions while driving.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 p-6">
                <Navigation size={30} className="text-cyan-300" />
                <h3 className="mt-5 font-bold">Plan Ahead</h3>
                <p className="mt-2 text-sm leading-6 text-blue-100">
                  Make informed travel decisions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white px-5 py-12 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row">
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-900 p-2 text-white">
                <ShieldCheck size={23} />
              </div>
              <span className="text-xl font-extrabold text-slate-900">
                RoadGuard <span className="text-blue-700">AI</span>
              </span>
            </div>

            <p className="mt-5 text-sm leading-7 text-slate-500">
              Intelligent road accident monitoring, location tracking and
              road safety awareness in one connected platform.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">Quick Links</h3>
            <div className="mt-5 flex flex-col gap-3 text-sm text-slate-600">
              <a href="/" className="hover:text-blue-700">Home</a>
              <a href="#about" className="hover:text-blue-700">About Us</a>
              <a href="#features" className="hover:text-blue-700">Features</a>
              <a href="/safety" className="hover:text-blue-700">Safety Information</a>
              <a href="/login" className="hover:text-blue-700">Login</a>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">Our Platform</h3>
            <div className="mt-5 flex flex-col gap-3 text-sm text-slate-600">
              <span>GPS Location Tracking</span>
              <span>Accident Hotspot Analysis</span>
              <span>Road Safety Analytics</span>
              <span>Accident Information</span>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-7xl border-t border-slate-200 pt-7 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} RoadGuard AI. All rights reserved.
          Built for safer roads and smarter journeys.
        </div>
      </footer>
    </div>
  );
}
