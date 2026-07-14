export default function InvoiceStatusChart({ invoices = [] }) {
  // Calculate real invoice status counts
  const statusMap = {};
  invoices.forEach(inv => {
    const status = inv.status || "DRAFT";
    statusMap[status] = (statusMap[status] || 0) + 1;
  });

  const statuses = [
    { label: "Draft", key: "DRAFT", count: statusMap["DRAFT"] || 0, color: "#6366f1" },
    { label: "Paid", key: "CONFIRMED", count: statusMap["CONFIRMED"] || 0, color: "#22c55e" },
    { label: "Sent", key: "SENT", count: statusMap["SENT"] || 0, color: "#14b8a6" },
    { label: "Overdue", key: "CANCELLED", count: statusMap["CANCELLED"] || 0, color: "#ef4444" },
  ];

  const total = statuses.reduce((sum, s) => sum + s.count, 0);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-3 md:p-5 flex-[1.2] min-w-0">
      <h3 className="text-sm font-bold text-gray-900 mb-4">Invoice Status</h3>
      {total === 0 ? (
        <div className="flex items-center justify-center h-32 text-gray-400 text-sm">No invoices yet</div>
      ) : (
        <div className="space-y-2">
          {statuses.map(s => (
            <div key={s.label} className="flex items-center gap-3 text-xs text-gray-600">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: s.color }}/>
              <span className="font-medium">{s.label}</span>
              <span className="font-semibold text-gray-800">{s.count}</span>
              <span className="text-gray-400 ml-auto">
                {total > 0 ? Math.round((s.count / total) * 100) : 0}%
              </span>
            </div>
          ))}
          <div className="border-t border-gray-100 pt-2 mt-3 flex items-center justify-between text-xs">
            <span className="font-medium text-gray-600">Total</span>
            <span className="font-bold text-gray-900">{total}</span>
          </div>
        </div>
      )}
    </div>
  );
}
