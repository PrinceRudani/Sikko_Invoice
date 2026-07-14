export default function RecentInvoices({ invoices, customers, onViewAll }) {
  const mockInvoices = [
    { invoiceNo: "PI-2026-0005", customer: "XYZ Poultry Farm", date: "May 5, 2026", amount: "₹39,900", status: "Draft" },
    { invoiceNo: "PI-2026-0004", customer: "ABC Enterprises", date: "May 4, 2026", amount: "₹18,560", status: "Paid" },
    { invoiceNo: "PI-2026-0003", customer: "Green Valley Farms", date: "May 3, 2026", amount: "₹25,000", status: "Sent" },
    { invoiceNo: "PI-2026-0002", customer: "Ramesh & Sons", date: "May 2, 2026", amount: "₹12,450", status: "Overdue" },
    { invoiceNo: "PI-2026-0001", customer: "ABC Logistics Pvt. Ltd.", date: "May 1, 2026", amount: "₹44,800", status: "Paid" },
  ];
  const display = invoices.length > 0
    ? invoices.slice(-5).reverse().map((inv) => {
        const c = inv.client || customers.find((x) => x.id === inv.customerId);
        return { invoiceNo: inv.invoiceNo || "—", customer: c?.name || "—", date: inv.date ? new Date(inv.date).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" }) : "—", amount: `₹${(inv.grandTotal || 0).toLocaleString("en-IN")}`, status: inv.status || "DRAFT" };
      })
    : mockInvoices;

  const statusStyle = {
    Draft: "bg-orange-50 text-orange-600 border border-orange-200",
    DRAFT: "bg-orange-50 text-orange-600 border border-orange-200",
    Paid: "bg-green-50 text-green-600 border border-green-200",
    CONFIRMED: "bg-green-50 text-green-600 border border-green-200",
    Sent: "bg-blue-50 text-blue-600 border border-blue-200",
    Overdue: "bg-red-50 text-red-600 border border-red-200",
    CANCELLED: "bg-red-50 text-red-600 border border-red-200",
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex-1">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-gray-900">Recent Invoices</h3>
        <button onClick={onViewAll} className="text-xs text-blue-600 font-semibold hover:underline">View all</button>
      </div>
      <table className="w-full text-xs">
        <thead>
          <tr className="text-gray-400 border-b border-gray-100">
            <th className="text-left py-2 font-medium pl-2"></th>
            <th className="text-left py-2 font-medium">Invoice No.</th>
            <th className="text-left py-2 font-medium">Customer</th>
            <th className="text-left py-2 font-medium">Date</th>
            <th className="text-left py-2 font-medium">Amount</th>
            <th className="text-left py-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {display.map((inv, i) => (
            <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
              <td className="py-3 pl-2 text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/></svg>
              </td>
              <td className="py-3 font-semibold text-gray-800">{inv.invoiceNo}</td>
              <td className="py-3 text-gray-600">{inv.customer}</td>
              <td className="py-3 text-gray-500">{inv.date}</td>
              <td className="py-3 font-semibold text-gray-800">{inv.amount}</td>
              <td className="py-3">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${statusStyle[inv.status] || "bg-gray-100 text-gray-600"}`}>
                  {inv.status === "CONFIRMED" ? "Paid" : inv.status === "CANCELLED" ? "Overdue" : inv.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
