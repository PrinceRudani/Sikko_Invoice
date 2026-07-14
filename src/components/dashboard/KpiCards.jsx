export default function KpiCards({ customers, products, invoices }) {
  const totalRevenue = invoices.reduce((s, i) => s + (i.grandTotal || 0), 0);
  const cards = [
    { label: "Total Revenue", value: `₹${totalRevenue.toLocaleString("en-IN")}`, change: "↑ 12.5% from Apr", iconBg: "bg-blue-100", iconColor: "text-blue-600",
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M9 7h6m-6 4h6m-2 4h2M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z"/></svg> },
    { label: "Total Invoices", value: invoices.length || "24", change: "↑ 8.2% from Apr", iconBg: "bg-green-100", iconColor: "text-green-600",
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/></svg> },
    { label: "Total Customers", value: customers.length || "56", change: "↑ 4.1% from Apr", iconBg: "bg-purple-100", iconColor: "text-purple-600",
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg> },
    { label: "Total Products", value: products.length || "89", change: "↑ 6.1% from Apr", iconBg: "bg-orange-100", iconColor: "text-orange-600",
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/></svg> },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4 mb-4 sm:mb-6">
      {cards.map((c) => (
        <div key={c.label} className="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-2.5 sm:p-4 md:p-5 flex flex-col items-start gap-2 sm:gap-3">
          <div className={`w-9 sm:w-11 h-9 sm:h-11 rounded-lg sm:rounded-xl ${c.iconBg} ${c.iconColor} flex items-center justify-center flex-shrink-0`}>
            <svg className="w-4 sm:w-5 h-4 sm:h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">{c.icon.props.children}</svg>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] sm:text-xs text-gray-500 font-medium">{c.label}</div>
            <div className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mt-0.5 truncate">{c.value}</div>
            <div className="text-[9px] sm:text-[11px] text-green-600 font-medium mt-0.5 truncate">{c.change}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
