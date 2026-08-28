import { createContext, useContext, useState, useEffect, useRef } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db, authPersistenceReady } from "../firebase";
import { ROLES, ROLE_LABELS } from "../utils/rolePermissions";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const userSetResolversRef = useRef([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log("Auth state changed, user:", firebaseUser?.email);
      try {
        if (firebaseUser) {
          // Keep protected routes waiting until the full app user is ready.
          const snap = await getDoc(doc(db, "users", firebaseUser.uid));
          const userData = snap.exists() ? snap.data() : {};
          console.log("User data from Firestore:", userData);
          
          // Backward compatibility: convert "accounts" to "accountant"
          let userRole = String(userData.role || ROLES.SALES).trim().toLowerCase();
          if (userRole === "accounts") {
            userRole = ROLES.ACCOUNTANT; // "accountant"
          }
          if (!Object.values(ROLES).includes(userRole)) {
            userRole = ROLES.SALES;
          }

          // An admin owns its own workspace. Child users inherit these IDs
          // when they are created by that admin.
          const adminId = userData.admin_id || (
            userRole === ROLES.ADMIN || userRole === ROLES.SUPER_ADMIN
              ? firebaseUser.uid
              : ""
          );
          const teamId = userData.team_id || adminId;

          if ((userRole === ROLES.ADMIN || userRole === ROLES.SUPER_ADMIN)
            && (!userData.admin_id || !userData.team_id)) {
            await setDoc(doc(db, "users", firebaseUser.uid), {
              admin_id: adminId,
              team_id: teamId,
            }, { merge: true });
          }
          
          const newUser = {
            ...userData,
            id: firebaseUser.uid,
            name: userData.name || firebaseUser.displayName,
            email: firebaseUser.email,
            role: userRole,
            empId: userData.empId || "",
            admin_id: adminId,
            team_id: teamId,
          };
          
          setUser(newUser);
          setLoading(false);
          
          // Notify any waiters that the user has been set
          userSetResolversRef.current.forEach(resolver => resolver());
          userSetResolversRef.current = [];
        } else {
          setUser(null);
          setLoading(false);
          // Notify any waiters even if user is null
          userSetResolversRef.current.forEach(resolver => resolver());
          userSetResolversRef.current = [];
        }
      } catch (error) {
        console.error("Critical error in AuthProvider:", error);
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const signup = async (name, email, password, empId, role = ROLES.SALES) => {
    try {
      // Ensure persistence is ready before any auth operation
      await authPersistenceReady;

      // Validate role
      const validRoles = Object.values(ROLES);
      // Public registration cannot grant privileged roles or join another team.
      const assignedRole = ROLES.SALES;

      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: name });
      await setDoc(doc(db, "users", result.user.uid), {
        name,
        email,
        empId: empId || "",
        role: assignedRole,
        admin_id: result.user.uid,
        team_id: result.user.uid,
        createdAt: new Date().toISOString(),
      });
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const login = async (email, password) => {
    try {
      // Ensure persistence is ready before any auth operation
      await authPersistenceReady;

      const signInPromise = signInWithEmailAndPassword(auth, email, password);
      await signInPromise;

      // Optimized wait: resolve as soon as user is set OR after 2.5 seconds max
      const waitForUser = new Promise((resolve) => {
        let resolved = false;
        
        const resolveOnce = () => {
          if (!resolved) {
            resolved = true;
            userSetResolversRef.current = userSetResolversRef.current.filter(r => r !== resolveOnce);
            resolve();
          }
        };

        userSetResolversRef.current.push(resolveOnce);

        // Timeout after 2.5 seconds to prevent UI blocking
        // User will still load in background but we unblock navigation immediately
        setTimeout(() => resolveOnce(), 2500);
      });

      await waitForUser;
      return { success: true };
    } catch (err) {
      return { success: false, message: "Invalid email or password" };
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  /**
   * Helper to get display-friendly role label
   */
  const getRoleLabel = () => {
    return ROLE_LABELS[user?.role] || "User";
  };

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

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout, getRoleLabel }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
