// src/utils/rolePermissions.js
// ─── Central Role-Based Permission System ────────────────────────────

export const ROLES = {
  ADMIN: "admin",
  ACCOUNTANT: "accountant",
  SALES: "sales",
};

export const ROLE_LABELS = {
  [ROLES.ADMIN]: "Admin",
  [ROLES.ACCOUNTANT]: "Accountant",
  [ROLES.SALES]: "Sales",
};

export const ROLE_OPTIONS = [
  { value: ROLES.ADMIN, label: "Admin", description: "Full system access" },
  { value: ROLES.ACCOUNTANT, label: "Accountant", description: "Full invoice & financial access" },
  { value: ROLES.SALES, label: "Sales", description: "Sales invoice access only" },
];

// ─── Permission Checks ──────────────────────────────────────────────

/**
 * Check if a user can create any type of invoice
 */
export function canCreateInvoice(user) {
  if (!user?.role) return false;
  // Admin and Sales can create invoices; Accounts can review/update existing invoices
  return user.role === ROLES.ADMIN || user.role === ROLES.SALES;
}

/**
 * Check if a user can view a specific invoice
 * @param {object} user - Current user { id, role }
 * @param {object} invoice - Invoice to view { createdByUserId, createdByRole }
 */
export function canViewInvoice(user, invoice) {
  if (!user?.role) return false;
  const role = user.role;

  // Admin and Accountant can view any invoice
  if (role === ROLES.ADMIN || role === ROLES.ACCOUNTANT) return true;

  // Sales can only view invoices they created OR invoices tagged as sales
  if (role === ROLES.SALES) {
    if (invoice?.createdByUserId === user.id) return true;
    if (invoice?.createdByRole === ROLES.SALES) return true;
    return false;
  }
  return false;
}

/**
 * Check if a user can edit a specific invoice
 * @param {object} user - Current user { id, role }
 * @param {object} invoice - Invoice to edit { createdByUserId, createdByRole }
 */
export function canEditInvoice(user, invoice) {
  if (!user?.role) return false;
  const role = user.role;

  // Admin and Accountant have full edit access
  if (role === ROLES.ADMIN || role === ROLES.ACCOUNTANT) return true;

  // Sales can only edit invoices they created OR invoices tagged as sales
  if (role === ROLES.SALES) {
    // Can edit if they created this invoice
    if (invoice?.createdByUserId === user.id) return true;
    // Can edit if invoice was created by a sales role
    if (invoice?.createdByRole === ROLES.SALES) return true;
    return false;
  }

  return false;
}

/**
 * Check if a user can delete a specific invoice
 * @param {object} user - Current user { id, role }
 * @param {object} invoice - Invoice to delete { createdByUserId, createdByRole }
 */
export function canDeleteInvoice(user, invoice) {
  if (!user?.role) return false;
  const role = user.role;

  // Admin and Accountant can delete any invoice
  if (role === ROLES.ADMIN || role === ROLES.ACCOUNTANT) return true;

  // Sales can only delete their own invoices
  if (role === ROLES.SALES) {
    if (invoice?.createdByUserId === user.id) return true;
    return false;
  }

  return false;
}

/**
 * Check if a user can manage other users
 */
export function canManageUsers(user) {
  if (!user?.role) return false;
  return user.role === ROLES.ADMIN;
}

/**
 * Check if a user can access settings
 */
export function canAccessSettings(user) {
  if (!user?.role) return false;
  return user.role === ROLES.ADMIN || user.role === ROLES.ACCOUNTANT;
}

/**
 * Check if a user can generate reports
 */
export function canGenerateReports(user) {
  if (!user?.role) return false;
  // Admin and Accounts can generate all reports
  // Sales can view reports (read-only)
  return true;
}

/**
 * Check if a user has full CRUD on customers/products
 */
export function canManageCustomers(user) {
  if (!user?.role) return false;
  return user.role === ROLES.ADMIN;
}

export function canManageProducts(user) {
  if (!user?.role) return false;
  return user.role === ROLES.ADMIN;
}

/**
 * Get a human-readable denial reason
 */
export function getDenialReason(action, user) {
  const role = ROLE_LABELS[user?.role] || "Unknown";
  switch (action) {
    case "create_invoice":
      return `Only Admin and Sales users can create invoices.`;
    case "view_invoice":
      return `${role} users can only view invoices they created.`;
    case "edit_invoice":
      return `${role} users can only edit invoices they created or sales-tagged invoices.`;
    case "delete_invoice":
      return `${role} users can only delete invoices they created.`;
    case "create_non_sales_invoice":
      return `${role} users can only create sales invoices.`;
    case "manage_users":
      return `Only Admin users can manage other users.`;
    case "manage_settings":
      return `Only Admin and Accountant users can modify settings.`;
    case "manage_customers":
      return `Only Admin users can modify customer records.`;
    case "manage_products":
      return `Only Admin users can modify product records.`;
    default:
      return `You do not have permission to perform this action.`;
  }
}
