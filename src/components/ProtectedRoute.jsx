import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../utils/rolePermissions";

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  
  // Check if admin access is required
  if (requireAdmin && user.role !== ROLES.ADMIN) {
    return <Navigate to="/" replace />;
  }
  
  return children;
}