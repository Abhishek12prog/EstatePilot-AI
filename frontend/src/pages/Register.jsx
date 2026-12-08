
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
  Search,
  House,
  CheckCircle2
} from 'lucide-react'

import AuthLayout from '../components/layout/AuthLayout'
import { supabase } from '../services/supabaseClient'

export default function Register() {

  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleRegister = async (e) => {

    e.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Please enter your full name.')
      return
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {

      if (!supabase) {
        throw new Error('Authentication is not configured.')
      }

      const { data, error } = await supabase.auth.signUp({

        email: email.trim(),

        password,

        options: {
          data: {
            full_name: name.trim()
          },
          emailRedirectTo:
            `${window.location.origin}/login`
        }

      })

      if (error) throw error

      if (data.session) {

        sessionStorage.setItem(
          'estatepilot_workspace',
          'buyer'
        )

        navigate('/buyer', { replace: true })

      } else {

        setSuccess(true)

      }

    } catch (err) {

      setError(err.message || 'Registration failed.')

    } finally {

      setLoading(false)

    }
  }

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-600'

  const labelClass =
    'block text-sm font-semibold text-slate-700 mb-2'

  if (success) {

    return (

      <AuthLayout>

        <div className="max-w-md mx-auto text-center">

          <CheckCircle2
            size={65}
            className="text-emerald-600 mx-auto mb-5"
          />

          <h1 className="text-3xl font-bold text-slate-900">
            Check your email
          </h1>

          <p className="text-slate-500 mt-4">
            If registration was successful, a verification
            link will arrive at your email address.
          </p>

          <p className="text-slate-500 mt-3">
            Verify your email and sign in as either
            a Buyer or Seller.
          </p>

          <Link
            to="/login"
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 text-white px-6 py-3"
          >
            Go to Login
            <ArrowRight size={18} />
          </Link>

        </div>

      </AuthLayout>

    )
  }

  return (

    <AuthLayout>

      <div className="w-full max-w-md mx-auto">

        <h1 className="text-3xl font-bold text-slate-900">
          Create your account
        </h1>

        <p className="text-slate-500 mt-2 mb-6">
          Your complete real estate journey starts here.
        </p>

        <div className="grid grid-cols-2 gap-3 mb-6">

          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">

            <Search size={23} className="text-blue-600" />

            <p className="font-semibold text-slate-900 mt-2">
              Buy or Rent
            </p>

            <p className="text-xs text-slate-500 mt-1">
              Discover properties with AI.
            </p>

          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">

            <House size={23} className="text-emerald-600" />

            <p className="font-semibold text-slate-900 mt-2">
              Sell or Lease
            </p>

            <p className="text-xs text-slate-500 mt-1">
              Manage your property listings.
            </p>

          </div>

        </div>

        {error && (

          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>

        )}

        <form onSubmit={handleRegister} className="space-y-4">

          <div>

            <label htmlFor="name" className={labelClass}>
              Full name
            </label>

            <input
              id="name"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className={inputClass}
            />

          </div>

          <div>

            <label htmlFor="email" className={labelClass}>
              Email address
            </label>

            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className={inputClass}
            />

          </div>

          <div>

            <label htmlFor="password" className={labelClass}>
              Password
            </label>

            <div className="relative">

              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className={`${inputClass} pr-12`}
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

          <div>

            <label htmlFor="confirmPassword" className={labelClass}>
              Confirm password
            </label>

            <input
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              placeholder="Re-enter your password"
              className={inputClass}
            />

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white py-3.5 flex items-center justify-center gap-2 font-semibold"
          >

            {loading ? (
              <>
                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />
                Creating account...
              </>
            ) : (
              <>
                Create account
                <ArrowRight size={18} />
              </>
            )}

          </button>

        </form>

        <p className="text-center text-sm text-slate-500 mt-5">

          Already have an account?{' '}

          <Link
            to="/login"
            className="font-semibold text-blue-600"
          >
            Sign in
          </Link>

        </p>

        <div className="mt-5 flex gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4">

          <ShieldCheck
            size={23}
            className="text-blue-600 shrink-0"
          />

          <div>

            <p className="text-sm font-semibold text-slate-900">
              One account for everything
            </p>

            <p className="text-xs text-slate-500 mt-1">
              Switch between Buyer and Seller workspaces
              without creating another account.
            </p>

          </div>

        </div>

      </div>

    </AuthLayout>

  )
}
