// src/pages/Reports.jsx
import { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { canViewInvoice } from "../utils/rolePermissions";

const CAT_COLORS = [
  { bar: "#6366f1", bg: "bg-indigo-50", text: "text-indigo-600", dot: "bg-indigo-500" },
  { bar: "#8b5cf6", bg: "bg-violet-50", text: "text-violet-600", dot: "bg-violet-500" },
  { bar: "#10b981", bg: "bg-emerald-50", text: "text-emerald-600", dot: "bg-emerald-500" },
  { bar: "#f59e0b", bg: "bg-amber-50", text: "text-amber-600", dot: "bg-amber-500" },
  { bar: "#ef4444", bg: "bg-red-50", text: "text-red-600", dot: "bg-red-500" },
  { bar: "#06b6d4", bg: "bg-cyan-50", text: "text-cyan-600", dot: "bg-cyan-500" },
  { bar: "#ec4899", bg: "bg-pink-50", text: "text-pink-600", dot: "bg-pink-500" },
  { bar: "#14b8a6", bg: "bg-teal-50", text: "text-teal-600", dot: "bg-teal-500" },
  { bar: "#f97316", bg: "bg-orange-50", text: "text-orange-600", dot: "bg-orange-500" },
  { bar: "#84cc16", bg: "bg-lime-50", text: "text-lime-600", dot: "bg-lime-500" },
  { bar: "#a855f7", bg: "bg-purple-50", text: "text-purple-600", dot: "bg-purple-500" },
  { bar: "#64748b", bg: "bg-slate-50", text: "text-slate-600", dot: "bg-slate-500" },
];

function formatINR(n) { return `₹${(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 0 })}`; }
function getMonth(d) { return new Date(d).toLocaleDateString("en-IN", { month: "short", year: "2-digit" }); }

export default function Reports() {
  const { customers, products, invoices } = useAppContext();
  const { user } = useAuth();
  const [tab, setTab] = useState("overview");

  // Filter invoices so Sales only sees what they are permitted to view
  const viewableInvoices = invoices.filter(inv => canViewInvoice(user, inv));

  // ── Computed Data ──
  const totalRev = viewableInvoices.reduce((s, inv) => s + (inv.grandTotal || 0), 0);
  const avgInvoice = viewableInvoices.length ? totalRev / viewableInvoices.length : 0;
  const paidInvoices = viewableInvoices.filter(i => i.status === "CONFIRMED").length;
  const draftInvoices = viewableInvoices.filter(i => i.status === "DRAFT").length;
  const cancelledInvoices = viewableInvoices.filter(i => i.status === "CANCELLED").length;

  // Category breakdown
  const categoryMap = products.reduce((acc, p) => {
    const c = p.category || "Other";
    acc[c] = (acc[c] || 0) + 1;
    return acc;
  }, {});
  const catEntries = Object.entries(categoryMap).sort((a, b) => b[1] - a[1]);
  const maxCatCount = Math.max(...catEntries.map(e => e[1]), 1);

  // Price stats
  const avgPrice = products.length ? products.reduce((s, p) => s + (p.price || 0), 0) / products.length : 0;
  const mostExpensive = [...products].sort((a, b) => (b.price || 0) - (a.price || 0))[0];
  const cheapest = [...products].sort((a, b) => (a.price || 0) - (b.price || 0))[0];

  // Top customers by revenue
  const custRevMap = {};
  viewableInvoices.forEach(inv => {
    const cId = inv.customerId || inv.client?.id;
    if (cId) custRevMap[cId] = (custRevMap[cId] || 0) + (inv.grandTotal || 0);
  });
  const topCusts = Object.entries(custRevMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, rev]) => {
      const c = customers.find(cx => cx.id === id);
      return { name: c?.name || "Unknown", rev, id };
    });
  const maxCustRev = Math.max(...topCusts.map(c => c.rev), 1);

  // Monthly revenue
  const monthRevMap = {};
  viewableInvoices.forEach(inv => {
    const m = getMonth(inv.date || inv.createdAt);
    monthRevMap[m] = (monthRevMap[m] || 0) + (inv.grandTotal || 0);
  });
  const monthEntries = Object.entries(monthRevMap);
  const maxMonthRev = Math.max(...monthEntries.map(e => e[1]), 1);

  // Unit distribution
  const unitMap = products.reduce((acc, p) => {
    const u = p.unit || "Other";
    acc[u] = (acc[u] || 0) + 1;
    return acc;
  }, {});
  const unitEntries = Object.entries(unitMap).sort((a, b) => b[1] - a[1]);

  // Top 10 products by price
  const top10 = [...products].sort((a, b) => (b.price || 0) - (a.price || 0)).slice(0, 10);

  const TABS = [
    { key: "overview", label: "Overview" },
    { key: "products", label: "Products" },
    { key: "customers", label: "Customers" },
  ];

  return (
    <div className="min-h-screen p-5 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Reports Overview</h1>
          <p className="text-[13px] text-gray-400 mt-0.5">{viewableInvoices.length} total operations tracked</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            {TABS.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`px-4 py-2 text-xs font-semibold transition-colors ${tab === t.key ? "bg-indigo-600 text-white" : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ OVERVIEW TAB ═══ */}
      {tab === "overview" && (
        <div className="space-y-5 animate-fade-in">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Revenue", value: formatINR(totalRev), sub: `${invoices.length} invoices`, icon: "₹", ibg: "bg-indigo-50 text-indigo-500" },
              { label: "Avg Invoice", value: formatINR(avgInvoice), sub: `per invoice`, icon: "◎", ibg: "bg-violet-50 text-violet-500" },
              { label: "Products", value: products.length, sub: `${catEntries.length} categories`, icon: "▣", ibg: "bg-emerald-50 text-emerald-500" },
              { label: "Customers", value: customers.length, sub: `registered`, icon: "◉", ibg: "bg-amber-50 text-amber-500" },
            ].map(kpi => (
              <div key={kpi.label} className="bg-white rounded-2xl p-5 border border-gray-100/80 shadow-sm card-lift">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">{kpi.label}</span>
                  <span className={`w-9 h-9 rounded-xl ${kpi.ibg} flex items-center justify-center text-sm font-bold`}>{kpi.icon}</span>
                </div>
                <div className="text-2xl font-bold text-gray-900">{kpi.value}</div>
                <div className="text-xs text-gray-400 mt-1">{kpi.sub}</div>
              </div>
            ))}
          </div>

          {/* Invoice Status Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: "Paid / Confirmed", count: paidInvoices, pctColor: "text-emerald-600", barColor: "bg-emerald-500", pct: invoices.length ? Math.round(paidInvoices / invoices.length * 100) : 0 },
              { label: "Draft", count: draftInvoices, pctColor: "text-amber-600", barColor: "bg-amber-500", pct: invoices.length ? Math.round(draftInvoices / invoices.length * 100) : 0 },
              { label: "Cancelled", count: cancelledInvoices, pctColor: "text-red-600", barColor: "bg-red-500", pct: invoices.length ? Math.round(cancelledInvoices / invoices.length * 100) : 0 },
            ].map(s => (
              <div key={s.label} className="bg-white rounded-2xl p-5 border border-gray-100/80 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-400">{s.label}</span>
                  <span className={`text-xs font-bold ${s.pctColor}`}>{s.pct}%</span>
                </div>
                <div className="text-xl font-bold text-gray-900">{s.count}</div>
                <div className="h-1.5 bg-gray-100 rounded-full mt-3 overflow-hidden">
                  <div className={`h-full ${s.barColor} rounded-full transition-all duration-700`} style={{ width: `${s.pct || 2}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Revenue + Top Customers */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Monthly Revenue */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100/80 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-800 mb-1">Monthly Revenue</h3>
              <p className="text-xs text-gray-400 mb-5">Revenue breakdown by month</p>
              {monthEntries.length === 0 ? (
                <div className="flex items-center justify-center py-12 text-gray-300 text-sm">Create invoices to see revenue data</div>
              ) : (
                <div className="space-y-3">
                  {monthEntries.map(([m, rev], i) => (
                    <div key={m}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-medium text-gray-700">{m}</span>
                        <span className="text-xs font-semibold text-gray-500">{formatINR(rev)}</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(rev / maxMonthRev) * 100}%`, background: `linear-gradient(90deg, #6366f1, #818cf8)` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Top Customers */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100/80 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-800 mb-1">Top Customers by Revenue</h3>
              <p className="text-xs text-gray-400 mb-5">Based on invoice totals</p>
              {topCusts.length === 0 ? (
                <div className="flex items-center justify-center py-12 text-gray-300 text-sm">No customer revenue data yet</div>
              ) : (
                <div className="space-y-3">
                  {topCusts.map((c, i) => (
                    <div key={c.id} className="flex items-center gap-3">
                      <span className="text-[11px] font-bold text-gray-300 w-4">{i + 1}</span>
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                        {c.name[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-800 truncate">{c.name}</div>
                        <div className="h-1.5 bg-gray-100 rounded-full mt-1.5 overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${(c.rev / maxCustRev) * 100}%`, background: `linear-gradient(90deg, #8b5cf6, #a78bfa)` }} />
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-gray-700 flex-shrink-0">{formatINR(c.rev)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══ PRODUCTS TAB ═══ */}
      {tab === "products" && (
        <div className="space-y-5 animate-fade-in">
          {/* Price Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: "Most Expensive", product: mostExpensive, cls: "bg-emerald-50 border-emerald-100", tc: "text-emerald-600" },
              { label: "Most Affordable", product: cheapest, cls: "bg-blue-50 border-blue-100", tc: "text-blue-600" },
              { label: "Average Price", product: null, cls: "bg-violet-50 border-violet-100", tc: "text-violet-600" },
            ].map(s => (
              <div key={s.label} className={`${s.cls} rounded-2xl p-5 border`}>
                <div className={`text-[10px] font-bold ${s.tc} uppercase tracking-wider mb-2`}>{s.label}</div>
                {s.product ? (
                  <>
                    <div className="text-sm font-semibold text-gray-800">{s.product.name}</div>
                    <div className="text-xs text-gray-400 mb-2">{s.product.category} · {s.product.unit}</div>
                    <div className={`text-xl font-bold ${s.tc}`}>{formatINR(s.product.price)}</div>
                  </>
                ) : (
                  <>
                    <div className="text-sm font-semibold text-gray-800">Across all products</div>
                    <div className="text-xs text-gray-400 mb-2">{products.length} items</div>
                    <div className={`text-xl font-bold ${s.tc}`}>{formatINR(avgPrice)}</div>
                  </>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Category Distribution */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100/80 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-800 mb-1">Products by Category</h3>
              <p className="text-xs text-gray-400 mb-5">{catEntries.length} categories · {products.length} products</p>
              <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
                {catEntries.map(([cat, count], i) => {
                  const c = CAT_COLORS[i % CAT_COLORS.length];
                  return (
                    <div key={cat}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${c.dot}`} />
                          <span className="text-sm font-medium text-gray-700">{cat}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[11px] font-medium ${c.text} ${c.bg} px-2 py-0.5 rounded-full`}>{count} items</span>
                          <span className="text-[11px] text-gray-400">{Math.round(count / products.length * 100)}%</span>
                        </div>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(count / maxCatCount) * 100}%`, background: c.bar }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top 10 Products */}
            <div className="bg-white rounded-2xl border border-gray-100/80 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-50">
                <h3 className="text-sm font-semibold text-gray-800">Top 10 Products by Price</h3>
                <p className="text-xs text-gray-400 mt-0.5">Highest value items in catalog</p>
              </div>
              <div className="divide-y divide-gray-50">
                {top10.map((p, i) => (
                  <div key={p.id} className="px-5 py-3 flex items-center gap-3 table-row-hover">
                    <span className="text-[11px] font-bold text-gray-300 w-5">{i + 1}</span>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: CAT_COLORS[i % CAT_COLORS.length].bar }}>
                      {p.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-800 truncate">{p.name}</div>
                      <div className="text-[11px] text-gray-400">{p.category} · {p.unit}</div>
                    </div>
                    <span className="text-sm font-bold text-gray-800">{formatINR(p.price)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Unit Distribution */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100/80 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-800 mb-1">Unit Distribution</h3>
            <p className="text-xs text-gray-400 mb-4">How products are measured</p>
            <div className="flex flex-wrap gap-3">
              {unitEntries.map(([unit, count], i) => {
                const c = CAT_COLORS[i % CAT_COLORS.length];
                return (
                  <div key={unit} className={`${c.bg} ${c.text} px-4 py-2.5 rounded-xl border flex items-center gap-2.5`} style={{ borderColor: `${c.bar}20` }}>
                    <span className={`w-2 h-2 rounded-full ${c.dot}`} />
                    <span className="text-sm font-medium">{unit}</span>
                    <span className="text-xs opacity-60 font-semibold">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ═══ CUSTOMERS TAB ═══ */}
      {tab === "customers" && (
        <div className="space-y-5 animate-fade-in">
          {/* Customer KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Customers", value: customers.length, sub: "registered", color: "indigo" },
              { label: "With Invoices", value: Object.keys(custRevMap).length, sub: "active buyers", color: "emerald" },
              { label: "Without Invoices", value: customers.length - Object.keys(custRevMap).length, sub: "no activity", color: "amber" },
              { label: "Total Billed", value: formatINR(totalRev), sub: "all customers", color: "violet" },
            ].map(kpi => (
              <div key={kpi.label} className="bg-white rounded-2xl p-5 border border-gray-100/80 shadow-sm card-lift">
                <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">{kpi.label}</span>
                <div className="text-2xl font-bold text-gray-900 mt-2">{kpi.value}</div>
                <div className="text-xs text-gray-400 mt-1">{kpi.sub}</div>
              </div>
            ))}
          </div>

          {/* Customer Table */}
          <div className="bg-white rounded-2xl border border-gray-100/80 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50">
              <h3 className="text-sm font-semibold text-gray-800">All Customers</h3>
              <p className="text-xs text-gray-400 mt-0.5">{customers.length} registered clients</p>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50/60">
                  {["#", "Customer", "Phone", "GST No.", "Revenue", "Invoices"].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {customers.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-12 text-center text-gray-300 text-sm">No customers yet</td></tr>
                ) : customers.map((c, i) => {
                  const rev = custRevMap[c.id] || 0;
                  const invCount = invoices.filter(inv => (inv.customerId || inv.client?.id) === c.id).length;
                  return (
                    <tr key={c.id} className="table-row-hover">
                      <td className="px-5 py-3.5 text-gray-400 text-xs">{i + 1}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                            {(c.name || "?")[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium text-gray-800">{c.name}</div>
                            <div className="text-[11px] text-gray-400">{c.email || "—"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-gray-500 text-xs">{c.phone || "—"}</td>
                      <td className="px-5 py-3.5 text-gray-400 font-mono text-[11px]">{c.gst || "—"}</td>
                      <td className="px-5 py-3.5 font-semibold text-gray-800">{rev > 0 ? formatINR(rev) : "—"}</td>
                      <td className="px-5 py-3.5">
                        {invCount > 0
                          ? <span className="bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full text-[11px] font-medium">{invCount} invoice{invCount > 1 ? "s" : ""}</span>
                          : <span className="text-gray-300 text-xs">None</span>
                        }
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}