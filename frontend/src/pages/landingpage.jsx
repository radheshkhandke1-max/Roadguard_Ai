
import {
  ShieldCheck,
  MapPin,
  Activity,
  BarChart3,
  FileText,
  ArrowRight,
  Navigation,
  Menu,
  X,
  LocateFixed,
  ShieldAlert,
  Route,
  CheckCircle2,
} from 'lucide-react'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import Logo from '../components/common/Logo'

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)

  const features = [
    {
      icon: <Navigation size={25} />,
      title: 'Live GPS Tracking',
      description:
        'Monitor your current location using device GPS and explore your position on an interactive map.',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      icon: <MapPin size={25} />,
      title: 'Accident Hotspots',
      description:
        'Identify accident-prone areas through geographical accident records and risk information.',
      color: 'bg-cyan-50 text-cyan-600',
    },
    {
      icon: <BarChart3 size={25} />,
      title: 'Safety Analytics',
      description:
        'Understand accident patterns through meaningful charts, statistics and visual reports.',
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      icon: <FileText size={25} />,
      title: 'Accident Information',
      description:
        'Access organized accident reports and useful road safety information in one place.',
      color: 'bg-orange-50 text-orange-600',
    },
  ]

  const steps = [
    {
      number: '01',
      title: 'Access the Platform',
      description:
        'Create an account and access the RoadGuard AI platform.',
    },
    {
      number: '02',
      title: 'Enable Location',
      description:
        'Allow GPS access to view your current position on the map.',
    },
    {
      number: '03',
      title: 'Explore Road Safety',
      description:
        'Explore accident hotspots, analytics and road safety information.',
    },
  ]

  return (
    <div className="min-h-screen bg-white text-slate-800">

      {/* NAVIGATION */}

      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <Link to="/">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <a href="#home" className="text-sm font-medium text-blue-600">
              Home
            </a>
            <a href="#about" className="text-sm font-medium hover:text-blue-600">
              About
            </a>
            <a href="#features" className="text-sm font-medium hover:text-blue-600">
              Features
            </a>
            <a href="#safety" className="text-sm font-medium hover:text-blue-600">
              Safety Information
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Get Started
            </Link>
          </div>

          <button
            className="rounded-lg p-2 text-slate-700 md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {menuOpen && (
          <div className="space-y-4 border-t border-slate-100 bg-white px-6 py-5 md:hidden">
            <a href="#home" onClick={() => setMenuOpen(false)} className="block">Home</a>
            <a href="#about" onClick={() => setMenuOpen(false)} className="block">About</a>
            <a href="#features" onClick={() => setMenuOpen(false)} className="block">Features</a>
            <a href="#safety" onClick={() => setMenuOpen(false)} className="block">Safety Information</a>
            <Link to="/login" className="block font-semibold text-blue-600">Login</Link>
            <Link to="/register" className="block font-semibold text-blue-600">Get Started</Link>
          </div>
        )}
      </header>

      {/* HERO SECTION */}

      <section id="home" className="overflow-hidden bg-slate-50">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:py-28">

          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
              <ShieldCheck size={17} />
              Intelligent Road Safety Platform
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Making Every Journey Safer with{' '}
              <span className="text-blue-600">Intelligent Road Monitoring.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
              RoadGuard AI combines GPS location tracking, accident hotspot
              monitoring and road safety analytics to help people understand
              road conditions and make informed travel decisions.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
              >
                Get Started <ArrowRight size={18} />
              </Link>

              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-600"
              >
                Explore Features
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-6 text-sm text-slate-600">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-green-600" />
                GPS-based tracking
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-green-600" />
                Data-driven insights
              </span>
            </div>
          </div>

          {/* HERO VISUAL */}

          <div className="relative">
            <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-300/40">

              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="font-bold text-slate-900">Road Monitoring</p>
                  <p className="mt-1 text-xs text-slate-500">Platform preview</p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600">
                  Interactive map
                </span>
              </div>

              <div className="relative mt-4 flex h-72 items-center justify-center overflow-hidden rounded-2xl bg-slate-100">

                <div className="absolute inset-0 opacity-60"
                  style={{
                    backgroundImage: 'linear-gradient(90deg, transparent 48%, #cbd5e1 49%, #cbd5e1 51%, transparent 52%), linear-gradient(0deg, transparent 48%, #cbd5e1 49%, #cbd5e1 51%, transparent 52%)',
                    backgroundSize: '75px 75px'
                  }}
                />

                <svg viewBox="0 0 500 300" className="absolute h-full w-full" preserveAspectRatio="none">
                  <path d="M-20 250 C100 200 100 90 230 120 S380 220 520 50" fill="none" stroke="#94a3b8" strokeWidth="30" strokeLinecap="round" />
                  <path d="M-20 250 C100 200 100 90 230 120 S380 220 520 50" fill="none" stroke="white" strokeWidth="2" strokeDasharray="10 10" />
                  <path d="M50 0 C100 80 300 170 470 300" fill="none" stroke="#cbd5e1" strokeWidth="18" />
                </svg>

                <div className="absolute left-[23%] top-[25%] rounded-full bg-orange-500 p-3 text-white shadow-lg ring-4 ring-orange-100">
                  <ShieldAlert size={22} />
                </div>

                <div className="absolute right-[20%] top-[30%] rounded-full bg-cyan-500 p-3 text-white shadow-lg ring-4 ring-cyan-100">
                  <MapPin size={22} />
                </div>

                <div className="absolute bottom-[20%] left-[45%] rounded-full bg-blue-600 p-3 text-white shadow-lg ring-4 ring-blue-100">
                  <Navigation size={22} />
                </div>

                <div className="absolute bottom-4 left-4 rounded-xl bg-white p-3 shadow-md">
                  <p className="text-xs font-semibold text-slate-800">Location monitoring</p>
                  <p className="mt-1 text-[10px] text-slate-500">Illustrative preview</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <MapPin className="mb-2 text-blue-600" size={19} />
                  <p className="text-xs font-bold text-slate-800">GPS</p>
                  <p className="text-[10px] text-slate-500">Location</p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3">
                  <Activity className="mb-2 text-orange-500" size={19} />
                  <p className="text-xs font-bold text-slate-800">Safety</p>
                  <p className="text-[10px] text-slate-500">Monitoring</p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3">
                  <Route className="mb-2 text-cyan-600" size={19} />
                  <p className="text-xs font-bold text-slate-800">Maps</p>
                  <p className="text-[10px] text-slate-500">Navigation</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ABOUT SECTION */}

      <section id="about" className="mx-auto max-w-7xl px-6 py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            About RoadGuard AI
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Smarter Technology for Safer Roads
          </h2>

          <p className="mt-5 leading-8 text-slate-600">
            RoadGuard AI is designed to bring road safety information,
            geographical monitoring and accident analysis together in one
            accessible platform. It helps users explore available road
            accident information and understand safety conditions.
          </p>
        </div>
      </section>

      {/* FEATURES SECTION */}

      <section id="features" className="bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-6">

          <div className="mb-14 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Platform Features
            </p>

            <h2 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">
              Everything You Need to Understand Road Safety
            </h2>

            <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-600">
              Explore useful tools designed to improve road safety awareness
              and provide meaningful accident-related insights.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${feature.color}`}>
                  {feature.icon}
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* HOW IT WORKS */}

      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-14 text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            How It Works
          </p>

          <h2 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">
            Three Simple Steps
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number} className="relative rounded-2xl border border-slate-200 p-8">
              <span className="text-4xl font-extrabold text-blue-100">
                {step.number}
              </span>

              <h3 className="mt-5 text-xl font-bold text-slate-900">
                {step.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SAFETY SECTION */}

      <section id="safety" className="bg-brand-950 py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-6 text-center md:flex-row md:text-left">

          <div className="max-w-2xl">
            <div className="mb-4 flex items-center justify-center gap-2 text-cyan-400 md:justify-start">
              <ShieldCheck size={22} />
              <span className="text-sm font-bold uppercase tracking-widest">
                Road Safety Matters
              </span>
            </div>

            <h2 className="text-3xl font-bold leading-tight text-white sm:text-4xl">
              Every Journey Deserves a Safer Road.
            </h2>

            <p className="mt-4 leading-7 text-slate-300">
              Stay informed, understand road conditions and make safety
              awareness a part of every journey.
            </p>
          </div>

          <Link
            to="/register"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-7 py-4 font-semibold text-white transition hover:bg-blue-700"
          >
            Join RoadGuard AI <ArrowRight size={19} />
          </Link>

        </div>
      </section>

      {/* FOOTER */}

      <footer className="bg-slate-950 py-12 text-white">
        <div className="mx-auto max-w-7xl px-6">

          <div className="flex flex-col justify-between gap-8 md:flex-row">

            <div>
              <Logo light />

              <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
                Intelligent road monitoring and safety awareness through
                technology, location tracking and accident analytics.
              </p>
            </div>

            <div>
              <h3 className="mb-4 font-semibold">Quick Links</h3>

              <div className="flex flex-col gap-3 text-sm text-slate-400">
                <a href="#home" className="hover:text-white">Home</a>
                <a href="#about" className="hover:text-white">About Us</a>
                <a href="#features" className="hover:text-white">Features</a>
                <a href="#safety" className="hover:text-white">Road Safety</a>
              </div>
            </div>

            <div>
              <h3 className="mb-4 font-semibold">Account</h3>

              <div className="flex flex-col gap-3 text-sm text-slate-400">
                <Link to="/login" className="hover:text-white">Login</Link>
                <Link to="/register" className="hover:text-white">Create Account</Link>
              </div>
            </div>

          </div>

          <div className="mt-12 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
            © {new Date().getFullYear()} RoadGuard AI. All rights reserved.
          </div>

        </div>
      </footer>

    </div>
  )
}

export default LandingPage
