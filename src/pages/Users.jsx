// src/pages/Users.jsx
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import {
  getAllUsers,
  createUserAccount,
  updateUserAccount,
  deleteUserAccount,
  updateUserRole,
  toggleUserStatus,
} from "../services/userManagementService";
import { ROLES, ROLE_OPTIONS, ROLE_LABELS } from "../utils/rolePermissions";
import ReactDOM from "react-dom";

export default function Users() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: ROLES.SALES,
    empId: "",
    department: "",
    position: "",
  });

  // Load users on mount
  useEffect(() => {
    fetchUsers();
  }, []);

  // Clear messages after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  const fetchUsers = async () => {
    setLoading(true);
    const result = await getAllUsers(user);
    if (result.success) {
      // Filter out the current admin user from the list for better UX
      const otherUsers = result.data.filter((u) => u.id !== user?.id);
      setUsers(otherUsers);
    } else {
      setErrorMessage("Failed to load users");
    }
    setLoading(false);
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!formData.name || !formData.email || !formData.password) {
      setErrorMessage("Please fill in all required fields");
      return;
    }

    const result = await createUserAccount(
      formData.name,
      formData.email,
      formData.password,
      formData.role,
      formData.empId,
      formData.department,
      formData.position
    );

    if (result.success) {
      setSuccessMessage(`User ${formData.name} created successfully!`);
      setUsers([
        ...users,
        {
          id: result.data.id,
          ...formData,
          status: "active",
          createdAt: new Date().toISOString(),
        },
      ]);
      resetForm();
      setShowAddModal(false);
    } else {
      setErrorMessage(result.message || "Failed to create user");
    }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!editingUser) return;

    const result = await updateUserAccount(editingUser.id, {
      name: formData.name,
      empId: formData.empId,
      department: formData.department,
      position: formData.position,
      role: formData.role,
    });

    if (result.success) {
      setSuccessMessage(`User updated successfully!`);
      setUsers(
        users.map((u) =>
          u.id === editingUser.id
            ? {
                ...u,
                name: formData.name,
                empId: formData.empId,
                department: formData.department,
                position: formData.position,
                role: formData.role,
              }
            : u
        )
      );
      resetForm();
      setShowEditModal(false);
      setEditingUser(null);
    } else {
      setErrorMessage(result.message || "Failed to update user");
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteConfirmUser) return;

    setErrorMessage("");
    setSuccessMessage("");

    const result = await deleteUserAccount(deleteConfirmUser.id);

    if (result.success) {
      setSuccessMessage(`User ${deleteConfirmUser.name} deleted successfully!`);
      setUsers(users.filter((u) => u.id !== deleteConfirmUser.id));
      setShowDeleteModal(false);
      setDeleteConfirmUser(null);
    } else {
      setErrorMessage(result.message || "Failed to delete user");
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    const result = await toggleUserStatus(userId, newStatus === "active");

    if (result.success) {
      setSuccessMessage(`User status updated to ${newStatus}`);
      setUsers(
        users.map((u) =>
          u.id === userId ? { ...u, status: newStatus } : u
        )
      );
    } else {
      setErrorMessage(result.message || "Failed to update user status");
    }
  };

  const handleEditClick = (userToEdit) => {
    setFormData({
      name: userToEdit.name,
      email: userToEdit.email,
      password: "",
      role: userToEdit.role,
      empId: userToEdit.empId || "",
      department: userToEdit.department || "",
      position: userToEdit.position || "",
    });
    setEditingUser(userToEdit);
    setShowEditModal(true);
  };

  const handleDeleteClick = (userToDelete) => {
    setDeleteConfirmUser(userToDelete);
    setShowDeleteModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      role: ROLES.SALES,
      empId: "",
      department: "",
      position: "",
    });
    setEditingUser(null);
  };

  // Filter users
  const filteredUsers = users.filter((u) => {
    if (filterRole !== "all" && u.role !== filterRole) return false;
    if (filterStatus !== "all" && u.status !== filterStatus) return false;
    return true;
  });

  // Calculate stats
  const totalUsers = users.length;
  const adminCount = users.filter((u) => u.role === ROLES.ADMIN).length;
  const accountsCount = users.filter((u) => u.role === ROLES.ACCOUNTANT).length;
  const salesCount = users.filter((u) => u.role === ROLES.SALES).length;

  // Styles
  const pageShellClass =
    "relative min-h-screen overflow-hidden bg-slate-50/50 px-5 py-5 md:px-8 md:py-8";
  const headerBadgeClass =
    "inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-600 uppercase tracking-wider mb-2";
  const pageTitleClass = "text-2xl font-bold text-gray-900 tracking-tight";
  const pageSubtextClass = "text-[13px] text-gray-400 mt-0.5";
  const statTileClass =
    "group rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm transition-all duration-300 hover:shadow-md";
  const panelClass = "rounded-2xl border border-gray-100/80 bg-white shadow-sm overflow-hidden";
  const buttonPrimary =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-100 transition-all duration-200 hover:bg-indigo-700 active:scale-95";
  const buttonSecondary =
    "inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-50";
  const buttonDanger =
    "inline-flex items-center justify-center rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 active:scale-95";

  return (
    <div >
    
    <div className={pageShellClass}>
      <div className="relative z-10 mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-2">
          <div>
            <div className={headerBadgeClass}>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
              Team Management
            </div>
            <h1 className={pageTitleClass}>Users Management</h1>
            <p className={pageSubtextClass}>
              Manage your logistics team members and their access levels.
            </p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setShowAddModal(true);
            }}
            className={buttonPrimary}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add New User
          </button>
        </div>

        {/* Success/Error Messages */}
        {successMessage && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm font-semibold text-emerald-800 shadow-sm animate-slide-down">
            <span className="mr-2">✓</span> {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm font-semibold text-rose-800 shadow-sm animate-slide-down">
            <span className="mr-2">✕</span> {errorMessage}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
          <div className={statTileClass}>
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Users</p>
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
            <p className="mt-3 text-3xl font-black text-slate-900">{totalUsers}</p>
          </div>
          <div className={statTileClass}>
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Accounts</p>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
            <p className="mt-3 text-3xl font-black text-emerald-600">{accountsCount}</p>
          </div>
          <div className={statTileClass}>
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Sales</p>
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
            </div>
            <p className="mt-3 text-3xl font-black text-amber-600">{salesCount}</p>
          </div>
          <div className={statTileClass}>
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Admins</p>
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
            </div>
            <p className="mt-3 text-3xl font-black text-indigo-600">{adminCount + 1}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="relative flex-1 max-w-xs">
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white pl-4 pr-10 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition-all focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 outline-none"
            >
              <option value="all">Filter by Role: All</option>
              <option value={ROLES.ACCOUNTANT}>Accounting Team</option>
              <option value={ROLES.SALES}>Sales Team</option>
            </select>
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </div>
          </div>
          <button
            onClick={() => setFilterRole("all")}
            className="text-sm font-bold text-indigo-600 hover:text-indigo-700 underline-offset-4 hover:underline transition-all"
          >
            Clear Filters
          </button>
        </div>

        {/* Users Table */}
        <div className={panelClass}>
          {loading ? (
            <div className="flex flex-col items-center justify-center p-20 gap-3">
              <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
              <p className="text-sm font-medium text-slate-400">Loading team members...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-20 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 text-slate-300 mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              </div>
              <p className="text-slate-500 font-medium">No team members match your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50">
                    <th className="px-4 sm:px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">Team Member</th>
                    <th className="px-4 sm:px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400 hidden md:table-cell">Contact Details</th>
                    <th className="px-4 sm:px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">Access Role</th>
                    <th className="px-4 sm:px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400 hidden lg:table-cell">Joined Date</th>
                    <th className="px-4 sm:px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="group hover:bg-indigo-50/30 transition-all duration-200">
                      <td className="px-4 sm:px-6 py-5">
                        <div className="flex items-center gap-3 sm:gap-4">
                          <div className="flex h-9 w-9 sm:h-10 sm:w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 text-[12px] sm:text-[13px] font-bold text-white shadow-sm ring-2 sm:ring-4 ring-indigo-50 group-hover:ring-indigo-100 transition-all duration-300">
                            {u.name?.[0]?.toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 leading-tight transition-colors group-hover:text-indigo-600 truncate">{u.name}</p>
                            <p className="text-[11px] font-semibold text-slate-400 mt-0.5 sm:mt-1 uppercase tracking-wider">ID: {u.empId || "SI-TEMP"}</p>
                            <p className="text-[11px] text-slate-400 mt-0.5 md:hidden truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-5 hidden md:table-cell">
                        <p className="text-[13px] font-medium text-slate-600">{u.email}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">Corporate Email</p>
                      </td>
                      <td className="px-4 sm:px-6 py-5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider shadow-sm ${
                            u.role === ROLES.ACCOUNTANT
                              ? "bg-emerald-50 text-emerald-700"
                              : u.role === ROLES.SALES
                              ? "bg-amber-50 text-amber-700"
                              : "bg-indigo-50 text-indigo-700"
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${
                             u.role === ROLES.ACCOUNTANT ? "bg-emerald-500" : u.role === ROLES.SALES ? "bg-amber-500" : "bg-indigo-500"
                          }`}></span>
                          {ROLE_LABELS[u.role]}
                        </span>
                      </td>
                      <td className="px-4 sm:px-6 py-5 text-sm font-bold text-slate-500 hidden lg:table-cell">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : "—"}
                      </td>
                      <td className="px-4 sm:px-6 py-5">
                        <div className="flex justify-end gap-2 sm:opacity-0 sm:group-hover:opacity-100 transition-all">
                          <button
                            onClick={() => handleEditClick(u)}
                            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-100 hover:bg-indigo-50 transition-all shadow-sm"
                            title="Edit User"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          </button>
                          <button
                            onClick={() => handleDeleteClick(u)}
                            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-100 hover:bg-rose-50 transition-all shadow-sm"
                            title="Delete User"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-5 sm:p-8 animate-scale-in border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-slate-900">Add New User</h2>
                <p className="text-sm text-slate-400 font-medium">Create a new team member account</p>
              </div>
              <button 
                onClick={() => { setShowAddModal(false); resetForm(); }}
                className="p-2 rounded-full hover:bg-slate-50 text-slate-400 transition-all"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <form onSubmit={handleAddUser} className="space-y-5">
              <div className="grid gap-5">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                    placeholder="Enter full name"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                    placeholder="name@company.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">Password *</label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                    placeholder="••••••••"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">Employee ID</label>
                    <input
                      type="text"
                      value={formData.empId}
                      onChange={(e) => setFormData({ ...formData, empId: e.target.value })}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                      placeholder="SI-123"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">Access Role *</label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-bold text-slate-700 focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 outline-none transition-all appearance-none"
                    >
                      <option value={ROLES.SALES}>Sales Team</option>
                      <option value={ROLES.ACCOUNTANT}>Accounts Team</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); resetForm(); }}
                  className="flex-1 py-3.5 rounded-2xl text-sm font-bold text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 bg-indigo-600 py-3.5 rounded-2xl text-sm font-bold text-white shadow-xl shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95">
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-5 sm:p-8 animate-scale-in border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-slate-900">Edit Profile</h2>
                <p className="text-sm text-slate-400 font-medium">Update team member details</p>
              </div>
              <button 
                onClick={() => { setShowEditModal(false); resetForm(); }}
                className="p-2 rounded-full hover:bg-slate-50 text-slate-400 transition-all"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <form onSubmit={handleUpdateUser} className="space-y-5">
              <div className="grid gap-5">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">Full Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">Corporate Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    className="w-full rounded-2xl border border-slate-200 bg-slate-100/50 px-4 py-3 text-sm font-bold text-slate-400 cursor-not-allowed"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">Employee ID</label>
                    <input
                      type="text"
                      value={formData.empId}
                      onChange={(e) => setFormData({ ...formData, empId: e.target.value })}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">Access Role</label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-bold text-slate-700 focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 outline-none transition-all appearance-none"
                    >
                      <option value={ROLES.SALES}>Sales Team</option>
                      <option value={ROLES.ACCOUNTANT}>Accounts Team</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowEditModal(false); resetForm(); }}
                  className="flex-1 py-3.5 rounded-2xl text-sm font-bold text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 bg-indigo-600 py-3.5 rounded-2xl text-sm font-bold text-white shadow-xl shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95">
                  Update User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


    </div>
          {/* Delete Confirmation Modal */}
      {showDeleteModal && deleteConfirmUser && (
        ReactDOM.createPortal(
        <div className="fixed top-0 left-0 inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 animate-scale-in text-center">
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-rose-50 text-rose-600 mx-auto">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Delete User?</h2>
            <p className="text-slate-500 font-medium leading-relaxed mb-8">
              Are you sure you want to remove <strong>{deleteConfirmUser.name}</strong> from the system?
            </p>
            <div className="flex flex-col gap-3">
              <button onClick={handleDeleteUser} className="w-full bg-rose-600 py-4 rounded-2xl text-sm font-bold text-white shadow-xl shadow-rose-100 hover:bg-rose-700 transition-all active:scale-95">
                Yes, Delete Account
              </button>
              <button
                onClick={() => { setShowDeleteModal(false); setDeleteConfirmUser(null); }}
                className="w-full py-3.5 rounded-2xl text-sm font-bold text-slate-400 hover:text-slate-600 transition-all"
              >
                No, Keep Account
              </button>
            </div>
          </div>
        </div>,document.body)
      )}
    </div>

  );
}
