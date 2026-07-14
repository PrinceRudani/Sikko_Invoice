// src/components/CustomerModal.jsx
import { useState } from "react";
import { validatePhoneInput } from "../utils/phoneValidation";

export default function CustomerModal({ open, onClose, onSave }) {
  const [form, setForm] = useState({ name: "", phone: "", address: "" });

  if (!open) return null;

  const handleChange = (e) => {
    let value = e.target.value;
    // Apply phone validation if it's a phone field
    if (e.target.name === "phone") {
      value = validatePhoneInput(value);
    }
    setForm({ ...form, [e.target.name]: value });
  };

  const handleSave = () => {
    if (!form.name.trim()) return alert("Customer name is required");
    onSave(form);
    setForm({ name: "", phone: "", address: "" }); // reset for next time
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl w-96 shadow-xl">

        <h2 className="text-xl font-semibold mb-4 text-gray-800">Add Customer</h2>

        <input
          name="name"
          value={form.name}
          placeholder="Customer Name"
          className="w-full border border-gray-300 p-2.5 rounded-lg mb-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          onChange={handleChange}
        />
        <input
          name="phone"
          value={form.phone}
          placeholder="Phone"
          maxLength="10"
          className="w-full border border-gray-300 p-2.5 rounded-lg mb-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          onChange={handleChange}
        />
        <textarea
          name="address"
          value={form.address}
          placeholder="Address"
          rows={3}
          className="w-full border border-gray-300 p-2.5 rounded-lg mb-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
          onChange={handleChange}
        />

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium"
          >
            Save
          </button>
        </div>

      </div>
    </div>
  );
}