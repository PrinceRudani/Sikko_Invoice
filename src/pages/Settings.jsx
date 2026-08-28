import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { COMPANY_DETAILS, MOCK_INVOICES } from "../data/mockData";
import { ROLE_LABELS, ROLES } from "../utils/rolePermissions";

export default function Settings() {
  const { user, logout, getRoleLabel } = useAuth();
  const [activeTab, setActiveTab] = useState("account");
  const [company, setCompany] = useState(COMPANY_DETAILS);
  const [userProfile, setUserProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "+91 ",
    department: user?.department || "Sales",
  });
  const [notifications, setNotifications] = useState({
    invoiceCreated: true,
    paymentReceived: true,
    dueReminders: true,
    reminderDays: 3,
    lowStock: true,
  });
  const [saved, setSaved] = useState(false);

  const roleLabel = getRoleLabel?.() || ROLE_LABELS?.[user?.role] || "User";
  const invoiceCount = MOCK_INVOICES.length;
  const confirmedInvoiceCount = MOCK_INVOICES.filter((invoice) => invoice.status === "CONFIRMED").length;
  const isAdminUser = user?.role === ROLES.ADMIN || user?.role === ROLES.SUPER_ADMIN;
  const isAccountant = user?.role === ROLES.ACCOUNTANT;

  const tabs = useMemo(() => {
    if (isAdminUser) {
      return [
        { id: "account", label: "Account" },
        { id: "company", label: "Company" },
        { id: "bank", label: "Bank Account" },
        { id: "business", label: "Business" },
        { id: "notifications", label: "Notifications" },
        { id: "security", label: "Security" },
      ];
    }
    if (isAccountant) {
      return [
        { id: "account", label: "Account" },
        { id: "bank", label: "Bank Account" },
      ];
    }
    return [{ id: "account", label: "Account" }];
  }, [isAdminUser, isAccountant]);

  useEffect(() => {
    if (!tabs.some((tab) => tab.id === activeTab)) {
      setActiveTab("account");
    }
  }, [tabs, activeTab]);

  const shellClass = "relative min-h-screen bg-white px-5 py-5 md:px-8 md:py-8";
  const headerBadgeClass = "inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-600 uppercase tracking-wider mb-2";
  const pageTitleClass = "text-2xl font-bold text-gray-900 tracking-tight";
  const pageSubtextClass = "text-[13px] text-gray-400 mt-0.5";
  const panelClass = "rounded-2xl border border-gray-100/80 bg-white shadow-sm overflow-hidden";
  const labelClass = "mb-1.5 block text-[11px] font-medium text-gray-400 uppercase tracking-wider";
  const inputClass = "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none transition focus:ring-2 focus:ring-indigo-100";
  const textareaClass = `${inputClass} min-h-[100px] resize-y`;
  const buttonPrimary = "inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition-all duration-200 hover:bg-indigo-700 hover:shadow-indigo-200 active:scale-95";

  const handleSave = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className={shellClass}>
      <div className="relative z-10 mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-2">
          <div>
            <h1 className={pageTitleClass}>Workspace Settings</h1>
            <p className={pageSubtextClass}>
              {isAdminUser
                ? "Manage profile, company, notifications, and security from one clean panel."
                : "Manage your personal account details from one clean panel."}
            </p>
          </div>
          <div className="hidden md:flex items-center gap-3 p-3 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold">
               {(user?.name || "U")[0]?.toUpperCase()}
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Signed in as</p>
              <p className="text-sm font-bold text-slate-900 leading-tight">{user?.name || "User"}</p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className={panelClass + " p-5"}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Current User</p>
              <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              </div>
            </div>
            <p className="text-lg font-black text-slate-900">{userProfile.name || user?.name || "User"}</p>
            <p className="text-[11px] font-bold text-indigo-600 uppercase tracking-widest mt-1">{roleLabel}</p>
          </div>
          <div className={panelClass + " p-5"}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Workspace</p>
              <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
              </div>
            </div>
            <p className="text-lg font-black text-slate-900">{company.name || COMPANY_DETAILS.name}</p>
            <p className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest mt-1">{COMPANY_DETAILS.industry}</p>
          </div>
          <div className={panelClass + " p-5"}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Business Activity</p>
              <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
              </div>
            </div>
            <p className="text-lg font-black text-slate-900">{invoiceCount} Invoices</p>
            <p className="text-[11px] font-bold text-amber-600 uppercase tracking-widest mt-1">{confirmedInvoiceCount} Confirmed</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="settings-tabs-shell">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`settings-tab-btn flex-shrink-0 ${
                  activeTab === tab.id ? "settings-tab-btn-active" : "settings-tab-btn-idle"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === "account" && (
        <div className={panelClass + " animate-fade-in"}>
            <div className="border-b border-slate-100 bg-white px-6 py-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Personal Account</h2>
                <p className="text-[13px] text-slate-500">Keep your profile details clean and current.</p>
              </div>
              <button onClick={logout} className="inline-flex items-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-600 transition-all hover:bg-rose-100 hover:text-rose-700">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                Logout Account
              </button>
            </div>

            <div className="p-6 md:p-8 space-y-5">
              <div className="settings-summary-bar">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-700 text-xl font-black text-white shadow-sm">
                    {(userProfile.name || user?.name || "U")[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{userProfile.name || user?.name || "User"}</p>
                    <p className="mt-1 inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-600">{roleLabel}</p>
                  </div>
                </div>
                <div className="settings-summary-chips">
                  <span className="settings-summary-chip">{userProfile.email || "No email"}</span>
                  <span className="settings-summary-chip">{userProfile.department || "Accounts"}</span>
                </div>
              </div>

              <div className="settings-form-card">
                <div className="mb-5 border-b border-slate-100 pb-4">
                  <h3 className="text-sm font-bold text-slate-900">Profile Details</h3>
                  <p className="mt-1 text-xs text-slate-500">Update your identity and contact information.</p>
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className={labelClass}>Full name</label>
                    <input className={inputClass} value={userProfile.name} onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelClass}>Email (Read-only)</label>
                    <input className={inputClass + " bg-slate-50/50 text-slate-400 cursor-not-allowed"} value={userProfile.email} disabled />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelClass}>Phone number</label>
                    <input className={inputClass} value={userProfile.phone} onChange={(e) => setUserProfile({ ...userProfile, phone: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelClass}>Department</label>
                    <input className={inputClass} value={userProfile.department} onChange={(e) => setUserProfile({ ...userProfile, department: e.target.value })} />
                  </div>
                </div>
                <div className="pt-6 flex items-center justify-end">
                  <button onClick={handleSave} className={buttonPrimary}>
                    {saved ? "✓ Details Saved" : "Save Profile Details"}
                  </button>
                </div>
              </div>
            </div>
        </div>
        )}

        {activeTab === "company" && isAdminUser && (
          <div className={panelClass + " animate-fade-in"}>
            <div className="border-b border-slate-50 bg-slate-50/30 px-6 py-5">
              <h2 className="text-lg font-bold text-slate-900">Company Information</h2>
              <p className="text-[13px] text-slate-400 font-medium">Global settings for your logistics organization.</p>
            </div>
            <div className="p-6 md:p-8 space-y-8">
              <div className="grid gap-6 md:grid-cols-2">
                {[
                  ["Company name", "name"],
                  ["Industry Type", "industry"],
                  ["Official Website", "website"],
                  ["Support Email", "email"],
                  ["GST Registration", "gstNo"],
                  ["PAN Registration", "panNo"],
                ].map(([label, key]) => (
                  <div key={key} className="space-y-1.5">
                    <label className={labelClass}>{label}</label>
                    <input className={inputClass} value={company[key] || ""} onChange={(e) => setCompany({ ...company, [key]: e.target.value })} />
                  </div>
                ))}
                <div className="md:col-span-2 space-y-1.5">
                  <label className={labelClass}>Registered Address</label>
                  <textarea className={textareaClass} value={company.address || ""} onChange={(e) => setCompany({ ...company, address: e.target.value })} />
                </div>
              </div>
              <button onClick={handleSave} className={buttonPrimary}>{saved ? "✓ Company Saved" : "Save Company Profile"}</button>
            </div>
          </div>
        )}

        {/* ── Bank Account Tab (Admin & Accountant) ── */}
        {activeTab === "bank" && (isAdminUser || isAccountant) && (
          <div className={panelClass + " animate-fade-in"}>
            <div className="border-b border-slate-50 bg-slate-50/30 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-50">
                  <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Company Bank Account</h2>
                  <p className="text-[13px] text-slate-400 font-medium">Manage company bank details for invoice payment information.</p>
                </div>
              </div>
            </div>
            <div className="p-6 md:p-8 space-y-8">
              {/* Bank Summary Card */}
              <div className="flex flex-col sm:flex-row items-start gap-5 p-5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-md flex-shrink-0">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-emerald-900">{company.bankName || "No Bank Configured"}</p>
                  <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">A/C: {company.bankAccountNo || "—"} · IFSC: {company.bankIfsc || "—"}</p>
                  <p className="text-[11px] text-emerald-500 mt-0.5">{company.bankBranch || "—"} · {company.bankAccountType || "—"} Account</p>
                </div>
              </div>

              {/* Bank Form */}
              <div className="settings-form-card">
                <div className="mb-5 border-b border-slate-100 pb-4">
                  <h3 className="text-sm font-bold text-slate-900">Bank Details</h3>
                  <p className="mt-1 text-xs text-slate-500">These details appear on generated invoices for payment reference.</p>
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className={labelClass}>Bank Name</label>
                    <input className={inputClass} value={company.bankName || ""} onChange={(e) => setCompany({ ...company, bankName: e.target.value })} placeholder="e.g. ICICI Bank Ltd." />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelClass}>Account Holder Name</label>
                    <input className={inputClass} value={company.bankAccountName || ""} onChange={(e) => setCompany({ ...company, bankAccountName: e.target.value })} placeholder="e.g. Sikko Industries Ltd." />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelClass}>Account Number</label>
                    <input className={inputClass} value={company.bankAccountNo || ""} onChange={(e) => setCompany({ ...company, bankAccountNo: e.target.value })} placeholder="e.g. 423551000001" />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelClass}>IFSC Code</label>
                    <input className={inputClass} value={company.bankIfsc || ""} onChange={(e) => setCompany({ ...company, bankIfsc: e.target.value })} placeholder="e.g. ICIC0004235" />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelClass}>Branch</label>
                    <input className={inputClass} value={company.bankBranch || ""} onChange={(e) => setCompany({ ...company, bankBranch: e.target.value })} placeholder="e.g. Makarba Ahmedabad" />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelClass}>Account Type</label>
                    <select className={inputClass} value={company.bankAccountType || ""} onChange={(e) => setCompany({ ...company, bankAccountType: e.target.value })}>
                      <option value="">Select type</option>
                      <option value="Current">Current</option>
                      <option value="Savings">Savings</option>
                      <option value="OD">Overdraft (OD)</option>
                    </select>
                  </div>
                </div>
                <div className="pt-6 flex items-center justify-end">
                  <button onClick={handleSave} className={buttonPrimary}>{saved ? "✓ Bank Details Saved" : "Save Bank Details"}</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "business" && isAdminUser && (
          <div className={panelClass + " animate-fade-in"}>
            <div className="border-b border-slate-50 bg-slate-50/30 px-6 py-5">
              <h2 className="text-lg font-bold text-slate-900">Invoicing Defaults</h2>
              <p className="text-[13px] text-slate-400 font-medium">Standardize your document generation settings.</p>
            </div>
            <div className="p-6 md:p-8 space-y-8">
              <div className="grid gap-6 md:grid-cols-2">
                {[
                  ["Invoice Prefix", "invoicePrefix"],
                  ["Auto-increment Start", "invoiceStartNumber"],
                  ["Default Terms (Days)", "defaultPaymentTerms"],
                  ["Standard GST Rate (%)", "defaultTaxRate"],
                ].map(([label, key]) => (
                  <div key={key} className="space-y-1.5">
                    <label className={labelClass}>{label}</label>
                    <input className={inputClass} value={company[key] || ""} onChange={(e) => setCompany({ ...company, [key]: e.target.value })} />
                  </div>
                ))}
              </div>
              <button onClick={handleSave} className={buttonPrimary}>{saved ? "✓ Settings Saved" : "Save Invoicing Defaults"}</button>
            </div>
          </div>
        )}

        {activeTab === "notifications" && isAdminUser && (
          <div className={panelClass + " animate-fade-in"}>
            <div className="border-b border-slate-50 bg-slate-50/30 px-6 py-5">
              <h2 className="text-lg font-bold text-slate-900">Notifications</h2>
              <p className="text-[13px] text-slate-400 font-medium">Control how and when you receive system alerts.</p>
            </div>
            <div className="p-6 md:p-8 space-y-8">
              <div className="grid gap-3">
                {[
                  ["invoiceCreated", "New Invoice Created", "Get alerted when a team member creates a draft"],
                  ["paymentReceived", "Payment Confirmation", "Notifications for bank transfer confirmations"],
                  ["dueReminders", "Payment Due Alerts", "Daily reminders for overdue invoice payments"],
                  ["lowStock", "Inventory Alerts", "Subtle warnings when product catalog is low"],
                ].map(([key, label, desc]) => (
                  <label key={key} className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-slate-100 hover:bg-slate-50 transition-all cursor-pointer group">
                    <div>
                      <span className="block text-sm font-bold text-slate-800">{label}</span>
                      <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">{desc}</span>
                    </div>
                    <input type="checkbox" checked={notifications[key]} onChange={(e) => setNotifications({ ...notifications, [key]: e.target.checked })} className="h-5 w-5 rounded-lg border-slate-300 text-indigo-600 focus:ring-indigo-500 transition-all" />
                  </label>
                ))}
              </div>
              <div className="max-w-xs space-y-1.5">
                <label className={labelClass}>Overdue Reminder Threshold (Days)</label>
                <input type="number" min="1" max="30" className={inputClass} value={notifications.reminderDays} onChange={(e) => setNotifications({ ...notifications, reminderDays: e.target.value })} />
              </div>
              <button onClick={handleSave} className={buttonPrimary}>{saved ? "✓ Preferences Updated" : "Save Notification Config"}</button>
            </div>
          </div>
        )}

        {activeTab === "security" && isAdminUser && (
          <div className={panelClass + " animate-fade-in"}>
            <div className="border-b border-slate-50 bg-slate-50/30 px-6 py-5">
              <h2 className="text-lg font-bold text-slate-900">Security & Privacy</h2>
              <p className="text-[13px] text-slate-400 font-medium">Protect your account with modern security standards.</p>
            </div>
            <div className="p-6 md:p-8 space-y-8">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label className={labelClass}>Current Password</label>
                  <input type="password" className={inputClass} placeholder="••••••••" />
                </div>
                <div className="space-y-1.5">
                  <label className={labelClass}>New Password</label>
                  <input type="password" className={inputClass} placeholder="••••••••" />
                </div>
              </div>
              <div className="flex flex-col gap-4 p-6 rounded-2xl bg-indigo-50/50 border border-indigo-100 border-dashed">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-indigo-900">Multi-Factor Authentication (MFA)</p>
                    <p className="text-xs text-indigo-600/70 font-medium">Add an extra layer of security to your admin login.</p>
                  </div>
                  <button className="rounded-xl bg-white px-5 py-2 text-xs font-bold text-indigo-600 shadow-sm hover:shadow-md transition-all">Enable MFA</button>
                </div>
              </div>
              <button onClick={handleSave} className={buttonPrimary}>{saved ? "✓ Security Updated" : "Update Security Settings"}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}