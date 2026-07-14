export default function TopCustomers({ onViewAll }) {
  const topCustomers = [
    { name: "XYZ Poultry Farm", amount: "₹39,900", initial: "X", color: "bg-yellow-500", barColor: "bg-yellow-400" },
    { name: "ABC Enterprises", amount: "₹25,000", initial: "A", color: "bg-purple-500", barColor: "bg-purple-400" },
    { name: "Green Valley Farms", amount: "₹18,450", initial: "G", color: "bg-green-500", barColor: "bg-green-400" },
    { name: "Ramesh & Sons", amount: "₹12,450", initial: "R", color: "bg-red-500", barColor: "bg-red-400" },
    { name: "ABC Logistics Pvt. Ltd.", amount: "₹11,200", initial: "A", color: "bg-blue-500", barColor: "bg-blue-400" },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 w-[320px] flex-shrink-0">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-gray-900">Top Customers by Revenue</h3>
        <button onClick={onViewAll} className="text-xs text-blue-600 font-semibold hover:underline">View all</button>
      </div>
      <div className="space-y-4">
        {topCustomers.map((c, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg ${c.color} text-white flex items-center justify-center text-xs font-bold flex-shrink-0`}>{c.initial}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-800 truncate">{c.name}</span>
                <span className="text-xs font-bold text-gray-800 flex-shrink-0 ml-2">{c.amount}</span>
              </div>
              <div className="w-full h-1 bg-gray-100 rounded-full mt-1.5">
                <div className={`h-1 rounded-full ${c.barColor}`} style={{ width: `${((5 - i) / 5) * 100}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
