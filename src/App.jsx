import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { AppProvider } from "./context/AppContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AppErrorBoundary from "./components/AppErrorBoundary";
import MainLayout from "./layouts/MainLayout";
import AuthLayout from "./layouts/AuthLayout";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Vendors from "./pages/Vendors";
import Products from "./pages/Products";
import Invoice from "./pages/Invoice";
import InvoiceList from "./pages/InvoiceList";
import PurchaseOrder from "./pages/PurchaseOrder";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Users from "./pages/Users";
import { ROLES } from "./utils/rolePermissions";

function AppRoutes() {
  const navigate = useNavigate();
  const location = useLocation();
  const activePage = location.pathname.split("/")[1] || "dashboard";

  return (
    <Routes>
      {/* Public routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Navigate to="/sikko-signup-manage" replace />} />
        <Route path="/sikko-signup-manage" element={<Signup />} />
      </Route>

      {/* Protected routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout
              activePage={activePage}
              onNavigate={(key) => navigate(key === "dashboard" ? "/" : `/${key}`)}
            />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="customers" element={<ProtectedRoute requiredRoles={[ROLES.ADMIN, ROLES.SUPER_ADMIN]}><Customers /></ProtectedRoute>} />
        <Route path="vendors" element={<ProtectedRoute requireAdmin={true}><Vendors /></ProtectedRoute>} />
        <Route path="products" element={<ProtectedRoute requiredRoles={[ROLES.ADMIN, ROLES.SUPER_ADMIN]}><Products /></ProtectedRoute>} />
        {/* Invoices list view */}
        <Route path="invoices" element={<InvoiceList />} />
        <Route path="invoices/list" element={<InvoiceList />} />
        {/* Invoice create / edit form */}
        <Route path="invoices/new" element={<Invoice />} />
        <Route path="invoices/edit" element={<Invoice />} />
        {/* Purchase Orders */}
        <Route path="purchaseorders/new" element={<PurchaseOrder />} />
        <Route path="purchaseorders/edit" element={<PurchaseOrder />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
        <Route path="users" element={<ProtectedRoute requireAdmin={true}><Users /></ProtectedRoute>} />
      </Route>

      {/* Redirect everything else to login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AuthProvider>
        <AppProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AppProvider>
      </AuthProvider>
    </AppErrorBoundary>
  );
}
