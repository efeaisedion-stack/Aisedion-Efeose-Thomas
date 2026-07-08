import { useState } from "react";
import { motion } from "motion/react";
import { Sparkles, HelpCircle, ShieldCheck, AlertTriangle, Play, RefreshCw, CheckCircle2 } from "lucide-react";
import { Trade, ChecklistItem, TradeAnalysis } from "../types";

interface AiAnalysisViewProps {
  trades: Trade[];
  checklist: ChecklistItem[];
}

export default function AiAnalysisView({ trades, checklist }: AiAnalysisViewProps) {
  const [analysis, setAnalysis] = useState<TradeAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalysis = async () => {
    if (trades.length === 0) {
      setError("Please log at least one completed trade to run the AI Performance Audit.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze-trades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trades, checklist })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to analyze trade journal.");
      }

      const data = await response.json();
      setAnalysis(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while calling the Gemini API on the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-md" id="ai-analysis-section">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Gemini AI Trade Audit</h2>
            <p className="text-xs text-zinc-400">Advanced algorithmic & behavioral performance coach</p>
          </div>
        </div>

        <button
          onClick={fetchAnalysis}
          disabled={loading || trades.length === 0}
          className={`flex items-center space-x-2 px-5 py-2.5 bg-violet-500 hover:bg-violet-600 active:scale-95 text-white text-xs font-bold rounded-xl shadow-lg shadow-violet-500/10 transition duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100`}
          id="btn-run-audit"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Analyzing Trading...</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Run Performance Audit</span>
            </>
          )}
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl text-xs flex items-start space-x-2 mb-6" id="audit-error">
          <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <div>
            <span className="font-bold">Audit Failed:</span> {error}
            <p className="text-[10px] text-rose-400/80 mt-1">Make sure you have your GEMINI_API_KEY set up in your secrets.</p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!analysis && !loading && (
        <div className="text-center py-12 border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/10" id="audit-empty-state">
          <Sparkles className="w-10 h-10 mx-auto mb-3 text-violet-400/40" />
          <h3 className="text-sm font-semibold text-zinc-300">Unlock Deep Trading Intelligence</h3>
          <p className="text-xs text-zinc-500 max-w-md mx-auto mt-1.5 px-4">
            Gemini will audit your trades, psychological notes, and entry checklists to discover underlying weaknesses, pattern faults, and emotional leakages.
          </p>
          {trades.length === 0 && (
            <span className="inline-block mt-3 text-[10px] text-amber-400 font-semibold px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full">
              ⚠️ Log some trades first to activate
            </span>
          )}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="space-y-4 py-8" id="audit-loading-state">
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-violet-500/15 border-t-violet-500 rounded-full animate-spin"></div>
              <Sparkles className="w-5 h-5 text-violet-400 absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 animate-pulse" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-zinc-200">Coaching Engine Active</p>
              <p className="text-xs text-zinc-400 mt-1 max-w-sm">
                Evaluating {trades.length} trades against {checklist.length} playbook rules...
              </p>
            </div>
          </div>

          <div className="max-w-md mx-auto bg-zinc-950/60 rounded-xl p-3 border border-zinc-800 text-center text-[10px] text-zinc-500 italic">
            "We are analyzing the correlation between your checklist compliance and your profit expectancy to find trading weaknesses."
          </div>
        </div>
      )}

      {/* Analysis Results View */}
      {analysis && !loading && (
        <div className="space-y-6" id="audit-results">
          {/* Summary Box */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-2xl bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-500/25 relative overflow-hidden"
          >
            <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-24 h-24 bg-violet-500/10 blur-xl rounded-full"></div>
            <h3 className="text-xs font-extrabold uppercase text-violet-400 tracking-widest mb-1.5 flex items-center space-x-1">
              <span>Coaching Review</span>
            </h3>
            <p className="text-sm text-zinc-100 leading-relaxed font-sans">{analysis.summary}</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Weaknesses Section */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center space-x-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Detected Leakages & Weaknesses</span>
              </h3>
              <div className="space-y-3">
                {analysis.weaknesses.length === 0 ? (
                  <p className="text-xs text-zinc-500">No major weaknesses identified! Keep logging trades.</p>
                ) : (
                  analysis.weaknesses.map((weak, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800 space-y-1.5 hover:border-rose-500/20 transition duration-150"
                    >
                      <h4 className="text-xs font-bold text-zinc-100">{weak.title}</h4>
                      <p className="text-xs text-zinc-400 leading-relaxed">{weak.description}</p>
                      <div className="text-[10px] text-rose-400 bg-rose-500/5 px-2.5 py-1 rounded-lg border border-rose-500/10 inline-block font-mono">
                        <span className="font-bold">Portfolio Impact:</span> {weak.impact}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Strengths Section */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Core Playbook Strengths</span>
              </h3>
              <div className="space-y-3">
                {analysis.strengths.length === 0 ? (
                  <p className="text-xs text-zinc-500">Insufficient data to identify patterns. Keep maintaining discipline.</p>
                ) : (
                  analysis.strengths.map((strength, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800 space-y-1.5 hover:border-emerald-500/20 transition duration-150"
                    >
                      <h4 className="text-xs font-bold text-zinc-100">{strength.title}</h4>
                      <p className="text-xs text-zinc-400 leading-relaxed">{strength.description}</p>
                      <div className="text-[10px] text-emerald-400 bg-emerald-500/5 px-2.5 py-1 rounded-lg border border-emerald-500/10 inline-block font-mono">
                        <span className="font-bold">Execution Benefit:</span> {strength.benefit}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Recommendations section */}
          <div className="p-5 rounded-2xl bg-zinc-900/40 border border-zinc-800 space-y-3">
            <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Actionable Action Plan</span>
            </h3>
            <ul className="space-y-2.5">
              {analysis.recommendations.map((rec, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-start text-xs text-zinc-300 leading-relaxed"
                >
                  <span className="mr-3 font-bold font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <span className="mt-0.5">{rec}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
