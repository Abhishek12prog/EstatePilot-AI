import { Building2, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function AuthLayout({ children }) {
  return (
    <main className="min-h-screen grid lg:grid-cols-2 bg-white">
      <section className="hidden lg:flex relative bg-slate-900 text-white overflow-hidden items-end">

        <img
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600&auto=format&fit=crop"
          alt="Modern residential architecture"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/70 to-slate-900/20" />

        <div className="relative p-12 xl:p-16">

          <div className="inline-flex items-center gap-2 bg-white/15 border border-white/20 rounded-full px-4 py-2 text-sm text-white">
            <Sparkles size={16} />
            AI-Powered Real Estate
          </div>

          <h1 className="text-4xl xl:text-5xl font-bold leading-tight mt-6 text-white">
            Your next chapter
            <br />
            starts here.
          </h1>

          <p className="text-slate-200 mt-5 text-lg max-w-md">
            Discover properties, connect with owners and manage
            your real estate journey with confidence.
          </p>

          <div className="flex items-center gap-3 mt-8 text-white">
            <ShieldCheck size={22} />
            Human-controlled AI assistance
          </div>

        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-12 bg-white text-slate-900">

        <div className="w-full max-w-md">

          <Link to="/" className="inline-flex items-center gap-3 mb-8">

            <div className="bg-blue-600 text-white p-3 rounded-xl">
              <Building2 size={25} />
            </div>

            <span className="text-xl font-bold text-slate-900">
              EstatePilot <span className="text-blue-600">AI</span>
            </span>

          </Link>

          {children}

          <p className="text-xs text-slate-500 text-center mt-10">
            © 2026 EstatePilot AI
          </p>

        </div>

      </section>
    </main>
  )
}