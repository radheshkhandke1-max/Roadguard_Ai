
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ShieldCheck,
  Eye,
  EyeOff,
  User,
  Mail,
  Phone,
  Lock,
  ArrowRight,
  MapPin,
  Activity,
  Shield,
  ChevronLeft,
  CheckCircle2,
} from 'lucide-react'

import Logo from '../../components/common/Logo'

function RegisterPage() {
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
  })

  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleRegister = (event) => {
    event.preventDefault()
    setError('')

    const { fullName, email, mobile, password, confirmPassword } = formData

    if (!fullName.trim() || !email.trim() || !mobile.trim() ||
        !password || !confirmPassword) {
      setError('Please complete all the required fields.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.')
      return
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError('Enter a valid 10-digit Indian mobile number.')
      return
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Password and confirm password do not match.')
      return
    }

    if (!acceptedTerms) {
      setError('Please accept the terms and conditions.')
      return
    }

    // Temporary frontend demonstration.
    // Actual registration and password hashing will be implemented
    // when the FastAPI backend is developed.
    navigate('/login')
  }

  return (
    <main className="min-h-screen bg-[#f5f8fc]">
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* LEFT VISUAL PANEL */}
        <section className="relative hidden overflow-hidden bg-[#10213d] px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">

          <div className="absolute -right-32 top-20 h-96 w-96 rounded-full border border-white/10" />
          <div className="absolute -right-16 top-36 h-64 w-64 rounded-full border border-white/10" />
          <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative z-10">
            <Logo light />
          </div>

          <div className="relative z-10 max-w-lg">

            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-400/10 px-4 py-2 text-sm text-blue-200">
              <ShieldCheck size={17} />
              Join the RoadGuard Community
            </div>

            <h1 className="text-4xl font-bold leading-tight xl:text-5xl">
              Be part of a
              <span className="block text-cyan-300">
                safer road future.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-8 text-slate-300">
              Create your account and explore intelligent road monitoring,
              GPS tracking and road safety information.
            </p>

            <div className="mt-12 space-y-4">

              {[
                {
                  icon: MapPin,
                  title: 'Location Awareness',
                  description: 'Access GPS-based location monitoring.',
                },
                {
                  icon: Activity,
                  title: 'Accident Insights',
                  description: 'Explore accident patterns and hotspots.',
                },
                {
                  icon: Shield,
                  title: 'Better Road Safety',
                  description: 'Stay informed and make safer journeys.',
                },
              ].map((item) => {
                const Icon = item.icon

                return (
                  <div
                    key={item.title}
                    className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.05] p-4"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/20 text-cyan-300">
                      <Icon size={22} />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs text-slate-400">
                        {item.description}
                      </p>
                    </div>
                  </div>
                )
              })}

            </div>
          </div>

          <p className="relative z-10 text-xs text-slate-400">
            © 2026 RoadGuard AI. Building safer roads through intelligence.
          </p>
        </section>

        {/* RIGHT REGISTRATION PANEL */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12">

          <div className="w-full max-w-md">

            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Logo />

              <Link
                to="/"
                className="flex items-center gap-1 text-sm font-medium text-slate-500"
              >
                <ChevronLeft size={17} />
                Home
              </Link>
            </div>

            <Link
              to="/"
              className="mb-8 hidden items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600 lg:inline-flex"
            >
              <ChevronLeft size={17} />
              Back to home
            </Link>

            <div>
              <div className="mb-4 flex h-13 w-13 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <ShieldCheck size={27} />
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-[#172b4d]">
                Create your account
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Register to get started with RoadGuard AI.
              </p>
            </div>

            <form onSubmit={handleRegister} className="mt-7 space-y-4">

              {/* FULL NAME */}
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Full name
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    autoComplete="email"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              {/* MOBILE */}
              <div>
                <label
                  htmlFor="mobile"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Mobile number
                </label>

                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="mobile"
                    name="mobile"
                    type="tel"
                    value={formData.mobile}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    autoComplete="tel-national"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* CONFIRM PASSWORD */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Confirm password
                </label>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* TERMS */}
              <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-sm leading-5 text-slate-600">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(event) => setAcceptedTerms(event.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 accent-blue-600"
                />

                <span>
                  I agree to the{' '}
                  <span className="font-semibold text-blue-600">
                    Terms and Conditions
                  </span>{' '}
                  and Privacy Policy.
                </span>
              </label>

              {/* ERROR MESSAGE */}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {error}
                </div>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
              >
                Create account
                <ArrowRight size={18} />
              </button>

            </form>

            <div className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-500">
              <CheckCircle2 size={17} className="text-green-600" />
              Your information will be handled securely.
            </div>

            <p className="mt-6 text-center text-sm text-slate-500">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-blue-600 hover:text-blue-700"
              >
                Sign in
              </Link>
            </p>

          </div>
        </section>
      </div>
    </main>
  )
}

export default RegisterPage
