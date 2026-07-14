import { ROLES } from "../../utils/rolePermissions";

export default function QuickActions({ onCreateInvoice, onAddCustomer, onAddProduct, onViewReports, userRole }) {
  if (userRole === ROLES.ACCOUNTANT || userRole === ROLES.SALES) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 w-[220px] flex-shrink-0">
      <h3 className="text-sm font-bold text-gray-900 mb-4">Quick Actions</h3>
      <div className="space-y-3">
        <button onClick={onCreateInvoice} className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors">
          <span className="text-lg leading-none">+</span> Create Invoice
        </button>
        <button onClick={onAddCustomer} className="w-full border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors">
          <span className="text-lg leading-none">+</span> Add Customer
        </button>
        <button onClick={onAddProduct} className="w-full border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors">
          <span className="text-lg leading-none">+</span> Add Product
        </button>
        <button onClick={onViewReports} className="w-full border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M9 7h6m-6 4h6m-2 4h2M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z"/></svg>
          View Reports
        </button>
      </div>
    </div>
  );
}
