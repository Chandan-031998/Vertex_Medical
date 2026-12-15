import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/http.js";
import { endpoints } from "../api/endpoints.js";
import { Card, CardBody, CardHeader } from "../components/ui/Card.jsx";
import { demoDashboardData } from "../demo/dashboardData.js";

const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";

function Icon({ d, className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

function StatCard({ title, value, icon, tone, progress = 74, caption }) {
  const tones = {
    brand: "from-brand-500 to-secondary-500",
    success: "from-success-500 to-emerald-400",
    warning: "from-warning-500 to-amber-400",
    danger: "from-danger-500 to-rose-400",
  };

  return (
    <div className="panel group relative overflow-hidden rounded-3xl p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl">
      <div className={`absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br ${tones[tone] || tones.brand} opacity-[0.08] blur-2xl transition group-hover:opacity-20`} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">{title}</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900">{value}</p>
          {caption ? <p className="mt-1 text-xs font-medium text-slate-400">{caption}</p> : null}
        </div>
        <div className={`rounded-2xl bg-gradient-to-r p-2.5 text-white shadow-glass ${tones[tone] || tones.brand}`}>{icon}</div>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full bg-gradient-to-r ${tones[tone] || tones.brand}`} style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

function QuickAction({ label, helper, icon, onClick, tone = "brand" }) {
  const tones = {
    brand: "from-brand-500/15 to-secondary-500/10 text-brand-700",
    success: "from-success-500/15 to-emerald-400/10 text-emerald-700",
    warning: "from-warning-500/15 to-amber-300/10 text-amber-700",
  };
  return (
    <button onClick={onClick} className="group flex min-w-[12rem] flex-1 items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-3 text-left transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-soft">
      <span className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${tones[tone] || tones.brand}`}>{icon}</span>
      <span>
        <span className="block text-sm font-bold text-slate-800">{label}</span>
        <span className="block text-xs text-slate-500">{helper}</span>
      </span>
      <span className="ml-auto text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500">→</span>
    </button>
  );
}

function MiniLineChart({ points }) {
  const width = 640;
  const height = 240;
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = Math.max(max - min, 1);
  const step = width / Math.max(points.length - 1, 1);

  const path = points
    .map((v, i) => {
      const x = i * step;
      const y = height - ((v - min) / range) * (height - 24) - 12;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  const area = `${path} L ${width} ${height} L 0 ${height} Z`;

  return (
    <div className="h-72 rounded-2xl border border-slate-100 bg-gradient-to-b from-indigo-50/60 to-cyan-50/40 p-4">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full">
        <defs>
          <linearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#lineFill)" />
        <path d={path} fill="none" stroke="#4F46E5" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function MiniBarChart({ rows }) {
  const max = Math.max(...rows.map((r) => r.value), 1);

  return (
    <div className="flex h-72 items-end gap-4 rounded-2xl border border-slate-100 bg-gradient-to-b from-cyan-50/50 to-white p-6">
      {rows.map((row) => {
        const h = Math.max(12, Math.round((row.value / max) * 88));
        return (
          <div key={row.label} className="flex flex-1 flex-col items-center gap-3">
            <div className="w-full rounded-t-xl bg-gradient-to-t from-brand-500 to-secondary-500" style={{ height: `${h}%` }} />
            <div className="text-center">
              <div className="text-xs font-medium text-slate-600">{row.label}</div>
              <div className="text-xs text-slate-400">{row.value}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (DEMO_MODE) return;
    api
      .get(endpoints.dashboard)
      .then((r) => setData(r.data))
      .catch(() => {});
  }, []);

  const hasOperationalData = Number(data?.today_sales_total || 0) > 0 || Number(data?.today_bills || 0) > 0;
  const displayData = hasOperationalData ? data : demoDashboardData;

  const salesSeries = useMemo(() => {
    const base = Number(displayData.today_sales_total || 0);
    return [
      Math.max(0, base * 0.62),
      Math.max(0, base * 0.74),
      Math.max(0, base * 0.68),
      Math.max(0, base * 0.79),
      Math.max(0, base * 0.84),
      Math.max(0, base * 0.95),
      Math.max(0, base),
    ];
  }, [displayData]);

  const inventorySeries = useMemo(
    () => [
      { label: "Healthy", value: Math.max(10, 120 - Number(displayData.low_stock_count || 0) * 2) },
      { label: "Low", value: Number(displayData.low_stock_count || 0) },
      { label: "Near Expiry", value: Number(displayData.near_expiry_count || 0) },
    ],
    [displayData],
  );

  const todayLabel = useMemo(() => new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(new Date()), []);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-7 text-white shadow-xl md:px-8">
        <div className="absolute inset-y-0 right-0 w-2/3 bg-[radial-gradient(circle_at_top_right,_rgba(6,182,212,0.42),_transparent_56%)]" />
        <div className="absolute bottom-0 right-1/4 h-32 w-32 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-cyan-100"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />Operations overview</div>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight md:text-4xl">Good morning, Vertex Admin</h1>
            <p className="mt-2 text-sm text-slate-300">{todayLabel} · Here is your pharmacy pulse at a glance.</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">Today&apos;s collection</div>
            <div className="mt-1 text-2xl font-bold">₹{Number(displayData.today_sales_total).toLocaleString("en-IN")}</div>
          </div>
        </div>
      </div>

      {!hasOperationalData ? <div className="rounded-xl border border-brand-100 bg-brand-50/70 px-3 py-2 text-xs font-medium text-brand-700">Showing browser-only demo values — no database data was created.</div> : null}

      <div className="flex flex-wrap gap-3">
        <QuickAction label="Create bill" helper="Open billing POS" tone="brand" onClick={() => navigate("/pos")} icon={<Icon d="M12 3v18M3 12h18" className="h-5 w-5" />} />
        <QuickAction label="Add medicine" helper="Update product catalog" tone="success" onClick={() => navigate("/medicines")} icon={<Icon d="M6.5 6.5 17.5 17.5M9 4a3 3 0 0 1 4.2 0l6.8 6.8a3 3 0 0 1 0 4.2l-1 1a3 3 0 0 1-4.2 0L8 9.2A3 3 0 0 1 8 5Z" className="h-5 w-5" />} />
        <QuickAction label="Review dues" helper={`${displayData.due_bills || 0} pending customer bills`} tone="warning" onClick={() => navigate("/invoices")} icon={<Icon d="M12 9v4m0 4h.01M10.3 4.9 2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 4.9a2 2 0 0 0-3.4 0Z" className="h-5 w-5" />} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Today's Sales"
          value={`₹${Number(displayData.today_sales_total).toFixed(2)}`}
          icon={<Icon d="M7 3h10l1 4-1 4 1 4-1 4H7l-1-4 1-4-1-4 1-4Z" />}
          tone="brand"
          progress={76}
          caption="Collection recorded today"
        />
        <StatCard
          title="Bills Today"
          value={displayData.today_bills}
          icon={<Icon d="M12 3v18M3 12h18" />}
          tone="success"
          progress={68}
          caption="Invoices issued today"
        />
        <StatCard
          title="Due Amount"
          value={`₹${Number(displayData.due_total).toFixed(2)}`}
          icon={<Icon d="M12 9v4m0 4h.01M10.3 4.9 2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 4.9a2 2 0 0 0-3.4 0Z" />}
          tone="warning"
          progress={52}
          caption={`${displayData.due_bills || 0} bills need follow-up`}
        />
        <StatCard
          title="Near Expiry"
          value={displayData.near_expiry_count}
          icon={<Icon d="M12 3l7 4v5c0 5-3.5 7.5-7 9-3.5-1.5-7-4-7-9V7l7-4Z" />}
          tone="danger"
          progress={44}
          caption="Review batches before sale"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Weekly Sales Trend" />
          <CardBody>
            <MiniLineChart points={salesSeries} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Inventory Snapshot" />
          <CardBody>
            <MiniBarChart rows={inventorySeries} />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
