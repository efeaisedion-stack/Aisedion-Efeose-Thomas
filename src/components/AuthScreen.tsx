import { useState, FormEvent } from "react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { auth } from "../lib/firebase";
import { motion } from "motion/react";
import { 
  TrendingUp, 
  Mail, 
  Lock, 
  User, 
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Sparkles
} from "lucide-react";

interface AuthScreenProps {
  onAuthSuccess: () => void;
}

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formattedEmail = email.trim();

    try {
      if (isSignUp) {
        if (!displayName.trim()) {
          throw new Error("Please enter your name");
        }
        const userCred = await createUserWithEmailAndPassword(auth, formattedEmail, password);
        await updateProfile(userCred.user, {
          displayName: displayName.trim()
        });
      } else {
        await signInWithEmailAndPassword(auth, formattedEmail, password);
      }
      onAuthSuccess();
    } catch (err: any) {
      console.error("Authentication error:", err);
      let errMsg = err.message || "Authentication failed. Please check your credentials.";
      if (err.code === "auth/user-not-found" || err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        errMsg = "Invalid email or password. Please try again.";
      } else if (err.code === "auth/email-already-in-use") {
        errMsg = "This email is already registered. Please sign in instead.";
      } else if (err.code === "auth/weak-password") {
        errMsg = "Password is too weak. Please use at least 6 characters.";
      } else if (err.code === "auth/invalid-email") {
        errMsg = "Please enter a valid email address.";
      } else if (err.code === "auth/operation-not-allowed") {
        errMsg = "Email/Password sign-in is currently disabled in this project's Firebase Console. Please sign in using the Google button below, or follow the instructions to enable email authentication.";
      }
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      onAuthSuccess();
    } catch (err: any) {
      console.error("Google Authentication error:", err);
      if (err.code !== "auth/popup-closed-by-user") {
        setError(err.message || "Failed to sign in with Google.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060608] text-zinc-100 flex flex-col justify-center items-center p-4 md:p-8 lg:p-12 relative overflow-hidden font-sans select-none">
      {/* Decorative ambient background lights */}
      <div className="absolute top-1/10 left-1/10 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/10 right-1/10 w-[500px] h-[500px] bg-violet-500/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Grid container for split view */}
      <div id="auth-container" className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center relative z-10 my-auto">
        
        {/* Left Side: Dynamic Brand Introduction & Trader Statistics */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="lg:col-span-7 space-y-6 text-left lg:pr-4"
        >
          {/* Elite Access Badge */}
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="font-mono text-[10px] uppercase tracking-wider">AuraTrade Premium Console</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl lg:text-5xl font-black tracking-tight text-white uppercase leading-none">
              Aura Trade
            </h1>
            <p className="text-lg lg:text-xl font-medium tracking-tight text-zinc-400">
              The true trader's edge.
            </p>
          </div>

          {/* Statistics Block */}
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 shadow-xl backdrop-blur-sm space-y-5">
            <div className="flex items-center space-x-3 border-b border-zinc-800/60 pb-4">
              <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/25">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider font-mono">Market Reality Statistic</h4>
                <p className="text-xs text-zinc-500">Industry distribution of retail performance</p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Stat 1: 99% Fail */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-zinc-400">Emotional & Unstructured (The Crowd)</span>
                  <span className="text-rose-400 font-bold">99% Fail</span>
                </div>
                <div className="h-2 w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "99%" }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
                    className="h-full bg-gradient-to-r from-rose-500/40 to-rose-500" 
                  />
                </div>
                <p className="text-[10px] text-zinc-500 font-mono">Characterized by zero checklists, overleveraging, and emotional revenge trading.</p>
              </div>

              {/* Stat 2: 1% Succeed */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-emerald-400">Playbook Disciplined (AuraTrade Users)</span>
                  <span className="text-emerald-400 font-bold">1% Survive & Scale</span>
                </div>
                <div className="h-2 w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "1%" }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
                    className="h-full bg-emerald-400" 
                  />
                </div>
                <p className="text-[10px] text-emerald-500/80 font-mono">Strict risk controls, absolute compliance logging, and AI behavioral analysis.</p>
              </div>
            </div>

            {/* Welcoming message card */}
            <div className="mt-4 p-4 rounded-xl border border-emerald-500/10 bg-emerald-500/5/10 text-xs text-emerald-300 font-medium leading-relaxed flex items-center space-x-3">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span>
                Welcome to the <strong>1%</strong>. Establish your custom playbook rules, log every executed trade, and let AI reveal your structural compliance grade.
              </span>
            </div>
          </div>
        </motion.div>

        {/* Right Side: Credentials & Authentication form card */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="lg:col-span-5 w-full max-w-md mx-auto"
        >
          {/* Card Form */}
          <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-6 md:p-8 shadow-2xl backdrop-blur-md relative">
            <div className="text-center mb-6">
              <h2 className="text-lg font-extrabold tracking-tight text-white uppercase">
                {isSignUp ? "Establish Account" : "Console Access"}
              </h2>
              <p className="text-[11px] text-zinc-400 mt-1">
                {isSignUp 
                  ? "Define your credentials to isolate your trading dataset." 
                  : "Welcome back. Access your personal trading logs securely."
                }
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <div id="signup-name-field">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">First / Trader Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      id="signup-name-input"
                      type="text"
                      required
                      placeholder="e.g. EFEKHAN"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-zinc-700 font-sans"
                    />
                  </div>
                </div>
              )}

              <div id="email-field">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    id="email-input"
                    type="email"
                    required
                    placeholder="trader@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-zinc-700 font-mono"
                  />
                </div>
              </div>

              <div id="password-field">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    id="password-input"
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-zinc-700 font-mono"
                  />
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/10 text-rose-400 text-xs flex items-start space-x-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </motion.div>
              )}

              {/* Submit Button */}
              <button
                id="submit-auth-button"
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center space-x-2 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/40 text-zinc-950 text-xs font-extrabold rounded-xl transition duration-150 shadow-lg shadow-emerald-500/5 mt-6 cursor-pointer"
              >
                {loading ? (
                  <span className="inline-block w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <span>{isSignUp ? "Establish Account" : "Access Console"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Divider */}
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-zinc-800/60"></div>
                <span className="flex-shrink mx-4 text-[10px] text-zinc-500 font-mono uppercase tracking-widest">OR</span>
                <div className="flex-grow border-t border-zinc-800/60"></div>
              </div>

              {/* Google Sign-In Button */}
              <button
                id="google-signin-button"
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full flex items-center justify-center space-x-2.5 py-2.5 bg-zinc-950 border border-zinc-800/80 hover:bg-zinc-900 hover:border-zinc-700 hover:text-white text-zinc-300 text-xs font-bold rounded-xl transition duration-150 shadow-md cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>
            </form>

            {/* Toggle Link */}
            <div className="text-center mt-6 pt-6 border-t border-zinc-800/60">
              <button
                id="toggle-auth-mode-button"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setError(null);
                }}
                className="text-[11px] text-zinc-400 hover:text-white transition duration-150 font-medium cursor-pointer"
              >
                {isSignUp 
                  ? "Already have a registered account? Sign In" 
                  : "Don't have an account? Create a secure trading profile"
                }
              </button>
            </div>
          </div>

          {/* Security / Compliance Badge */}
          <div className="flex items-center justify-center space-x-2 mt-6 text-[10px] text-zinc-500 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-zinc-600" />
            <span>AES-256 Cloud Encryption & Isolated Secure Tenant Storage</span>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
