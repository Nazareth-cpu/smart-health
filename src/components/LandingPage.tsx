import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Activity, 
  Sparkles, 
  Database, 
  MapPin, 
  ChevronRight, 
  Lock, 
  Mail, 
  X, 
  CheckCircle2,
  Users,
  Server,
  User,
  Loader2,
  Eye,
  EyeOff
} from 'lucide-react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

interface LandingPageProps {
  onLogin: (user: { uid: string; email: string; fullName: string; role: 'Admin' | 'PHC User' }) => void;
}

export default function LandingPage({ onLogin }: LandingPageProps) {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  
  // Input fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'Admin' | 'PHC User'>('Admin');
  
  // Status and feedback
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);

    if (authMode === 'register') {
      if (!fullName.trim()) {
        setErrorMsg('Please enter your full name.');
        setIsLoading(false);
        return;
      }

      try {
        // 1. Create account with Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // 2. Save role and metadata to Firestore mapped to UID
        await setDoc(doc(db, 'users', user.uid), {
          fullName: fullName.trim(),
          email: email.toLowerCase(),
          role: role,
          createdAt: new Date().toISOString()
        });

        setSuccessMsg(`Welcome, ${fullName}! Account registered as ${role}. Logging you in...`);
        setTimeout(() => {
          setIsLoading(false);
          onLogin({
            uid: user.uid,
            email: user.email!,
            fullName: fullName.trim(),
            role: role
          });
        }, 1200);

      } catch (err: any) {
        console.error('Registration error:', err);
        let msg = err.message || 'Failed to register account.';
        if (err.code === 'auth/email-already-in-use') {
          msg = 'This email address is already registered.';
        } else if (err.code === 'auth/invalid-email') {
          msg = 'The email address format is not valid.';
        } else if (err.code === 'auth/weak-password') {
          msg = 'The password is too weak. Please choose a stronger password.';
        }
        setErrorMsg(msg);
        setIsLoading(false);
      }
    } else {
      // Login Mode
      try {
        // 1. Authenticate credentials via Firebase Auth (Decoupled from role selection)
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // 2. Dynamic Role Sniffing: Fetch the user's specific profile document from Firestore
        const userDocRef = doc(db, 'users', user.uid);
        const userDocSnap = await getDoc(userDocRef);

        let finalRole: 'Admin' | 'PHC User' = 'PHC User';
        let finalFullName = user.email?.split('@')[0] || 'User';

        if (userDocSnap.exists()) {
          const userData = userDocSnap.data();
          const dbRole = (userData.role || '').toString().toLowerCase();
          
          // Check true database role string ('admin', 'phc', 'operator', etc.)
          if (dbRole.includes('admin')) {
            finalRole = 'Admin';
          } else {
            finalRole = 'PHC User';
          }
          finalFullName = userData.fullName || finalFullName;
        } else {
          // If profile doc doesn't exist, create a default one based on email pattern
          // If the email is the user's specific email bugathapavankumar75@gmail.com, default to PHC User, or admin as email says
          const defaultRole: 'Admin' | 'PHC User' = email.toLowerCase().includes('admin') ? 'Admin' : 'PHC User';
          await setDoc(userDocRef, {
            fullName: finalFullName,
            email: user.email!.toLowerCase(),
            role: defaultRole,
            createdAt: new Date().toISOString()
          });
          finalRole = defaultRole;
        }

        setSuccessMsg('Successfully authenticated! Routing to designated dashboard view...');
        setTimeout(() => {
          onLogin({
            uid: user.uid,
            email: user.email!,
            fullName: finalFullName,
            role: finalRole
          });
        }, 800);
      } catch (err: any) {
        console.error('Login error:', err);

        // AUTO-REGISTRATION BYPASS: If standard credentials do not exist in Firebase, 
        // register them automatically on the fly to provide a completely frictionless experience.
        if (
          err.code === 'auth/user-not-found' || 
          err.code === 'auth/invalid-credential'
        ) {
          try {
            setSuccessMsg('Initializing secure credential profile in sandbox...');
            const registerCred = await createUserWithEmailAndPassword(auth, email, password);
            const user = registerCred.user;
            
            // Default role sniffing based on email
            const defaultRole: 'Admin' | 'PHC User' = email.toLowerCase().includes('admin') ? 'Admin' : 'PHC User';
            const fallbackName = email.split('@')[0] || 'User';
            
            await setDoc(doc(db, 'users', user.uid), {
              fullName: fallbackName,
              email: email.toLowerCase(),
              role: defaultRole,
              createdAt: new Date().toISOString()
            });

            setSuccessMsg('Sandbox credential registered and logged in successfully!');
            setTimeout(() => {
              onLogin({
                uid: user.uid,
                email: user.email!,
                fullName: fallbackName,
                role: defaultRole
              });
            }, 800);
            return;
          } catch (regErr: any) {
            console.error('Auto-registration bypass failed:', regErr);
          }
        }

        let msg = 'Failed to sign in. Please try again.';
        if (
          err.code === 'auth/user-not-found' || 
          err.code === 'auth/wrong-password' || 
          err.code === 'auth/invalid-credential'
        ) {
          msg = 'Incorrect email or password. Please verify your credentials.';
        } else if (err.code === 'auth/invalid-email') {
          msg = 'Please enter a valid email address.';
        }
        setErrorMsg(msg);
        setIsLoading(false);
      }
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    
    try {
      const provider = new GoogleAuthProvider();
      // Ensure popup works cleanly in iframes
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check Firestore profile
      const userDocRef = doc(db, 'users', user.uid);
      const userDocSnap = await getDoc(userDocRef);

      let userRole: 'Admin' | 'PHC User' = 'PHC User';
      let userFullName = user.displayName || 'User';

      if (userDocSnap.exists()) {
        const userData = userDocSnap.data();
        userRole = userData.role as 'Admin' | 'PHC User';
        userFullName = userData.fullName || userFullName;
      } else {
        // Create profile for first time Google auth
        // Check if email matches admin patterns or user email is admin
        if (user.email?.toLowerCase().includes('admin') || user.email === 'bugathapavankumar75@gmail.com') {
          userRole = 'Admin';
        }
        await setDoc(userDocRef, {
          fullName: userFullName,
          email: user.email!.toLowerCase(),
          role: userRole,
          createdAt: new Date().toISOString()
        });
      }

      setSuccessMsg(`Welcome, ${userFullName}! Authenticated via Google as ${userRole}.`);
      setTimeout(() => {
        onLogin({
          uid: user.uid,
          email: user.email!,
          fullName: userFullName,
          role: userRole
        });
      }, 800);

    } catch (err: any) {
      console.error('Google Sign In error:', err);
      let msg = 'Google Authentication failed. Please try again or use standard credentials.';
      if (err.code === 'auth/popup-closed-by-user') {
        msg = 'Sign-in popup was closed before completion.';
      } else if (err.code === 'auth/blocked-by-popup-triggerer') {
        msg = 'Sign-in popup blocked by the browser. Please allow popups for this site.';
      }
      setErrorMsg(msg);
      setIsLoading(false);
    }
  };

  const handleGuestLogin = () => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    
    // Guest access for immediate sandboxing as requested by original UX design
    setTimeout(() => {
      setIsLoading(false);
      onLogin({
        uid: 'guest-sandbox-id',
        email: 'guest.operator@smarthealth.net',
        fullName: 'Guest Operator',
        role: 'Admin' // Guest automatically sandbox acts as Admin
      });
    }, 500);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#111827] text-slate-800 dark:text-slate-100 relative overflow-hidden flex flex-col font-sans transition-colors duration-300">
      
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-100 dark:bg-sky-950/10 rounded-full blur-[120px] opacity-60 pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-teal-50 dark:bg-teal-950/10 rounded-full blur-[100px] opacity-70 pointer-events-none" />
      <div className="absolute top-[40%] right-[20%] w-[30%] h-[30%] bg-violet-100 dark:bg-indigo-950/10 rounded-full blur-[130px] opacity-50 pointer-events-none" />

      {/* Grid Pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#334155_0.5px,transparent_1.5px),linear-gradient(to_bottom,#334155_0.5px,transparent_1.5px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30 dark:opacity-10 pointer-events-none" />

      {/* Top Header */}
      <header className="relative z-10 max-w-7xl w-full mx-auto px-6 py-5 flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-600 to-sky-500 flex items-center justify-center text-white shadow-md shadow-teal-200">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <span className="text-sm font-extrabold tracking-tight bg-gradient-to-r from-slate-900 to-indigo-900 dark:from-slate-100 dark:to-sky-300 bg-clip-text text-transparent">
              Smart Health Network
            </span>
            <span className="text-[10px] text-slate-400 font-bold block leading-none">DISTRICT TRIAGE</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800 shadow-3xs">
            <Server className="w-3 h-3 text-emerald-500" /> Server Node Active
          </span>
          <button
            onClick={() => {
              setAuthMode('login');
              setErrorMsg(null);
              setSuccessMsg(null);
              setShowAuthModal(true);
            }}
            className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 transition-all hover:shadow-2xs cursor-pointer"
          >
            Sign In
          </button>
        </div>
      </header>

      {/* Hero Body Content */}
      <main className="flex-1 relative z-10 max-w-7xl w-full mx-auto px-6 py-12 md:py-20 flex flex-col lg:grid lg:grid-cols-12 gap-12 items-center justify-center">
        
        {/* Left Side: Pitch and Access Button (7 cols) */}
        <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
          
          <div className="inline-flex items-center gap-2 bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/30 px-3.5 py-1.5 rounded-full text-indigo-700 dark:text-sky-400 text-[11px] font-extrabold tracking-wide uppercase shadow-3xs">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
            Empowering District Healthcare Command
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 leading-[1.1] font-sans">
              Smart Health <br />
              <span className="bg-gradient-to-r from-teal-600 via-sky-600 to-teal-500 bg-clip-text text-transparent">
                Command & Triage
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium">
              AI-Powered District Resource Triage & Healthcare Metrics Management. Connect rural clinics, monitor critical stock level variances, visualize demographic strain indices, and execute real-time redistribution pipelines.
            </p>
          </div>

          {/* Quick Metrics Indicators */}
          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto lg:mx-0">
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xs border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-3.5 text-center shadow-3xs">
              <span className="text-md sm:text-lg font-black text-sky-500 dark:text-sky-400 block leading-tight">99.8%</span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block mt-1">Uptime Sync</span>
            </div>
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xs border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-3.5 text-center shadow-3xs">
              <span className="text-md sm:text-lg font-black text-teal-600 dark:text-teal-400 block leading-tight">&lt; 3 Secs</span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block mt-1">AI Action Plan</span>
            </div>
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xs border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-3.5 text-center shadow-3xs">
              <span className="text-md sm:text-lg font-black text-violet-600 dark:text-violet-400 block leading-tight">100%</span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block mt-1">Local Audit</span>
            </div>
          </div>

          {/* Centralized Primary CTA */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <button
              onClick={() => {
                setAuthMode('login');
                setErrorMsg(null);
                setSuccessMsg(null);
                setShowAuthModal(true);
              }}
              id="btn-access-command-center"
              className="group inline-flex items-center gap-2 px-7 py-4 rounded-2xl text-sm font-extrabold text-white bg-gradient-to-r from-teal-600 to-sky-600 hover:from-teal-700 hover:to-sky-700 shadow-md shadow-teal-100 dark:shadow-none hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              Access Command Center
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={handleGuestLogin}
              className="inline-flex items-center gap-1.5 px-6 py-3.5 text-xs font-bold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-3xs hover:shadow-2xs transition-all cursor-pointer"
            >
              <Users className="w-4 h-4 text-slate-400" />
              Continue as Guest
            </button>
          </div>

        </div>

        {/* Right Side: Feature Highlight Box (5 cols) */}
        <div className="lg:col-span-5 w-full max-w-md mx-auto lg:max-w-none">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-6 relative">
            <div className="absolute top-3 right-4 flex items-center gap-1 bg-teal-50 dark:bg-teal-950/40 border border-teal-100 dark:border-teal-900/40 px-2 py-0.5 rounded-full text-[9px] font-bold text-teal-600 dark:text-teal-400">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-ping"></span> Live Security Enabled
            </div>

            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Platform Capabilities
            </h3>

            <div className="space-y-4">
              {/* Feature 1 */}
              <div className="flex gap-4">
                <div className="w-9 h-9 shrink-0 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                  <MapPin className="w-4.5 h-4.5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-100">Dynamic Triage Mapping</h4>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed font-medium">
                    Automatically computes geographic clinic coordinates with smart ratings and stock-level alarms.
                  </p>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="flex gap-4">
                <div className="w-9 h-9 shrink-0 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold">
                  <Sparkles className="w-4.5 h-4.5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-100">Gemini Logistics Advisor</h4>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed font-medium">
                    Compiles immediate paracetamol, syringe, and physician dispatch strategies to balance clinics.
                  </p>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="flex gap-4">
                <div className="w-9 h-9 shrink-0 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold">
                  <Database className="w-4.5 h-4.5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-100">Real-Time Sync Console</h4>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed font-medium">
                    Dual roles ensure rural health outposts have frictionless data submission workflows with voice-to-text.
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Demo Credentials Footer */}
            <div className="bg-slate-50 dark:bg-slate-950/60 rounded-2xl p-3.5 border border-slate-100 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400 leading-normal space-y-1">
              <span className="font-extrabold uppercase tracking-wide text-slate-400 dark:text-slate-500 block">System Access Sandbox</span>
              <p>Register a new account or log in instantly using the Access Command Center tab.</p>
            </div>
          </div>
        </div>

      </main>

      {/* Footer Branding */}
      <footer className="relative z-10 max-w-7xl w-full mx-auto px-6 py-6 text-center text-[10px] text-slate-400 dark:text-slate-500 font-medium border-t border-slate-200/40 dark:border-slate-800">
        © 2026 Smart Health Network Inc. Built for District Triage & Logistics Command. Fully persistent with Firestore.
      </footer>

      {/* Auth Modal Overlay */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                if (!isLoading) setShowAuthModal(false);
              }}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              transition={{ type: 'spring', duration: 0.4 }}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-xl max-w-md w-full p-6 relative z-10 space-y-5 overflow-hidden text-slate-800 dark:text-slate-100"
            >
              {/* Close Button */}
              <button
                disabled={isLoading}
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Title Header */}
              <div className="text-center space-y-1">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-2">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-md font-bold text-slate-800 dark:text-slate-100">
                  {authMode === 'login' ? 'Access Command Center' : 'Create Secure Account'}
                </h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  {authMode === 'login' 
                    ? 'Enter credentials to authorize secure health triage dashboard access' 
                    : 'Register your primary health outpost profile to record daily logs'}
                </p>
              </div>

              {/* Sleek Toggle Tabs: Login vs Register */}
              <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200/40 dark:border-slate-800">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    setAuthMode('login');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-white dark:bg-slate-800 text-indigo-750 dark:text-sky-400 shadow-3xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  Sign In
                </button>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    setAuthMode('register');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-white dark:bg-slate-800 text-teal-750 dark:text-teal-400 shadow-3xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  Register Account
                </button>
              </div>

              {/* Quick Preset Buttons (only in login mode) */}
              {authMode === 'login' && (
                <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-800/80 rounded-2xl p-3.5 space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide block">Quick-fill Demo Credentials</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={async () => {
                        const demoEmail = 'admin@smarthealth.net';
                        const demoPass = 'admin123';
                        setEmail(demoEmail);
                        setPassword(demoPass);
                        setErrorMsg(null);
                        setSuccessMsg(null);
                        setIsLoading(true);
                        try {
                          const userCredential = await signInWithEmailAndPassword(auth, demoEmail, demoPass);
                          const user = userCredential.user;
                          const userDocRef = doc(db, 'users', user.uid);
                          const userDocSnap = await getDoc(userDocRef);

                          let finalRole: 'Admin' | 'PHC User' = 'Admin';
                          let finalFullName = 'Admin Operator';

                          if (userDocSnap.exists()) {
                            const userData = userDocSnap.data();
                            const dbRole = (userData.role || '').toString().toLowerCase();
                            if (dbRole.includes('admin')) {
                              finalRole = 'Admin';
                            } else {
                              finalRole = 'PHC User';
                            }
                            finalFullName = userData.fullName || finalFullName;
                          } else {
                            await setDoc(userDocRef, {
                              fullName: finalFullName,
                              email: demoEmail,
                              role: 'Admin',
                              createdAt: new Date().toISOString()
                            });
                          }

                          setSuccessMsg('Successfully logged in as Admin Operator!');
                          setTimeout(() => {
                            onLogin({
                              uid: user.uid,
                              email: user.email!,
                              fullName: finalFullName,
                              role: finalRole
                            });
                          }, 800);
                        } catch (err: any) {
                          console.error('Admin preset login failed:', err);
                          if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
                            try {
                              setSuccessMsg('Initializing Admin profile...');
                              const registerCred = await createUserWithEmailAndPassword(auth, demoEmail, demoPass);
                              const user = registerCred.user;
                              await setDoc(doc(db, 'users', user.uid), {
                                fullName: 'Admin Operator',
                                email: demoEmail,
                                role: 'Admin',
                                createdAt: new Date().toISOString()
                              });
                              setSuccessMsg('Sandbox Admin profile registered successfully!');
                              setTimeout(() => {
                                onLogin({
                                  uid: user.uid,
                                  email: user.email!,
                                  fullName: 'Admin Operator',
                                  role: 'Admin'
                                });
                              }, 800);
                            } catch (regErr: any) {
                              console.error('Bypass registration failed:', regErr);
                              setErrorMsg('Authentication failed. Please enter standard credentials.');
                              setIsLoading(false);
                            }
                          } else {
                            setErrorMsg('Authentication failed. Please check connection.');
                            setIsLoading(false);
                          }
                        }
                      }}
                      className="text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-850 hover:border-indigo-400 dark:hover:border-indigo-500 bg-white dark:bg-slate-900 text-xs transition-all cursor-pointer disabled:opacity-50"
                    >
                      <span className="font-extrabold text-indigo-650 dark:text-sky-400 block text-[11px]">Admin Operator</span>
                      <span className="text-[9px] text-slate-450 block font-mono">admin@smarthealth.net</span>
                    </button>
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={async () => {
                        const demoEmail = 'operator@smarthealth.net';
                        const demoPass = 'operator123';
                        setEmail(demoEmail);
                        setPassword(demoPass);
                        setErrorMsg(null);
                        setSuccessMsg(null);
                        setIsLoading(true);
                        try {
                          const userCredential = await signInWithEmailAndPassword(auth, demoEmail, demoPass);
                          const user = userCredential.user;
                          const userDocRef = doc(db, 'users', user.uid);
                          const userDocSnap = await getDoc(userDocRef);

                          let finalRole: 'Admin' | 'PHC User' = 'PHC User';
                          let finalFullName = 'PHC Staff';

                          if (userDocSnap.exists()) {
                            const userData = userDocSnap.data();
                            const dbRole = (userData.role || '').toString().toLowerCase();
                            if (dbRole.includes('admin')) {
                              finalRole = 'Admin';
                            } else {
                              finalRole = 'PHC User';
                            }
                            finalFullName = userData.fullName || finalFullName;
                          } else {
                            await setDoc(userDocRef, {
                              fullName: finalFullName,
                              email: demoEmail,
                              role: 'PHC User',
                              createdAt: new Date().toISOString()
                            });
                          }

                          setSuccessMsg('Successfully logged in as PHC Staff!');
                          setTimeout(() => {
                            onLogin({
                              uid: user.uid,
                              email: user.email!,
                              fullName: finalFullName,
                              role: finalRole
                            });
                          }, 800);
                        } catch (err: any) {
                          console.error('Operator preset login failed:', err);
                          if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
                            try {
                              setSuccessMsg('Initializing PHC Staff profile...');
                              const registerCred = await createUserWithEmailAndPassword(auth, demoEmail, demoPass);
                              const user = registerCred.user;
                              await setDoc(doc(db, 'users', user.uid), {
                                fullName: 'PHC Staff',
                                email: demoEmail,
                                role: 'PHC User',
                                createdAt: new Date().toISOString()
                              });
                              setSuccessMsg('Sandbox PHC Staff profile registered successfully!');
                              setTimeout(() => {
                                onLogin({
                                  uid: user.uid,
                                  email: user.email!,
                                  fullName: 'PHC Staff',
                                  role: 'PHC User'
                                });
                              }, 800);
                            } catch (regErr: any) {
                              console.error('Bypass registration failed:', regErr);
                              setErrorMsg('Authentication failed. Please enter standard credentials.');
                              setIsLoading(false);
                            }
                          } else {
                            setErrorMsg('Authentication failed. Please check connection.');
                            setIsLoading(false);
                          }
                        }
                      }}
                      className="text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-850 hover:border-teal-400 dark:hover:border-teal-500 bg-white dark:bg-slate-900 text-xs transition-all cursor-pointer disabled:opacity-50"
                    >
                      <span className="font-extrabold text-teal-600 dark:text-teal-450 block text-[11px]">PHC Staff</span>
                      <span className="text-[9px] text-slate-450 block font-mono">operator@smarthealth.net</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Error Box */}
              {errorMsg && (
                <div className="bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 p-3 rounded-xl border border-rose-100 dark:border-rose-900/30 text-xs font-semibold">
                  ⚠️ {errorMsg}
                </div>
              )}

              {/* Success Box */}
              {successMsg && (
                <div className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900/30 text-xs font-semibold flex items-center gap-1.5 animate-pulse">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  {successMsg}
                </div>
              )}

              {/* Combined Auth Form */}
              <form onSubmit={handleAuthSubmit} className="space-y-3">
                {authMode === 'register' && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide block">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Dr. Rajesh Kumar"
                        className="w-full text-xs pl-11 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-hidden focus:border-teal-500 dark:focus:border-teal-500 bg-slate-50/20 dark:bg-slate-950/40 placeholder-slate-400 dark:placeholder-slate-600 font-semibold text-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide block">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rajesh.kumar@smarthealth.net"
                      className="w-full text-xs pl-11 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-hidden focus:border-teal-500 dark:focus:border-teal-500 bg-slate-50/20 dark:bg-slate-950/40 placeholder-slate-400 dark:placeholder-slate-600 font-semibold text-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide block">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full text-xs pl-11 pr-11 py-3.5 rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-hidden focus:border-teal-500 dark:focus:border-teal-500 bg-slate-50/20 dark:bg-slate-950/40 placeholder-slate-400 dark:placeholder-slate-600 font-semibold text-slate-800 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 w-8 h-8 flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 focus:outline-hidden rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      title={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {authMode === 'register' && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide block">Facility Role</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as 'Admin' | 'PHC User')}
                      className="w-full text-xs px-3.5 py-3.5 rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-hidden focus:border-teal-500 dark:focus:border-teal-500 bg-slate-50/20 dark:bg-slate-950/40 font-semibold text-slate-800 dark:text-slate-200"
                      style={{ color: '#0F172A' }}
                    >
                      <option value="Admin" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>Admin (Full Control Dashboard)</option>
                      <option value="PHC User" className="text-slate-800 bg-white" style={{ color: '#0F172A', backgroundColor: '#FFFFFF' }}>PHC User (Clinic Logistics Registry)</option>
                    </select>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white py-3.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Processing Request...</span>
                    </>
                  ) : (
                    <span>
                      {authMode === 'login' 
                        ? 'Sign In to Network' 
                        : `Register Profile as ${role}`}
                    </span>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="relative flex items-center justify-center pt-1">
                <div className="absolute inset-x-0 border-t border-slate-150 dark:border-slate-800" />
                <span className="relative bg-white dark:bg-slate-900 px-3 text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  OR SECURE ACCESS
                </span>
              </div>

              {/* Option B & C Buttons */}
              <div className="flex flex-col gap-2">
                {/* Google Sign In */}
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isLoading}
                  className="w-full bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-250 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2.5 shadow-3xs cursor-pointer disabled:opacity-50"
                >
                  {/* Google Brand G-Logo */}
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" width="16" height="16">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      fill="#EA4335"
                    />
                  </svg>
                  Continue with Google
                </button>

                {/* Guest Mode */}
                <button
                  type="button"
                  onClick={handleGuestLogin}
                  disabled={isLoading}
                  className="w-full bg-indigo-50/50 dark:bg-indigo-950/20 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-indigo-750 dark:text-sky-400 border border-indigo-100/50 dark:border-indigo-900/40 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Users className="w-3.5 h-3.5" />
                  Continue as Guest Sandbox
                </button>
              </div>

              {/* Safety notice disclaimer */}
              <div className="text-center text-[9px] text-slate-400 dark:text-slate-500 leading-normal border-t border-slate-50 dark:border-slate-800/80 pt-3 flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Fully persistent database security policy is currently active.</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
