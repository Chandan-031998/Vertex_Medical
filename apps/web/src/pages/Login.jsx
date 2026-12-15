import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Input from "../components/ui/Input.jsx";
import Button from "../components/ui/Button.jsx";
import { useAuth } from "../auth/AuthProvider.jsx";
import backgroundImage from "../assets/login-operations-background.png";

export default function Login() {
  const [email, setEmail] = useState("admin@vertex.com");
  const [password, setPassword] = useState("Admin@123");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const auth = useAuth();
  const nav = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setErr("");
    setLoading(true);
    try {
      await auth.login(email, password);
      nav("/onboarding", { replace: true });
    } catch (error) {
      setErr(error?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-6" style={{ backgroundImage: `url(${backgroundImage})`, backgroundSize: "cover", backgroundPosition: "center" }}>
      <div className="absolute inset-0 bg-slate-950/35" />
      <div className="relative w-full max-w-md rounded-3xl border border-white/60 bg-white/95 p-7 shadow-2xl sm:p-8">
        <div className="text-center">
          <div className="text-2xl font-extrabold text-slate-900">Vertex Medical</div>
          <p className="mt-2 text-sm leading-6 text-slate-500">Pharmacy management, made clear and simple.</p>
        </div>

        <div className="mt-7 border-t border-slate-100 pt-6">
          <div className="text-xl font-bold text-slate-900">Welcome back</div>
          <p className="mt-1 text-sm text-slate-500">Sign in to continue to your dashboard.</p>
        </div>

        {err ? <div className="mt-5 rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{err}</div> : null}

        <form className="mt-6 space-y-4" onSubmit={submit}>
          <Input required type="email" autoComplete="email" label="Email address" value={email} onChange={(event) => setEmail(event.target.value)} />
          <Input required type="password" autoComplete="current-password" label="Password" value={password} onChange={(event) => setPassword(event.target.value)} />
          <Button className="w-full !py-3" disabled={loading}>{loading ? "Signing in..." : "Sign in to dashboard"}</Button>
        </form>

        <div className="mt-6 rounded-2xl bg-brand-50 px-3 py-3 text-xs leading-5 text-slate-600"><span className="font-semibold text-brand-700">Demo access: </span>admin@vertex.com / Admin@123</div>
      </div>
    </div>
  );
}
