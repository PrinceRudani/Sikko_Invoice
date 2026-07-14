import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROLE_OPTIONS } from "../utils/rolePermissions";

export default function Signup() {
  const { signup, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", empId: "", email: "", password: "", confirm: "", role: "sales" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) return setError("Full name is required");
    if (!form.empId.trim()) return setError("Employee ID is required");
    if (!form.email) return setError("Email address is required");
    if (!form.role) return setError("Please select a role");
    if (form.password.length < 6) return setError("Password must be at least 6 characters");
    if (form.password !== form.confirm) return setError("Passwords do not match");

    setError("");
    setLoading(true);
    const result = await signup(form.name, form.email, form.password, form.empId, form.role);
    if (result.success) {
      await logout();
    }
    setLoading(false);
    if (result.success) {
      navigate("/login", { state: { message: "Account created! Please sign in." } });
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="w-full max-w-[440px] flex flex-col items-center justify-center animate-fade-in-up">
      {/* Logo and Welcome Section */}
      <div className="text-center mb-2">
        <div className="inline-flex items-center justify-center p-2 bg-white/90 backdrop-blur-md rounded-full shadow-2xl mb-2 border border-white/20">
          <img
            src="/sikko.png"
            alt="Sikko Industries Logo"
            className="h-14 w-14 object-contain"
          />
        </div>
        <h1 className="text-lg font-black text-white tracking-widest uppercase drop-shadow-lg mb-0.5">
          Sikko Industries
        </h1>
        <p className="text-[9px] text-white/90 font-medium tracking-wider uppercase drop-shadow-md">
          Enterprise Network Registration
        </p>
      </div>

      {/* Signup Card */}
      <div className="w-full bg-white/10 backdrop-blur-md rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.3)] border border-white/20 px-6 py-4 transition-all duration-500">
        {error && (
          <div className="mb-4 p-3 bg-red-500/20 backdrop-blur-md border-l-4 border-red-500 rounded-lg text-xs text-red-100 font-semibold">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-white/80 uppercase tracking-widest mb-1.5 ml-1">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="John Doe"
                className="w-full px-4 py-2.5 text-sm bg-black/20 border border-white/20 rounded-xl text-white placeholder-white/50 focus:bg-black/40 focus:border-white focus:ring-1 focus:ring-white focus:outline-none transition-all duration-300 shadow-inner"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-bold text-white/80 uppercase tracking-widest mb-1.5 ml-1">
                Employee ID
              </label>
              <input
                type="text"
                name="empId"
                required
                value={form.empId}
                onChange={handleChange}
                placeholder="Enter employee ID"
                className="w-full px-4 py-2.5 text-sm bg-black/20 border border-white/20 rounded-xl text-white placeholder-white/50 focus:bg-black/40 focus:border-white focus:ring-1 focus:ring-white focus:outline-none transition-all duration-300 shadow-inner"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-white/80 uppercase tracking-widest mb-1.5 ml-1">
              Corporate Email
            </label>
            <input
              type="email"
              name="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="name@sikkoindia.com"
              className="w-full px-4 py-2.5 text-sm bg-black/20 border border-white/20 rounded-xl text-white placeholder-white/50 focus:bg-black/40 focus:border-white focus:ring-1 focus:ring-white focus:outline-none transition-all duration-300 shadow-inner"
            />
          </div>

          {/* Role Selection */}
          <div>
            <label className="block text-[10px] font-bold text-white/80 uppercase tracking-widest mb-1.5 ml-1">
              Access Role <span className="text-red-300">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {ROLE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm({ ...form, role: opt.value })}
                  className={`relative px-3 py-2 rounded-xl border text-center transition-all duration-300 ${
                    form.role === opt.value
                      ? "bg-white/25 border-white/60 shadow-lg shadow-white/10"
                      : "bg-black/15 border-white/15 hover:bg-black/25 hover:border-white/30"
                  }`}
                >
                  <div className={`text-xs font-bold tracking-wider uppercase ${
                    form.role === opt.value ? "text-white" : "text-white/70"
                  }`}>
                    {opt.label}
                  </div>
                  <div className={`text-[9px] mt-0.5 ${
                    form.role === opt.value ? "text-white/80" : "text-white/40"
                  }`}>
                    {opt.description}
                  </div>
                  {form.role === opt.value && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center">
                      <svg className="w-2.5 h-2.5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-white/80 uppercase tracking-widest mb-1.5 ml-1">
                Auth Key
              </label>
              <input
                type="password"
                name="password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="6+ chars"
                className="w-full px-4 py-2.5 text-sm bg-black/20 border border-white/20 rounded-xl text-white placeholder-white/50 focus:bg-black/40 focus:border-white focus:ring-1 focus:ring-white focus:outline-none transition-all duration-300 shadow-inner"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-white/80 uppercase tracking-widest mb-1.5 ml-1">
                Confirm Key
              </label>
              <input
                type="password"
                name="confirm"
                required
                value={form.confirm}
                onChange={handleChange}
                placeholder="Repeat"
                className="w-full px-4 py-2.5 text-sm bg-black/20 border border-white/20 rounded-xl text-white placeholder-white/50 focus:bg-black/40 focus:border-white focus:ring-1 focus:ring-white focus:outline-none transition-all duration-300 shadow-inner"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-1 py-2.5 px-6 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 text-white font-bold tracking-wide rounded-xl transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
          >
            {loading ? (
              <>
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span className="text-sm">PROCESSING...</span>
              </>
            ) : (
              <>
                <span className="text-sm">REGISTER CLEARANCE</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </>
            )}
          </button>
        </form>

        <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-center gap-2">
          <span className="text-xs text-white/70 font-medium">Already registered?</span>
          <Link to="/login" className="text-xs text-white font-bold hover:text-white/80 transition-colors uppercase tracking-wider drop-shadow-md">
            Sign In
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-2 text-center space-y-0.5">
        <p className="text-[9px] text-white/40 font-bold tracking-[0.2em] uppercase">
          © {new Date().getFullYear()} Sikko Industries Ltd
        </p>
        <p className="text-[9px] text-white/30 font-medium tracking-widest uppercase">
          Strictly Confidential
        </p>
      </div>
    </div>
  );
}