import { motion } from "motion/react";
import { TrendingUp, TrendingDown, Percent, Award, ShieldAlert, BarChart3 } from "lucide-react";
import { Trade } from "../types";

interface MetricCardsProps {
  trades: Trade[];
}

export default function MetricCards({ trades }: MetricCardsProps) {
  const totalTrades = trades.length;
  
  const winningTrades = trades.filter((t) => t.pnl > 0);
  const losingTrades = trades.filter((t) => t.pnl <= 0);
  
  const winRate = totalTrades > 0 ? (winningTrades.length / totalTrades) * 100 : 0;
  
  const totalPnL = trades.reduce((sum, t) => sum + t.pnl, 0);

  // Profit Factor = Total Gross Profits / Total Gross Losses (as absolute value)
  const grossProfits = winningTrades.reduce((sum, t) => sum + t.pnl, 0);
  const grossLosses = Math.abs(losingTrades.reduce((sum, t) => sum + t.pnl, 0));
  const profitFactor = grossLosses > 0 ? grossProfits / grossLosses : totalPnL > 0 ? grossProfits : 0;

  // Average Win and Average Loss
  const avgWin = winningTrades.length > 0 ? grossProfits / winningTrades.length : 0;
  const avgLoss = losingTrades.length > 0 ? grossLosses / losingTrades.length : 0;

  // Average Reward-to-Risk of winning trades
  const avgWinRR = winningTrades.length > 0 
    ? winningTrades.reduce((sum, t) => sum + t.rr, 0) / winningTrades.length 
    : 0;

  // Profit Expectancy (per trade expectancy) = (Win Rate * Avg Win) - (Loss Rate * Avg Loss)
  // Or simpler: Total PNL / Total Trades
  const expectancyUSD = totalTrades > 0 ? totalPnL / totalTrades : 0;
  
  // Expectancy in R-Value = Total achieved RR / Total Trades
  const totalRR = trades.reduce((sum, t) => sum + t.rr, 0);
  const expectancyR = totalTrades > 0 ? totalRR / totalTrades : 0;

  const cards = [
    {
      id: "metric-pnl",
      title: "Total Net P&L",
      value: `$${totalPnL.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      description: `Out of ${totalTrades} total logged trades`,
      icon: totalPnL >= 0 ? TrendingUp : TrendingDown,
      color: totalPnL >= 0 ? "text-emerald-400 bg-zinc-900/50 border-zinc-800" : "text-rose-400 bg-zinc-900/50 border-zinc-800",
      accent: totalPnL >= 0 ? "border-emerald-500/10" : "border-rose-500/10"
    },
    {
      id: "metric-winrate",
      title: "Win Rate",
      value: `${winRate.toFixed(1)}%`,
      description: `${winningTrades.length} W - ${losingTrades.length} L`,
      icon: Percent,
      color: "text-emerald-400 bg-zinc-900/50 border-zinc-800",
      accent: "border-zinc-700",
      progress: winRate
    },
    {
      id: "metric-profitfactor",
      title: "Profit Factor",
      value: profitFactor === 0 && totalTrades === 0 ? "0.00" : profitFactor.toFixed(2),
      description: "Gross Profits / Gross Losses",
      icon: BarChart3,
      color: profitFactor >= 1.5 ? "text-emerald-400 bg-zinc-900/50 border-zinc-800" : profitFactor >= 1.0 ? "text-amber-400 bg-zinc-900/50 border-zinc-800" : "text-rose-400 bg-zinc-900/50 border-zinc-800",
      accent: profitFactor >= 1.5 ? "border-emerald-500/10" : profitFactor >= 1.0 ? "border-amber-500/10" : "border-rose-500/10",
      badge: profitFactor >= 1.5 ? "Strong" : profitFactor >= 1.0 ? "Moderate" : "Sub-Optimal"
    },
    {
      id: "metric-expectancy",
      title: "Profit Expectancy",
      value: `$${expectancyUSD.toFixed(2)}`,
      secondaryVal: `${expectancyR >= 0 ? "+" : ""}${expectancyR.toFixed(2)} R`,
      description: "Expected return average per trade",
      icon: Award,
      color: expectancyUSD >= 0 ? "text-emerald-400 bg-zinc-900/50 border-zinc-800" : "text-rose-400 bg-zinc-900/50 border-zinc-800",
      accent: expectancyUSD >= 0 ? "border-emerald-500/10" : "border-rose-500/10"
    },
    {
      id: "metric-avg-win-loss",
      title: "Average Win & Loss",
      value: `+$${avgWin.toFixed(0)} / -$${avgLoss.toFixed(0)}`,
      description: `Win/Loss ratio: ${(avgLoss > 0 ? avgWin / avgLoss : avgWin).toFixed(2)}`,
      icon: ShieldAlert,
      color: "text-zinc-300 bg-zinc-900/50 border-zinc-800",
      accent: "border-zinc-800"
    },
    {
      id: "metric-rr",
      title: "Average Winner RR",
      value: `${avgWinRR.toFixed(2)} R`,
      description: "Average risk-to-reward on wins",
      icon: Award,
      color: avgWinRR >= 2.0 ? "text-emerald-400 bg-zinc-900/50 border-zinc-800" : "text-amber-400 bg-zinc-900/50 border-zinc-800",
      accent: avgWinRR >= 2.0 ? "border-emerald-500/10" : "border-amber-500/10"
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-6 gap-4" id="metric-cards-container">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.id}
            id={card.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className={`p-4 rounded-2xl border ${card.color} flex flex-col justify-between h-36 backdrop-blur-md shadow-lg`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                  {card.title}
                </p>
                <div className="flex items-baseline space-x-1.5 mt-1">
                  <h3 className="text-lg md:text-xl font-bold font-mono tracking-tight text-white">
                    {card.value}
                  </h3>
                  {card.secondaryVal && (
                    <span className="text-[10px] font-mono font-medium text-zinc-500">
                      ({card.secondaryVal})
                    </span>
                  )}
                </div>
              </div>
              <div className={`p-1.5 rounded-xl bg-zinc-950/40 border ${card.accent}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="mt-2">
              {card.progress !== undefined ? (
                <div className="space-y-1">
                  <div className="w-full bg-zinc-950/50 rounded-full h-1.5 overflow-hidden border border-zinc-800">
                    <div
                      className="bg-green-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${card.progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-zinc-500">
                    <span>{card.description}</span>
                  </div>
                </div>
              ) : (
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-zinc-500 font-medium">
                    {card.description}
                  </span>
                  {card.badge && (
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider bg-zinc-950/60 border ${card.accent}`}>
                      {card.badge}
                    </span>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
