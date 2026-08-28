import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROLES, isSuperAdmin } from "../utils/rolePermissions";

export default function ProtectedRoute({ children, requireAdmin = false, allowedRoles = null, requiredRoles = null }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (requireAdmin && user.role !== ROLES.ADMIN && !isSuperAdmin(user)) {
    return <Navigate to="/" replace />;
  }

  const effectiveRoles = requiredRoles ?? allowedRoles;
  if (effectiveRoles && !effectiveRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
