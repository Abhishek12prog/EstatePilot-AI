import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
    ShieldCheck,
    LockKeyhole,
    Mail,
    Loader2,
    AlertCircle
} from "lucide-react";

import { supabase } from "../services/supabaseClient";
import api from "../services/api";

export default function AdminLogin() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function login(event) {

        event.preventDefault();
        setLoading(true);
        setError("");

        try {

            const { error: authError } =
                await supabase.auth.signInWithPassword({
                    email,
                    password
                });

            if (authError) throw authError;

            await api.get("/admin/overview");

            navigate("/admin", { replace: true });

        } catch (err) {

            await supabase.auth.signOut();

            setError(
                err.response?.data?.detail
                    ? JSON.stringify(err.response.data.detail)
                    : err.message || "Admin login failed."
            );

        } finally {

            setLoading(false);

        }
    }

    return (

        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">

            <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white">
                    <ShieldCheck size={34} />
                </div>

                <h1 className="mt-6 text-center text-3xl font-bold text-slate-900">
                    EstatePilot AI
                </h1>

                <p className="mt-2 text-center text-slate-500">
                    Secure Administrator Login
                </p>

                {error && (
                    <div className="mt-5 flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        <AlertCircle size={20} />
                        {error}
                    </div>
                )}

                <form onSubmit={login} className="mt-8 space-y-5">

                    <div>
                        <label className="text-sm font-semibold">
                            Admin email
                        </label>

                        <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 px-4">
                            <Mail size={19} className="text-slate-400" />

                            <input
                                type="email"
                                required
                                autoComplete="username"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="Administrator email"
                                className="w-full bg-transparent py-4 outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-sm font-semibold">
                            Password
                        </label>

                        <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 px-4">
                            <LockKeyhole size={19} className="text-slate-400" />

                            <input
                                type="password"
                                required
                                autoComplete="current-password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="Enter password"
                                className="w-full bg-transparent py-4 outline-none"
                            />
                        </div>
                    </div>

                    <button
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {loading && (
                            <Loader2 size={20} className="animate-spin" />
                        )}

                        {loading ? "Verifying access..." : "Sign in as Admin"}
                    </button>

                </form>

                <div className="mt-6 rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
                    Restricted to authorized EstatePilot administrators.
                </div>

                <Link
                    to="/"
                    className="mt-5 block text-center text-sm text-blue-600"
                >
                    Back to EstatePilot
                </Link>

            </div>

        </div>
    );
}
