import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Sparkles, TrendingUp, ShieldCheck } from "lucide-react";

export default function IntroSplash() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const duration = 7000; // 7 seconds

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const calculatedProgress = Math.min(100, (elapsed / duration) * 100);
      setProgress(calculatedProgress);

      if (elapsed >= duration) {
        clearInterval(interval);
      }
    }, 30);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#050507] text-zinc-100 flex flex-col justify-center items-center p-6 relative overflow-hidden font-sans select-none">
      {/* Dynamic ambient backdrops */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 translate-y-1/2 w-[600px] h-[600px] bg-violet-500/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Grid Pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f1f2e0a_1px,transparent_1px),linear-gradient(to_bottom,#1f1f2e0a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      {/* Inner Container */}
      <div className="w-full max-w-xl text-center space-y-10 relative z-10 flex flex-col items-center">
        
        {/* Animated Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold tracking-[0.2em] uppercase font-mono shadow-inner shadow-emerald-500/5"
        >
          <Sparkles className="w-3 h-3 animate-pulse" />
          <span>ESTABLISHING SECURE PROTOCOLS</span>
        </motion.div>

        {/* Brand Name & Tagline */}
        <div className="space-y-3">
          <motion.h1
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
            className="text-5xl md:text-6xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-100 to-zinc-400 uppercase leading-none"
          >
            Aura Trade
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease: "easeOut", delay: 1.2 }}
            className="text-lg md:text-xl font-medium tracking-wide text-zinc-400 italic"
          >
            "The true trader's edge."
          </motion.p>
        </div>

        {/* Divider Line */}
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: "100%", opacity: 0.2 }}
          transition={{ duration: 1.2, ease: "easeInOut", delay: 2 }}
          className="h-[1px] bg-gradient-to-r from-transparent via-zinc-500 to-transparent"
        />

        {/* High Contrast Market Statistics Box */}
        <div className="w-full space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 2.5 }}
            className="space-y-4"
          >
            <div className="flex justify-between items-center text-xs font-mono tracking-widest text-zinc-500 uppercase px-1">
              <span>MARKET REALITY AUDIT</span>
              <span className="text-rose-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                CRITICAL LIMIT
              </span>
            </div>

            {/* Split Progress Block */}
            <div className="grid grid-cols-2 gap-4">
              {/* Fail Stat */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 2.8 }}
                className="bg-zinc-950/60 border border-zinc-900 rounded-2xl p-4 text-left shadow-lg"
              >
                <div className="text-rose-500 font-extrabold text-3xl md:text-4xl font-mono">99%</div>
                <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider mt-1">Traders Fail</div>
                <div className="text-[9px] text-zinc-500 mt-1 leading-normal font-sans">
                  Victim to emotional loops, unwritten rules, and zero playbook discipline.
                </div>
              </motion.div>

              {/* Survive Stat */}
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 3.3 }}
                className="bg-emerald-500/[0.02] border border-emerald-500/10 rounded-2xl p-4 text-left shadow-lg relative overflow-hidden"
              >
                <div className="absolute top-2 right-2 p-1 bg-emerald-500/10 rounded border border-emerald-500/20">
                  <TrendingUp className="w-3 h-3 text-emerald-400" />
                </div>
                <div className="text-emerald-400 font-extrabold text-3xl md:text-4xl font-mono">1%</div>
                <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider mt-1">Make It</div>
                <div className="text-[9px] text-emerald-500 mt-1 leading-normal font-sans">
                  Masters of structured risk, strict logging, and unwavering consistency.
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Welcoming Tier Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 4.2 }}
            className="p-4 rounded-xl bg-gradient-to-r from-emerald-500/5 via-emerald-500/10 to-emerald-500/5 border border-emerald-500/20 shadow-lg"
          >
            <p className="text-sm font-semibold text-emerald-300 tracking-wide font-sans">
              Welcome to the <strong className="text-white font-extrabold font-mono px-1 bg-emerald-500/20 rounded border border-emerald-400/30">1%</strong>.
            </p>
          </motion.div>
        </div>

        {/* Custom Progress Bar Loading Sequence */}
        <div className="w-full space-y-3 pt-4">
          <div className="flex justify-between items-center text-[10px] text-zinc-500 font-mono tracking-wider">
            <span className="flex items-center space-x-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>INITIALIZING COGNITIVE INTERFACES...</span>
            </span>
            <span className="text-zinc-300 font-bold">{Math.floor(progress)}%</span>
          </div>

          <div className="h-[3px] w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-900">
            <div 
              style={{ width: `${progress}%` }}
              className="h-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-violet-500 transition-all duration-75 ease-out shadow-[0_0_8px_rgba(16,185,129,0.3)]"
            />
          </div>

          {/* Secure Handshake Notice */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            transition={{ delay: 1 }}
            className="flex items-center justify-center space-x-1 text-[9px] text-zinc-500 font-mono tracking-widest uppercase"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-zinc-600" />
            <span>AUTHENTICATED CLIENT ENV // AES-256 SECURED</span>
          </motion.div>
        </div>

      </div>
    </div>
  );
}
