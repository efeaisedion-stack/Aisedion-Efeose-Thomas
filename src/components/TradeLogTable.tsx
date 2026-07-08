import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  ChevronDown,
  ChevronUp,
  Trash2,
  Calendar,
  Layers,
  Sparkles,
  ExternalLink,
  BookOpen
} from "lucide-react";
import { Trade, ChecklistItem } from "../types";

interface TradeLogTableProps {
  trades: Trade[];
  checklist: ChecklistItem[];
  onRemoveTrade: (id: string) => void;
  onUpdateTrade: (id: string, updatedFields: Partial<Trade>) => void;
  onAddTradeTrigger?: () => void;
}

export default function TradeLogTable({ trades, checklist, onRemoveTrade, onUpdateTrade, onAddTradeTrigger }: TradeLogTableProps) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "LONG" | "SHORT">("ALL");
  const [setupFilter, setSetupFilter] = useState("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const uniqueSetups = useMemo(() => {
    const setups = new Set<string>();
    trades.forEach((t) => {
      if (t.setup) setups.add(t.setup);
    });
    return ["ALL", ...Array.from(setups)];
  }, [trades]);

  const filteredTrades = useMemo(() => {
    return [...trades]
      .sort((a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime()) // Newest first
      .filter((t) => {
        const matchesSearch =
          t.symbol.toLowerCase().includes(search.toLowerCase()) ||
          (t.setup && t.setup.toLowerCase().includes(search.toLowerCase())) ||
          (t.notes && t.notes.toLowerCase().includes(search.toLowerCase()));

        const matchesType = typeFilter === "ALL" || t.type === typeFilter;
        const matchesSetup = setupFilter === "ALL" || t.setup === setupFilter;

        return matchesSearch && matchesType && matchesSetup;
      });
  }, [trades, search, typeFilter, setupFilter]);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getGradeColor = (grade: number) => {
    if (grade >= 100) return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
    if (grade >= 66) return "text-amber-400 bg-amber-500/10 border-amber-500/20";
    return "text-rose-400 bg-rose-500/10 border-rose-500/20";
  };

  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-md" id="trade-log-section">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
          <BookOpen className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">Trade History & Gradebook</h2>
          <p className="text-xs text-zinc-400">Chronological list of completed positions with compliance scorecarding</p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5" id="filters-toolbar">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search symbol, setup, or notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-zinc-900/60 border border-zinc-800 text-zinc-200 text-xs pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-zinc-700"
            id="trade-search-input"
          />
        </div>

        {/* Type Filter */}
        <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-800">
          {(["ALL", "LONG", "SHORT"] as const).map((type) => (
            <button
              key={type}
              onClick={() => setTypeFilter(type)}
              className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold tracking-wider uppercase transition ${
                typeFilter === type
                  ? "bg-zinc-800 text-emerald-400"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Setup/Strategy Filter */}
        <div>
          <select
            value={setupFilter}
            onChange={(e) => setSetupFilter(e.target.value)}
            className="w-full bg-zinc-900/60 border border-zinc-800 text-zinc-200 text-xs px-3 py-2.5 rounded-xl focus:outline-none focus:border-zinc-700"
            id="strategy-filter-dropdown"
          >
            {uniqueSetups.map((setup) => (
              <option key={setup} value={setup} className="bg-zinc-900 text-zinc-200">
                Strategy: {setup === "ALL" ? "All Strategies" : setup}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto" id="trade-log-table-container">
        {trades.length === 0 ? (
          <div className="text-center py-16 px-4 text-zinc-500 border border-dashed border-zinc-800 rounded-2xl flex flex-col items-center justify-center bg-zinc-950/20">
            <BookOpen className="w-12 h-12 mb-4 text-emerald-500/80 stroke-[1.5]" />
            <h3 className="text-base font-bold text-zinc-200">Your Trade Journal is Empty</h3>
            <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
              You haven't logged any positions yet. Start logging your trades to audit your compliance grade and get AI behavioral analysis.
            </p>
            {onAddTradeTrigger && (
              <button
                onClick={onAddTradeTrigger}
                className="mt-5 flex items-center space-x-2 px-4.5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xs font-extrabold rounded-xl shadow-lg shadow-emerald-500/10 transition cursor-pointer"
              >
                <span>Add Your First Trade</span>
              </button>
            )}
          </div>
        ) : filteredTrades.length === 0 ? (
          <div className="text-center py-12 text-zinc-500 border border-dashed border-zinc-800 rounded-2xl">
            <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No trades matched your filter criteria.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse" id="trade-log-table">
            <thead>
              <tr className="border-b border-zinc-800 text-[10px] font-bold tracking-wider text-zinc-400 uppercase">
                <th className="py-3 px-4">Asset / Type</th>
                <th className="py-3 px-4">Dates</th>
                <th className="py-3 px-4 text-right">P&L (USD)</th>
                <th className="py-3 px-4 text-center">RR Achieved</th>
                <th className="py-3 px-4">Strategy</th>
                <th className="py-3 px-4 text-center">Compliance</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {filteredTrades.map((trade) => {
                const isExpanded = expandedId === trade.id;
                return (
                  <tr key={trade.id} className="group hover:bg-zinc-900/20 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        <span className="font-bold font-mono text-white text-sm">{trade.symbol}</span>
                        <span
                          className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-md ${
                            trade.type === "LONG"
                              ? "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20"
                              : "text-rose-400 bg-rose-500/10 border border-rose-500/20"
                          }`}
                        >
                          {trade.type}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-1.5 text-xs text-zinc-400 bg-zinc-950/45 hover:bg-zinc-950 border border-zinc-800/60 hover:border-zinc-700 px-2.5 py-1 rounded-xl transition-all duration-150 w-fit">
                        <Calendar className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        <input
                          type="date"
                          value={trade.entryDate}
                          onChange={(e) => onUpdateTrade(trade.id, { entryDate: e.target.value })}
                          className="bg-transparent text-xs text-zinc-300 font-mono focus:outline-none border-none p-0 cursor-pointer [color-scheme:dark]"
                        />
                      </div>
                    </td>
                    <td className={`py-4 px-4 text-right font-mono text-sm font-bold ${trade.pnl >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                      {trade.pnl >= 0 ? "+" : ""}${trade.pnl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-4 px-4 text-center font-mono text-xs text-zinc-300">
                      {trade.rr >= 0 ? "+" : ""}{trade.rr.toFixed(2)} R
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-1.5">
                        <Layers className="w-3.5 h-3.5 text-zinc-500" />
                        <span className="text-xs text-zinc-300 font-medium">{trade.setup}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => toggleExpand(trade.id)}
                        className={`inline-flex items-center space-x-1.5 text-xs font-bold font-mono px-2.5 py-1 rounded-full border ${getGradeColor(
                          trade.complianceGrade
                        )}`}
                      >
                        <span>{trade.complianceGrade}%</span>
                        {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => toggleExpand(trade.id)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
                          title="View Checklist Details"
                        >
                          <ChevronDown className={`w-4 h-4 transition ${isExpanded ? "rotate-180" : ""}`} />
                        </button>
                        <button
                          onClick={() => onRemoveTrade(trade.id)}
                          className="p-1.5 rounded-lg text-rose-500/50 hover:text-rose-400 hover:bg-rose-500/10 transition"
                          title="Delete Trade Log"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Expanded view detail drawers */}
      <AnimatePresence>
        {expandedId && (
          (() => {
            const trade = trades.find((t) => t.id === expandedId);
            if (!trade) return null;
            return (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 p-5 rounded-2xl bg-zinc-950 border border-zinc-800 text-zinc-300 overflow-hidden"
                id="expanded-trade-drawer"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Stats column */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Position Specs</h4>
                    <div className="grid grid-cols-2 gap-3 bg-zinc-900 p-3 rounded-xl border border-zinc-800 font-mono text-xs">
                      <div>
                        <span className="text-zinc-500 block text-[10px] uppercase">Entry Price</span>
                        <span className="font-bold text-zinc-200">${trade.entryPrice.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[10px] uppercase">Exit Price</span>
                        <span className="font-bold text-zinc-200">${trade.exitPrice.toLocaleString()}</span>
                      </div>
                      <div className="mt-1">
                        <span className="text-zinc-500 block text-[10px] uppercase">Quantity</span>
                        <span className="font-bold text-zinc-200">{trade.quantity}</span>
                      </div>
                      <div className="mt-1">
                        <span className="text-zinc-500 block text-[10px] uppercase">Est. Risk</span>
                        <span className="font-bold text-zinc-200">${trade.risk}</span>
                      </div>
                      <div className="col-span-2 border-t border-zinc-800/60 pt-2.5 mt-1 space-y-2.5 font-sans">
                        <div>
                          <span className="text-zinc-500 block text-[10px] font-mono uppercase mb-1">Entry Date</span>
                          <input
                            type="date"
                            value={trade.entryDate}
                            onChange={(e) => onUpdateTrade(trade.id, { entryDate: e.target.value })}
                            className="bg-zinc-950 border border-zinc-850 text-xs text-zinc-300 font-mono px-2 py-1.5 rounded-lg focus:outline-none focus:border-zinc-700 w-full [color-scheme:dark]"
                          />
                        </div>
                        <div>
                          <span className="text-zinc-500 block text-[10px] font-mono uppercase mb-1">Exit Date</span>
                          <input
                            type="date"
                            value={trade.exitDate}
                            onChange={(e) => onUpdateTrade(trade.id, { exitDate: e.target.value })}
                            className="bg-zinc-950 border border-zinc-850 text-xs text-zinc-300 font-mono px-2 py-1.5 rounded-lg focus:outline-none focus:border-zinc-700 w-full [color-scheme:dark]"
                          />
                        </div>
                      </div>
                    </div>
                    {trade.notes && (
                      <div className="p-3 bg-zinc-900/40 rounded-xl border border-zinc-800 text-xs">
                        <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-1">Trade Notes</span>
                        <p className="text-zinc-300 italic">"{trade.notes}"</p>
                      </div>
                    )}
                  </div>

                  {/* Checklist Compliance */}
                  <div className="col-span-2 space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Checklist Compliance Rules Verification</h4>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getGradeColor(trade.complianceGrade)}`}>
                        {trade.complianceGrade}% Rule Compliance
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {checklist.map((rule) => {
                        const met = trade.checklistAnswers[rule.id] ?? false;
                        return (
                          <div
                            key={rule.id}
                            className={`flex items-start p-2.5 rounded-xl border text-xs ${
                              met
                                ? "bg-emerald-500/5 border-emerald-500/15 text-zinc-200"
                                : "bg-rose-500/5 border-rose-500/15 text-zinc-400"
                            }`}
                          >
                            <span className={`mr-2.5 mt-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              met ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                            }`}>
                              {met ? "✓" : "✗"}
                            </span>
                            <div>
                              <span className="font-semibold block">{rule.question}</span>
                              <span className="text-[10px] text-zinc-500">{rule.description}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })()
        )}
      </AnimatePresence>
    </div>
  );
}
