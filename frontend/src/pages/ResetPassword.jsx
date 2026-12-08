import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2,
  LoaderCircle,
  ArrowLeft
} from 'lucide-react'

import AuthLayout from '../components/layout/AuthLayout'
import { supabase } from '../services/supabaseClient'

export default function ResetPassword() {

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleReset(e) {

    e.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }

    if (!supabase) {
      setError('Authentication is not configured.')
      return
    }

    setLoading(true)

    try {

      const { data, error: sessionError } =
        await supabase.auth.getSession()

      if (sessionError || !data.session) {
        throw new Error('Reset link is invalid or expired.')
      }

      const { error: updateError } =
        await supabase.auth.updateUser({ password })

      if (updateError) throw updateError

      await supabase.auth.signOut()

      setSuccess(true)

    } catch (err) {

      setError(err.message)

    } finally {

      setLoading(false)

    }
  }

  return (
    <AuthLayout>

      <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6">
        <LockKeyhole size={28} />
      </div>

      <h2 className="text-3xl font-bold text-slate-900">
        Reset your password
      </h2>

      <p className="text-slate-500 mt-3">
        Create a new password for your EstatePilot AI account.
      </p>

      {success ? (

        <div className="mt-8">

          <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 p-5 rounded-xl flex items-center gap-3">

            <CheckCircle2 size={25} />

            <span>
              Password updated successfully.
            </span>

          </div>

          <Link
            to="/login"
            className="block bg-blue-600 text-white text-center rounded-xl py-4 font-semibold mt-6"
          >
            Return to Login
          </Link>

        </div>

      ) : (

        <form onSubmit={handleReset} className="space-y-5 mt-7">

          {error && (

            <p
              role="alert"
              className="bg-red-50 text-red-800 border border-red-200 p-4 rounded-xl text-sm"
            >
              {error}
            </p>

          )}

          <div>

            <label
              htmlFor="new-password"
              className="block text-sm font-semibold text-slate-700 mb-2"
            >
              New password
            </label>

            <div className="relative">

              <input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter new password"
                minLength={8}
                required
                autoComplete="new-password"
                className="w-full border border-slate-300 rounded-xl p-4 pr-12 text-slate-900 bg-white"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-4 top-4 text-slate-600"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>

            </div>

          </div>

          <div>

            <label
              htmlFor="confirm-new-password"
              className="block text-sm font-semibold text-slate-700 mb-2"
            >
              Confirm new password
            </label>

            <input
              id="confirm-new-password"
              type={showPassword ? 'text' : 'password'}
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              placeholder="Confirm new password"
              required
              autoComplete="new-password"
              className="w-full border border-slate-300 rounded-xl p-4 text-slate-900 bg-white"
            />

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl p-4 font-semibold flex items-center justify-center gap-2"
          >

            {loading ? (

              <>
                <LoaderCircle size={20} className="animate-spin" />
                Updating...
              </>

            ) : 'Update Password'}

          </button>

        </form>

      )}

      <Link
        to="/login"
        className="flex items-center justify-center gap-2 text-blue-700 font-medium text-sm mt-7"
      >
        <ArrowLeft size={17} />
        Back to Login
      </Link>

    </AuthLayout>
  )
}