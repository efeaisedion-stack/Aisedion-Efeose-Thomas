import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { X, Plus, Info, ClipboardCheck, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Trade, ChecklistItem } from "../types";

interface AddTradeModalProps {
  checklist: ChecklistItem[];
  isOpen: boolean;
  onClose: () => void;
  onAddTrade: (trade: Omit<Trade, "id" | "complianceGrade">) => void;
}

export default function AddTradeModal({ checklist, isOpen, onClose, onAddTrade }: AddTradeModalProps) {
  const [symbol, setSymbol] = useState("");
  const [type, setType] = useState<"LONG" | "SHORT">("LONG");
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split("T")[0]);
  const [exitDate, setExitDate] = useState(new Date().toISOString().split("T")[0]);
  const [entryPrice, setEntryPrice] = useState("");
  const [exitPrice, setExitPrice] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [risk, setRisk] = useState("100");
  const [pnl, setPnl] = useState("");
  const [rr, setRr] = useState("");
  const [setup, setSetup] = useState("Support Bounce");
  const [notes, setNotes] = useState("");
  
  // Checklist Answers State
  const [checklistAnswers, setChecklistAnswers] = useState<Record<string, boolean>>({});

  // Initialize checklist answers to false
  useEffect(() => {
    const initial: Record<string, boolean> = {};
    checklist.forEach((item) => {
      initial[item.id] = false;
    });
    setChecklistAnswers(initial);
  }, [checklist, isOpen]);

  // Auto-calculate P&L and RR if possible
  const handleAutoCalc = () => {
    const entry = parseFloat(entryPrice);
    const exit = parseFloat(exitPrice);
    const q = parseFloat(quantity);
    const r = parseFloat(risk);

    if (!isNaN(entry) && !isNaN(exit) && !isNaN(q)) {
      let computedPnL = 0;
      if (type === "LONG") {
        computedPnL = (exit - entry) * q;
      } else {
        computedPnL = (entry - exit) * q;
      }
      setPnl(computedPnL.toFixed(2));

      if (!isNaN(r) && r > 0) {
        const computedRR = computedPnL / r;
        setRr(computedRR.toFixed(2));
      }
    }
  };

  // Re-run auto calc when prices/qty change
  useEffect(() => {
    handleAutoCalc();
  }, [entryPrice, exitPrice, quantity, type, risk]);

  // Live compliance grade
  const liveComplianceGrade = (() => {
    if (checklist.length === 0) return 0;
    const metCount = Object.values(checklistAnswers).filter(Boolean).length;
    return Math.round((metCount / checklist.length) * 100);
  })();

  const toggleChecklist = (id: string) => {
    setChecklistAnswers((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol.trim() || !entryPrice || !exitPrice || !pnl || !risk) {
      return;
    }

    onAddTrade({
      symbol: symbol.trim().toUpperCase(),
      type,
      entryDate,
      exitDate,
      entryPrice: parseFloat(entryPrice),
      exitPrice: parseFloat(exitPrice),
      quantity: parseFloat(quantity),
      risk: parseFloat(risk),
      pnl: parseFloat(pnl),
      rr: parseFloat(rr) || (parseFloat(pnl) / parseFloat(risk)),
      setup,
      checklistAnswers,
      notes: notes.trim()
    });

    // Reset Form
    setSymbol("");
    setEntryPrice("");
    setExitPrice("");
    setQuantity("1");
    setRisk("100");
    setPnl("");
    setRr("");
    setNotes("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-zinc-950/85 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto" id="add-trade-modal-overlay">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col my-8 max-h-[90vh]"
        id="add-trade-modal-content"
      >
        {/* Header */}
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900">
          <div className="flex items-center space-x-2.5 text-emerald-400">
            <Plus className="w-5 h-5" />
            <h2 className="text-lg font-bold text-white tracking-tight">Log Completed Position</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Section 1: Instrument & Type */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">Asset Symbol</label>
              <input
                type="text"
                required
                placeholder="e.g. BTCUSD, AAPL"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-zinc-750"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">Trade Direction</label>
              <div className="grid grid-cols-2 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
                <button
                  type="button"
                  onClick={() => setType("LONG")}
                  className={`flex items-center justify-center space-x-1 py-1.5 rounded-lg text-xs font-bold transition ${
                    type === "LONG"
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Long</span>
                </button>
                <button
                  type="button"
                  onClick={() => setType("SHORT")}
                  className={`flex items-center justify-center space-x-1 py-1.5 rounded-lg text-xs font-bold transition ${
                    type === "SHORT"
                      ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <ArrowDownRight className="w-3.5 h-3.5" />
                  <span>Short</span>
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">Setup / Strategy</label>
              <select
                value={setup}
                onChange={(e) => setSetup(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm px-3 py-2.5 rounded-xl focus:outline-none focus:border-zinc-750"
              >
                <option value="Support Bounce">Support Bounce</option>
                <option value="EMA Pullback">EMA Pullback</option>
                <option value="Breakout">Breakout</option>
                <option value="Resistance Fail">Resistance Fail</option>
                <option value="Fvg Fill">Fvg Fill</option>
              </select>
            </div>
          </div>

          {/* Section 2: Dates & Specs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">Entry Date</label>
              <input
                type="date"
                required
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-zinc-750 font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">Exit Date</label>
              <input
                type="date"
                required
                value={exitDate}
                onChange={(e) => setExitDate(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-zinc-750 font-mono"
              />
            </div>
          </div>

          {/* Section 3: Trade Sizing & calculations */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-zinc-950/40 p-5 rounded-2xl border border-zinc-800/80">
            <div>
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Entry Price</label>
              <input
                type="number"
                step="any"
                required
                placeholder="e.g. 62000"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm px-3.5 py-2 rounded-lg focus:outline-none focus:border-zinc-750 font-mono"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Exit Price</label>
              <input
                type="number"
                step="any"
                required
                placeholder="e.g. 63500"
                value={exitPrice}
                onChange={(e) => setExitPrice(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm px-3.5 py-2 rounded-lg focus:outline-none focus:border-zinc-750 font-mono"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Position Qty</label>
              <input
                type="number"
                step="any"
                required
                placeholder="e.g. 0.5"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm px-3.5 py-2 rounded-lg focus:outline-none focus:border-zinc-750 font-mono"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Risk (USD)</label>
              <input
                type="number"
                required
                placeholder="e.g. 100"
                value={risk}
                onChange={(e) => setRisk(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm px-3.5 py-2 rounded-lg focus:outline-none focus:border-zinc-750 font-mono"
              />
            </div>
          </div>

          {/* Sizing Math Outputs */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
              <span className="text-[10px] text-zinc-500 uppercase block font-bold">Auto-Calculated Net P&L</span>
              <div className={`text-lg font-bold font-mono mt-1 ${parseFloat(pnl) >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                {parseFloat(pnl) >= 0 ? "+" : ""}{parseFloat(pnl) ? `$${parseFloat(pnl).toFixed(2)}` : "$0.00"}
              </div>
            </div>
            <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
              <span className="text-[10px] text-zinc-500 uppercase block font-bold">Risk-to-Reward Ratio (RR)</span>
              <div className="text-lg font-bold font-mono text-emerald-400 mt-1">
                {parseFloat(rr) ? `${parseFloat(rr) >= 0 ? "+" : ""}${parseFloat(rr).toFixed(2)} R` : "0.00 R"}
              </div>
            </div>
          </div>

          {/* Section 4: Checklist verification */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2 text-amber-400">
                <ClipboardCheck className="w-4 h-4" />
                <h3 className="text-sm font-bold text-zinc-200">Rule Matching Checklist</h3>
              </div>
              <span className={`text-xs font-bold font-mono px-2 py-1 rounded-full border ${
                liveComplianceGrade >= 100 
                  ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" 
                  : liveComplianceGrade >= 50 
                    ? "text-amber-400 bg-amber-500/10 border-amber-500/20" 
                    : "text-rose-400 bg-rose-500/10 border-rose-500/20"
              }`}>
                Grade: {liveComplianceGrade}% Compliance
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
              {checklist.map((rule) => (
                <div
                  key={rule.id}
                  onClick={() => toggleChecklist(rule.id)}
                  className={`flex items-start p-3 rounded-xl border cursor-pointer select-none transition ${
                    checklistAnswers[rule.id]
                      ? "bg-amber-500/10 border-amber-500/30 text-white"
                      : "bg-zinc-950/60 border-zinc-850 text-zinc-400 hover:bg-zinc-950 hover:text-zinc-300"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checklistAnswers[rule.id] ?? false}
                    onChange={() => {}} // handled by div click
                    className="mr-3 mt-1 cursor-pointer accent-amber-500 rounded border-zinc-800"
                  />
                  <div>
                    <span className="font-semibold block text-xs">{rule.question}</span>
                    <span className="text-[10px] text-zinc-500">{rule.description}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">Trade Reflection & Psychological Notes</label>
            <textarea
              placeholder="Reflect on your emotional state, how the execution went, why you entered/exited, or lesson learned..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-zinc-750"
            />
          </div>

          {/* Submit */}
          <div className="pt-4 flex justify-end space-x-3 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-zinc-800 text-xs font-bold text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-zinc-950 text-xs font-extrabold rounded-xl transition animate-pulse hover:animate-none"
              id="btn-submit-trade"
            >
              Save Trade Log
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
