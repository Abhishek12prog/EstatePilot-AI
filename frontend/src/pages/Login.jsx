
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Search,
  House,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
  ShieldCheck
} from 'lucide-react'

import AuthLayout from '../components/layout/AuthLayout'
import { supabase } from '../services/supabaseClient'

export default function Login() {
  const navigate = useNavigate()

  const [workspace, setWorkspace] = useState('buyer')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const workspaces = [
    {
      id: 'buyer',
      title: 'Buyer / Tenant',
      description: 'Find your ideal property',
      icon: Search
    },
    {
      id: 'owner',
      title: 'Seller / Owner',
      description: 'List and manage properties',
      icon: House
    }
  ]

  const handleLogin = async (e) => {
    e.preventDefault()

    setError('')
    setMessage('')
    setLoading(true)

    try {
      if (!supabase) {
        throw new Error('Authentication is not configured.')
      }

      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        })

      if (error) throw error

      if (!data.session) {
        throw new Error('Unable to establish a session.')
      }

      sessionStorage.setItem(
        'estatepilot_workspace',
        workspace
      )

      navigate(
        workspace === 'owner' ? '/owner' : '/buyer',
        { replace: true }
      )

    } catch (err) {
      setError(err.message || 'Unable to sign in.')
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async () => {
    setError('')
    setMessage('')

    if (!email.trim()) {
      setError('Enter your email address first.')
      return
    }

    try {
      if (!supabase) {
        throw new Error('Authentication is not configured.')
      }

      const { error } =
        await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo:
              `${window.location.origin}/reset-password`
          }
        )

      if (error) throw error

      setMessage(
        'If your account exists, a password reset link has been sent.'
      )

    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <AuthLayout>

      <div className="w-full max-w-md mx-auto">

        <div className="mb-8">

          <h1 className="text-3xl font-bold text-slate-900">
            Welcome back
          </h1>

          <p className="text-slate-500 mt-2">
            Sign in to your EstatePilot AI account.
          </p>

        </div>

        <form onSubmit={handleLogin} className="space-y-5">

          <div>

            <label className="block text-sm font-semibold text-slate-700 mb-3">
              Login as
            </label>

            <div className="grid grid-cols-2 gap-3">

              {workspaces.map((item) => {
                const Icon = item.icon
                const selected = workspace === item.id

                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setWorkspace(item.id)}
                    className={`relative rounded-xl border-2 p-4 text-left transition-all ${
                      selected
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-slate-200 bg-white hover:border-slate-400'
                    }`}
                  >

                    <Icon
                      size={25}
                      className={
                        selected
                          ? 'text-blue-600'
                          : 'text-slate-500'
                      }
                    />

                    {selected && (
                      <CheckCircle2
                        size={18}
                        className="absolute top-3 right-3 text-blue-600"
                      />
                    )}

                    <p className="font-semibold text-sm text-slate-900 mt-3">
                      {item.title}
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      {item.description}
                    </p>

                  </button>
                )
              })}

            </div>

          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {message && (
            <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700">
              {message}
            </div>
          )}

          <div>

            <label
              htmlFor="email"
              className="block text-sm font-semibold text-slate-700 mb-2"
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white text-slate-900 outline-none focus:border-blue-600"
            />

          </div>

          <div>

            <label
              htmlFor="password"
              className="block text-sm font-semibold text-slate-700 mb-2"
            >
              Password
            </label>

            <div className="relative">

              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 pr-12 bg-white text-slate-900 outline-none focus:border-blue-600"
              />

              <button
                type="button"
                aria-label={
                  showPassword ? 'Hide password' : 'Show password'
                }
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
              >
                {showPassword
                  ? <EyeOff size={20} />
                  : <Eye size={20} />}
              </button>

            </div>

          </div>

          <div className="flex justify-end">

            <button
              type="button"
              onClick={handleForgotPassword}
              className="text-sm font-medium text-blue-600 hover:text-blue-800"
            >
              Forgot password?
            </button>

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3.5 flex items-center justify-center gap-2 font-semibold"
          >

            {loading ? (
              <>
                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />
                Signing in...
              </>
            ) : (
              <>
                Sign in as {workspace === 'buyer' ? 'Buyer' : 'Seller'}
                <ArrowRight size={18} />
              </>
            )}

          </button>

        </form>

        <p className="text-center text-sm text-slate-500 mt-6">

          Don't have an account?{' '}

          <Link
            to="/register"
            className="font-semibold text-blue-600"
          >
            Create account
          </Link>

        </p>

        <div className="mt-7 rounded-xl bg-slate-50 border border-slate-200 p-4 flex gap-3">

          <ShieldCheck
            size={23}
            className="text-blue-600 shrink-0"
          />

          <div>

            <p className="text-sm font-semibold text-slate-900">
              One account. Two workspaces.
            </p>

            <p className="text-xs text-slate-500 mt-1">
              Use the same email and password to buy,
              rent, sell or manage properties.
            </p>

          </div>

        </div>

      </div>

    
      <div className="mx-auto mt-5 w-full max-w-md px-6 pb-6">
        <a
          href="/admin/login"
          className="block rounded-xl border border-slate-300 bg-slate-50 p-4 text-center transition hover:border-blue-600 hover:bg-blue-50"
        >
          <p className="font-semibold text-slate-900">
            Administrator Login
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Manage and monitor EstatePilot AI
          </p>
        </a>
      </div>

</AuthLayout>
  )
}
