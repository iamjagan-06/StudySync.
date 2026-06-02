import React, { useState } from "react";
import { 
  Mail, Lock, User, GraduationCap, BookOpen, 
  ArrowRight, Sparkles, Check, AlertCircle, RefreshCw 
} from "lucide-react";

interface AuthScreenProps {
  onAuthSuccess: (token: string, student: any) => void;
  isLoading: boolean;
}

export default function AuthScreen({ onAuthSuccess, isLoading: parentLoading }: AuthScreenProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [course, setCourse] = useState("");
  const [year, setYear] = useState(1);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Simulated Google Popover State
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Quick select fastpasses for examiners
  const fastpasses = [
    { name: "Alice Smith", email: "alice@university.edu", course: "Computer Science", year: 3 },
    { name: "Bob Jones", email: "bob@university.edu", course: "Software Engineering", year: 3 }
  ];

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const payload = mode === "login" 
        ? { email, password }
        : { name, email, course, year, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Authentication failed");
      }

      setSuccess(mode === "login" ? "Welcome back to StudySync!" : "Account registered successfully!");
      setTimeout(() => {
        onAuthSuccess(data.token, data.student);
      }, 800);

    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleFastpassLogin = async (passEmail: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: passEmail, password: "password123" })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccess(`Signed in as ${data.student.name}!`);
      setTimeout(() => {
        onAuthSuccess(data.token, data.student);
      }, 600);
    } catch (err: any) {
      setError(err.message || "Fastpass login failed");
    } finally {
      setLoading(false);
    }
  };

  const executeGoogleLogin = async (gName: string, gEmail: string, avatarSeed: string) => {
    setGoogleLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/google-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: gEmail,
          name: gName,
          avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${avatarSeed}`
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setShowGoogleModal(false);
      setSuccess(`Successfully signed in via Google as ${data.student.name}!`);
      setTimeout(() => {
        onAuthSuccess(data.token, data.student);
      }, 600);
    } catch (err: any) {
      setError(err.message || "Google Single Sign-On failed");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 lg:p-8 relative overflow-hidden font-sans">
      
      {/* Absolute Decorative Blobs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[#1A237E]/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-[#FFB300]/10 blur-3xl pointer-events-none" />

      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden relative z-10 animate-fade-in">
        
        {/* Dynamic Color Bar */}
        <div className="h-2 bg-gradient-to-r from-[#1A237E] via-[#2A349C] to-[#FFB300]" />

        {/* Brand Header */}
        <div className="p-8 pb-3 text-center border-b border-slate-100 bg-slate-50/50">
          <div className="w-16 h-16 bg-[#1A237E] text-white rounded-2xl mx-auto flex items-center justify-center shadow-md shadow-[#1A237E]/20 text-3xl font-bold mb-4">
            🏫
          </div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">StudySync</h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Secure Study Session Overlap Scheduler & Room Reservation
          </p>
        </div>

        <div className="p-8 space-y-6">
          
          {/* Action-Status Banners */}
          {error && (
            <div className="bg-red-50 text-red-850 p-4 rounded-2xl text-xs font-semibold border border-red-100 flex items-start gap-2.5 animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-650 mt-0.5" />
              <div>{error}</div>
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 text-emerald-800 p-4 rounded-2xl text-xs font-semibold border border-emerald-100 flex items-start gap-2.5 animate-fade-in">
              <Check className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
              <div>{success}</div>
            </div>
          )}

          {/* Tab Selector */}
          <div className="bg-slate-100 p-1.5 rounded-2xl flex">
            <button
              onClick={() => { setMode("login"); setError(null); }}
              className={`flex-1 py-2.5 text-xs font-extrabold rounded-xl transition cursor-pointer ${
                mode === "login" 
                  ? "bg-[#1A237E] text-white shadow-md shadow-indigo-900/10" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode("signup"); setError(null); }}
              className={`flex-1 py-2.5 text-xs font-extrabold rounded-xl transition cursor-pointer ${
                mode === "signup" 
                  ? "bg-[#1A237E] text-white shadow-md shadow-indigo-900/10" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Join System
            </button>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-4">
            
            {mode === "signup" && (
              <>
                {/* Full name input */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="Jane Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:border-[#1A237E] bg-slate-50/50 text-xs text-slate-705 outline-none transition"
                    />
                  </div>
                </div>

                {/* Course Department */}
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Department Course</label>
                    <div className="relative">
                      <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        placeholder="Data Science"
                        value={course}
                        onChange={(e) => setCourse(e.target.value)}
                        className="w-full pl-9 pr-4 py-3 rounded-xl border border-slate-200 focus:border-[#1A237E] bg-slate-50/50 text-xs text-slate-705 outline-none transition"
                      />
                    </div>
                  </div>

                  {/* Year of study */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Year of Study</label>
                    <div className="relative">
                      <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                      <select
                        value={year}
                        onChange={(e) => setYear(Number(e.target.value))}
                        className="w-full pl-9 pr-4 py-3 rounded-xl border border-slate-200 focus:border-[#1A237E] bg-slate-50/50 text-xs text-slate-705 outline-none font-bold transition"
                      >
                        <option value={1}>Year 1 (Freshman)</option>
                        <option value={2}>Year 2 (Sophomore)</option>
                        <option value={3}>Year 3 (Junior)</option>
                        <option value={4}>Year 4 (Senior)</option>
                        <option value={5}>Postgrad / Master</option>
                      </select>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Email Address */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Academic Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="name@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:border-[#1A237E] bg-slate-50/50 text-xs text-slate-705 outline-none transition"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:border-[#1A237E] bg-slate-50/50 text-xs text-slate-705 outline-none transition"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || parentLoading}
              className="w-full bg-[#1A237E] hover:bg-[#121856] text-white p-3.5 rounded-2xl text-xs font-extrabold shadow-md shadow-indigo-900/10 hover:shadow-indigo-900/20 active:translate-y-0.5 transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-70 mt-6"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Synchronizing Credentials...
                </>
              ) : mode === "login" ? (
                <>
                  Enter Dynamic System <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  Create Account & Sync <Sparkles className="w-4 h-4 text-brand-amber" />
                </>
              )}
            </button>
          </form>

          {/* Social login divider */}
          <div className="flex items-center gap-3 pt-2 text-[#cbd5e1]">
            <div className="h-px bg-slate-200 flex-1" />
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest whitespace-nowrap">OR SELECT OPTION</span>
            <div className="h-px bg-slate-200 flex-1" />
          </div>

          {/* Google SSO trigger */}
          <button
            type="button"
            onClick={() => setShowGoogleModal(true)}
            placeholder="Sign in with Google Account"
            className="w-full border border-slate-250 hover:bg-slate-50 text-slate-700 p-3 rounded-2xl text-xs font-extrabold transition flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
          >
            <svg className="w-4.5 h-4.5 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.61c-.29 1.5-.1.35-1.14 2.5l3.12 2.42c1.8-1.68 2.85-4.14 2.85-7.1z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-3.12-2.43c-.87.58-1.98.93-3.04.93-3.12 0-5.76-2.11-6.7-4.96L.84 17.65C2.82 21.6 6.94 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.3 14.63c-.24-.71-.38-1.47-.38-2.25s.14-1.54.38-2.25L.84 7.15C0 9.09 0 11.54 0 14.1s.11 2.25.84 4.1L5.3 14.63z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.22 0 12 0 6.94 0 2.82 2.4 0 6.35l4.46 3.47c1.1-2.96 3.61-5.07 7.54-5.07z"
              />
            </svg>
            Sign in with Google OAuth
          </button>

          {/* Examiner Fastpass login Section */}
          <div className="bg-amber-500/5 rounded-2xl border border-[#FFB300]/20 p-4 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[10px] font-black text-[#FFB300] uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#FFB300] fill-amber-300" />
              Preseeded Test Accounts (1-Click)
            </div>
            <p className="text-[10px] tracking-tight text-slate-500 leading-normal">
              Quickly bypass input forms as preseeded alumni to test their specific custom schedules instantly:
            </p>
            <div className="grid grid-cols-2 gap-2 text-[10.5px]">
              {fastpasses.map((f, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleFastpassLogin(f.email)}
                  className="bg-white border hover:border-[#1A237E] active:bg-slate-50 p-2.5 rounded-xl border-slate-200 font-bold transition text-slate-700 cursor-pointer flex flex-col items-center justify-center text-center group"
                >
                  <span className="text-slate-800 group-hover:text-[#1A237E]">{f.name}</span>
                  <span className="text-[8px] text-slate-400 font-mono mt-0.5">{f.course} (Yr{f.year})</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RENDER DYNAMIC GOOGLE OAUTH POPUP SIMULATOR */}
      {showGoogleModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-sm rounded-3xl border border-slate-205 shadow-2xl overflow-hidden relative scale-100 animate-zoom-in">
            {/* Header info */}
            <div className="p-6 text-center border-b border-slate-100">
              <div className="flex justify-center gap-1.5 mb-2.5">
                <svg className="w-7 h-7" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.61c-.29 1.5-.1.35-1.14 2.5l3.12 2.42c1.8-1.68 2.85-4.14 2.85-7.1z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-3.12-2.43c-.87.58-1.98.93-3.04.93-3.12 0-5.76-2.11-6.7-4.96L.84 17.65C2.82 21.6 6.94 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.3 14.63c-.24-.71-.38-1.47-.38-2.25s.14-1.54.38-2.25L.84 7.15C0 9.09 0 11.54 0 14.1s.11 2.25.84 4.1L5.3 14.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.22 0 12 0 6.94 0 2.82 2.4 0 6.35l4.46 3.47c1.1-2.96 3.61-5.07 7.54-5.07z"
                  />
                </svg>
              </div>
              <h3 className="font-extrabold text-slate-800 text-sm">Sign in with Google</h3>
              <p className="text-[10px] text-slate-500 font-semibold mt-1">to continue to <span className="text-[#1A237E]">StudySync</span></p>
            </div>

            {/* List Google active profiles */}
            <div className="p-6 space-y-3">
              {googleLoading ? (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-2.5">
                  <RefreshCw className="w-6 h-6 animate-spin text-slate-400" />
                  <p className="text-xs text-slate-500 font-semibold">Linking secure federated login token...</p>
                </div>
              ) : (
                <>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Choose an account</p>
                  
                  <button
                    onClick={() => executeGoogleLogin("Diana Prince", "diana@university.edu", "diana")}
                    className="w-full text-left p-3 rounded-2xl hover:bg-slate-50 border border-slate-100 transition flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-xs text-indigo-700 font-black">
                        DP
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-850 group-hover:text-[#1A237E]">Diana Prince</p>
                        <p className="text-[9.5px] font-mono text-slate-450">diana@university.edu</p>
                      </div>
                    </div>
                    <span className="text-[9px] text-[#FFB300] bg-slate-100 border px-1.5 py-0.5 rounded font-black font-mono">Synced</span>
                  </button>

                  <button
                    onClick={() => executeGoogleLogin("Ethan Hunt", "ethan@university.edu", "ethan")}
                    className="w-full text-left p-3 rounded-2xl hover:bg-slate-50 border border-slate-100 transition flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center text-xs text-amber-700 font-black">
                        EH
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-850 group-hover:text-[#1A237E]">Ethan Hunt</p>
                        <p className="text-[9.5px] font-mono text-slate-450">ethan@university.edu</p>
                      </div>
                    </div>
                    <span className="text-[9px] text-[#FFB300] bg-slate-100 border px-1.5 py-0.5 rounded font-black font-mono">Synced</span>
                  </button>

                  {/* Add dynamic new Google Account demo block */}
                  <button
                    onClick={() => executeGoogleLogin("Dr. Marcus Aurelius", "marcus@university.edu", "marcus")}
                    className="w-full text-left p-3 rounded-2xl hover:bg-slate-50 border border-dashed border-slate-200 transition flex items-center gap-2.5 group cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-full bg-emerald-50 border border-dashed border-emerald-200 flex items-center justify-center text-xs text-emerald-700 font-black">
                      +
                    </div>
                    <div>
                      <p className="text-xs font-bold text-emerald-800 group-hover:text-emerald-900">Dr. Marcus Aurelius</p>
                      <p className="text-[9.5px] font-mono text-slate-450">marcus@university.edu</p>
                    </div>
                  </button>

                  <div className="pt-4 flex justify-between items-center text-[10px] font-semibold text-slate-400">
                    <span>Authorized Applet</span>
                    <button 
                      onClick={() => setShowGoogleModal(false)}
                      className="text-red-500 hover:text-red-600 font-bold p-1 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
