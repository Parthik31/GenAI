import React, { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { Loader2, Briefcase } from "lucide-react";

const Login = () => {
    const { loading, handleLogin } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        await handleLogin({ email, password });
        navigate("/home");
    };

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-950">
                <Loader2 className="h-10 w-10 animate-spin text-indigo-300" />
            </main>
        );
    }

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4">
            <div className="pointer-events-none absolute -top-20 left-0 h-72 w-72 rounded-full bg-indigo-500/12 blur-3xl" />
            <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-sky-500/12 blur-3xl" />

            <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/75 p-8 backdrop-blur-xl">
                <div className="mb-7 flex items-center gap-3">
                    <div className="rounded-xl bg-gradient-to-r from-indigo-500 to-sky-500 p-2.5 text-slate-950"><Briefcase className="h-5 w-5" /></div>
                    <h1 className="text-2xl font-bold text-white">intervue.ai</h1>
                </div>

                <h2 className="text-xl font-bold text-white">Welcome back</h2>
                <p className="mt-1 text-sm text-slate-400">Sign in to continue building your interview strategy.</p>

                <form onSubmit={handleSubmit} autoComplete="off" className="mt-6 space-y-4">
                    <div>
                        <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Email</label>
                        <input
                            name="login_email_input"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onFocus={(e) => e.target.removeAttribute("readonly")}
                            readOnly
                            type="email"
                            autoComplete="off"
                            required
                            className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 outline-none focus:border-indigo-300/50"
                            placeholder="you@example.com"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Password</label>
                        <input
                            name="login_password_input"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onFocus={(e) => e.target.removeAttribute("readonly")}
                            readOnly
                            type="password"
                            autoComplete="new-password"
                            required
                            className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 outline-none focus:border-indigo-300/50"
                            placeholder="Enter password"
                        />
                    </div>
                    <button className="mt-2 w-full rounded-xl bg-gradient-to-r from-indigo-500 to-sky-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:from-indigo-400 hover:to-sky-400">
                        Sign In
                    </button>
                </form>

                <p className="mt-5 text-sm text-slate-400">
                    New here? <Link to="/register" className="font-semibold text-indigo-300 hover:text-sky-200">Create account</Link>
                </p>
            </div>
        </main>
    );
};

export default Login;
