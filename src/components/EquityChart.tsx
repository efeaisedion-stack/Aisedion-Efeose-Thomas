import { useState, useMemo, useEffect } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";
import { motion } from "motion/react";
import { DollarSign, BarChart2, TrendingUp, Calendar } from "lucide-react";
import { Trade } from "../types";

interface EquityChartProps {
  trades: Trade[];
  userId?: string;
}

export default function EquityChart({ trades, userId }: EquityChartProps) {
  const [startingBalance, setStartingBalance] = useState<number>(() => {
    const key = userId ? `auratrade_starting_balance_${userId}` : "auratrade_starting_balance_guest";
    const saved = localStorage.getItem(key);
    if (saved !== null) {
      const parsed = parseInt(saved, 10);
      if (!isNaN(parsed)) return parsed;
    }
    return 10000;
  });
  const [activeTab, setActiveTab] = useState<"equity" | "monthly">("equity");

  useEffect(() => {
    const key = userId ? `auratrade_starting_balance_${userId}` : "auratrade_starting_balance_guest";
    localStorage.setItem(key, startingBalance.toString());
  }, [startingBalance, userId]);

  useEffect(() => {
    const key = userId ? `auratrade_starting_balance_${userId}` : "auratrade_starting_balance_guest";
    const saved = localStorage.getItem(key);
    if (saved !== null) {
      const parsed = parseInt(saved, 10);
      if (!isNaN(parsed)) {
        setStartingBalance(parsed);
        return;
      }
    }
    setStartingBalance(10000);
  }, [userId]);

  // Chronologically sort trades to build the equity curve
  const chronologicalTrades = useMemo(() => {
    return [...trades].sort((a, b) => new Date(a.entryDate).getTime() - new Date(b.entryDate).getTime());
  }, [trades]);

  // Equity Curve Data
  const equityData = useMemo(() => {
    let currentBalance = startingBalance;
    const data = [
      {
        name: "Start",
        date: "Initial Balance",
        equity: currentBalance,
        pnl: 0,
        tradeIndex: 0
      }
    ];

    chronologicalTrades.forEach((trade, index) => {
      currentBalance += trade.pnl;
      data.push({
        name: `T${index + 1}`,
        date: trade.exitDate,
        equity: parseFloat(currentBalance.toFixed(2)),
        pnl: trade.pnl,
        tradeIndex: index + 1
      });
    });

    return data;
  }, [chronologicalTrades, startingBalance]);

  // Monthly Win/Loss Data
  const monthlyData = useMemo(() => {
    const monthsMap: Record<string, { month: string; wins: number; losses: number; net: number }> = {};

    trades.forEach((trade) => {
      // Parse YYYY-MM-DD to "MMM YY" (e.g., "May 26")
      const date = new Date(trade.exitDate);
      const monthName = date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });

      if (!monthsMap[monthName]) {
        monthsMap[monthName] = { month: monthName, wins: 0, losses: 0, net: 0 };
      }

      if (trade.pnl > 0) {
        monthsMap[monthName].wins += trade.pnl;
      } else {
        monthsMap[monthName].losses += Math.abs(trade.pnl);
      }
      monthsMap[monthName].net += trade.pnl;
    });

    // Chronological order for monthly data
    return Object.values(monthsMap).sort((a, b) => {
      const dateA = new Date("01 " + a.month);
      const dateB = new Date("01 " + b.month);
      return dateA.getTime() - dateB.getTime();
    });
  }, [trades]);

  const maxEquity = Math.max(...equityData.map((d) => d.equity));
  const minEquity = Math.min(...equityData.map((d) => d.equity));
  const peakProfit = maxEquity - startingBalance;

  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-md" id="equity-chart-section">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <div className="flex items-center space-x-2 text-zinc-400 mb-1">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-semibold tracking-wider uppercase">Visual Analytics</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Performance Curve</h2>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
          {/* Starting Balance Input */}
          <div className="flex items-center space-x-2 bg-zinc-950/60 border border-zinc-800 px-3 py-1.5 rounded-xl w-full sm:w-auto">
            <DollarSign className="w-4 h-4 text-zinc-400" />
            <span className="text-xs text-zinc-400 font-medium">Starting Balance:</span>
            <input
              type="number"
              value={startingBalance || ""}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "") {
                  setStartingBalance(0);
                } else {
                  setStartingBalance(Math.max(0, parseInt(val, 10) || 0));
                }
              }}
              className="bg-transparent text-sm font-bold font-mono text-white w-20 focus:outline-none focus:ring-0 text-right"
              id="starting-balance-input"
            />
          </div>

          {/* Toggle Tabs */}
          <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-800">
            <button
              onClick={() => setActiveTab("equity")}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "equity"
                  ? "bg-zinc-800 text-emerald-400 shadow"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
              id="btn-tab-equity"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Equity Curve</span>
            </button>
            <button
              onClick={() => setActiveTab("monthly")}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "monthly"
                  ? "bg-zinc-800 text-emerald-400 shadow"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
              id="btn-tab-monthly"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Monthly Win/Loss</span>
            </button>
          </div>
        </div>
      </div>

      <div className="h-72 w-full" id="chart-viewport">
        {trades.length === 0 ? (
          <div className="h-full flex flex-col justify-center items-center text-zinc-500 border-2 border-dashed border-zinc-800 rounded-2xl">
            <BarChart2 className="w-10 h-10 mb-2 opacity-50" />
            <span className="text-sm font-medium">No trading data available to plot charts</span>
          </div>
        ) : activeTab === "equity" ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={equityData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.3} />
              <XAxis
                dataKey="name"
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                domain={["auto", "auto"]}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181b",
                  borderColor: "#27272a",
                  borderRadius: "12px",
                  color: "#fafafa",
                  fontSize: "12px"
                }}
                formatter={(value: any, name: any, props: any) => {
                  if (name === "equity") {
                    return [`$${value.toLocaleString()}`, "Account Equity"];
                  }
                  return [value, name];
                }}
                labelFormatter={(label, items) => {
                  const item = items[0]?.payload;
                  if (item) {
                    return `Date: ${item.date} (${item.name})`;
                  }
                  return label;
                }}
              />
              <Area
                type="monotone"
                dataKey="equity"
                stroke="#10b981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorEquity)"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.3} />
              <XAxis
                dataKey="month"
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181b",
                  borderColor: "#27272a",
                  borderRadius: "12px",
                  color: "#fafafa",
                  fontSize: "12px"
                }}
                formatter={(value: any, name: any) => {
                  if (name === "wins") return [`+$${value.toLocaleString()}`, "Gross Wins"];
                  if (name === "losses") return [`-$${value.toLocaleString()}`, "Gross Losses"];
                  if (name === "net") return [`$${value.toLocaleString()}`, "Net P&L"];
                  return [value, name];
                }}
              />
              <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{ fontSize: "11px" }} />
              <Bar dataKey="wins" fill="#10b981" radius={[4, 4, 0, 0]} name="wins" maxBarSize={40} />
              <Bar dataKey="losses" fill="#ef4444" radius={[4, 4, 0, 0]} name="losses" maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Mini quick summary info */}
      {trades.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-zinc-800">
          <div className="flex flex-col">
            <span className="text-xs text-zinc-400 font-medium">Starting Capital</span>
            <span className="text-sm font-bold font-mono text-white mt-0.5">${startingBalance.toLocaleString()}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-zinc-400 font-medium">Max Peak Equity</span>
            <span className="text-sm font-bold font-mono text-emerald-400 mt-0.5">${maxEquity.toLocaleString()}</span>
          </div>
          <div className="flex flex-col col-span-2 sm:col-span-1">
            <span className="text-xs text-zinc-400 font-medium">Drawdown / Low Balance</span>
            <span className="text-sm font-bold font-mono text-rose-400 mt-0.5">${minEquity.toLocaleString()}</span>
          </div>
        </div>
      )}
    </div>
  );
}
