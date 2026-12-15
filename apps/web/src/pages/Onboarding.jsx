import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/http.js";
import { endpoints } from "../api/endpoints.js";
import Input from "../components/ui/Input.jsx";
import Button from "../components/ui/Button.jsx";

export default function Onboarding() {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api.post(endpoints.authOnboarding, form);
      nav("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to submit your information");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white shadow-sm p-6">
        <h1 className="text-2xl font-extrabold text-slate-900">Welcome to Vertex Medical Manager</h1>
        <p className="mt-1 text-sm text-slate-500">Please provide your details before continuing to the dashboard.</p>
        {error ? <div className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div> : null}
        <form className="mt-5 space-y-3" onSubmit={submit}>
          <Input required label="Name" value={form.name} onChange={(e) => setForm((v) => ({ ...v, name: e.target.value }))} />
          <Input required type="email" label="Email" value={form.email} onChange={(e) => setForm((v) => ({ ...v, email: e.target.value }))} />
          <Input required type="tel" label="Phone number" value={form.phone} onChange={(e) => setForm((v) => ({ ...v, phone: e.target.value }))} />
          <label className="block">
            <div className="mb-1 text-sm font-medium text-slate-700">Address</div>
            <textarea required rows="4" value={form.address} onChange={(e) => setForm((v) => ({ ...v, address: e.target.value }))} className="w-full rounded-2xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5 text-sm outline-none focus:border-brand-300 focus:ring-4 focus:ring-brand-100" />
          </label>
          <Button className="w-full" disabled={saving}>{saving ? "Submitting..." : "Submit and continue"}</Button>
        </form>
      </div>
    </div>
  );
}
