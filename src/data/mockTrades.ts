import { Trade, ChecklistItem } from "../types";

export const DEFAULT_CHECKLIST: ChecklistItem[] = [
  {
    id: "1",
    question: "Trend Alignment",
    description: "Is this trade aligned with the higher timeframe trend (e.g., 4H or Daily)?"
  },
  {
    id: "2",
    question: "Key Level Validation",
    description: "Is the price reacting to a major Support, Resistance, Supply, or Demand zone?"
  },
  {
    id: "3",
    question: "Price Action Confirmation",
    description: "Do we have a clear trigger candle (Pin Bar, Engulfing, or structural break)?"
  },
  {
    id: "4",
    question: "Reward-to-Risk >= 2:1",
    description: "Does the setup offer a minimum mathematical reward-to-risk of 2.0?"
  },
  {
    id: "5",
    question: "Position Sizing / Risk Defined",
    description: "Is the position size correctly calculated based on max 1% account risk?"
  },
  {
    id: "6",
    question: "Calm Mindset / No FOMO",
    description: "Am I calm, objective, and entering because the plan says so, not because of FOMO?"
  }
];

export const MOCK_TRADES: Trade[] = [
  {
    id: "t1",
    symbol: "BTCUSD",
    type: "LONG",
    entryDate: "2026-05-02",
    exitDate: "2026-05-03",
    entryPrice: 58200,
    exitPrice: 60500,
    quantity: 0.1,
    risk: 100,
    pnl: 230,
    rr: 2.3,
    setup: "Support Bounce",
    checklistAnswers: { "1": true, "2": true, "3": true, "4": true, "5": true, "6": true },
    notes: "Perfect retest of the daily support level at 58k. Strong engulfing candle on the 1H timeframe. Followed rules 100%.",
    complianceGrade: 100
  },
  {
    id: "t2",
    symbol: "EURUSD",
    type: "SHORT",
    entryDate: "2026-05-08",
    exitDate: "2026-05-08",
    entryPrice: 1.0850,
    exitPrice: 1.0890,
    quantity: 100000,
    risk: 150,
    pnl: -150,
    rr: -1.0,
    setup: "Breakout",
    checklistAnswers: { "1": false, "2": true, "3": false, "4": true, "5": true, "6": false },
    notes: "Tried to short a breakout against the strong H4 uptrend. Felt some FOMO because I missed the initial leg. Got stopped out quickly.",
    complianceGrade: 50
  },
  {
    id: "t3",
    symbol: "NVDA",
    type: "LONG",
    entryDate: "2026-05-15",
    exitDate: "2026-05-18",
    entryPrice: 910,
    exitPrice: 955,
    quantity: 10,
    risk: 150,
    pnl: 450,
    rr: 3.0,
    setup: "EMA Pullback",
    checklistAnswers: { "1": true, "2": true, "3": true, "4": true, "5": true, "6": true },
    notes: "Classic pull back to the 20 EMA on the 4H chart. Beautiful hammer confirmation candle. Scaled out half at 2R and let the rest run.",
    complianceGrade: 100
  },
  {
    id: "t4",
    symbol: "BTCUSD",
    type: "SHORT",
    entryDate: "2026-05-22",
    exitDate: "2026-05-23",
    entryPrice: 62000,
    exitPrice: 63100,
    quantity: 0.1,
    risk: 100,
    pnl: -110,
    rr: -1.1,
    setup: "Resistance Fail",
    checklistAnswers: { "1": true, "2": true, "3": false, "4": false, "5": true, "6": true },
    notes: "Shorting key resistance, but the entry was premature before a clear reversal candle printed. Stopped out as momentum continued up.",
    complianceGrade: 67
  },
  {
    id: "t5",
    symbol: "ETHUSD",
    type: "LONG",
    entryDate: "2026-06-02",
    exitDate: "2026-06-04",
    entryPrice: 3200,
    exitPrice: 3450,
    quantity: 1.5,
    risk: 120,
    pnl: 375,
    rr: 3.125,
    setup: "Support Bounce",
    checklistAnswers: { "1": true, "2": true, "3": true, "4": true, "5": true, "6": true },
    notes: "Double bottom at daily demand zone. Excellent follow-through. Risk management was superb.",
    complianceGrade: 100
  },
  {
    id: "t6",
    symbol: "AAPL",
    type: "LONG",
    entryDate: "2026-06-10",
    exitDate: "2026-06-11",
    entryPrice: 185,
    exitPrice: 182,
    quantity: 40,
    risk: 120,
    pnl: -120,
    rr: -1.0,
    setup: "EMA Pullback",
    checklistAnswers: { "1": true, "2": false, "3": true, "4": true, "5": true, "6": false },
    notes: "Entered on pullback, but it was sitting in the middle of a consolidation zone (no key level). Impatient entry.",
    complianceGrade: 67
  },
  {
    id: "t7",
    symbol: "BTCUSD",
    type: "LONG",
    entryDate: "2026-06-18",
    exitDate: "2026-06-19",
    entryPrice: 64200,
    exitPrice: 67000,
    quantity: 0.15,
    risk: 150,
    pnl: 420,
    rr: 2.8,
    setup: "Breakout",
    checklistAnswers: { "1": true, "2": true, "3": true, "4": true, "5": true, "6": true },
    notes: "Clean upside breakout of a daily bull flag pattern. Re-tested and held the breakout level perfectly on the 1H. Excellent trade.",
    complianceGrade: 100
  },
  {
    id: "t8",
    symbol: "SOLUSD",
    type: "SHORT",
    entryDate: "2026-06-25",
    exitDate: "2026-06-25",
    entryPrice: 152,
    exitPrice: 157,
    quantity: 20,
    risk: 100,
    pnl: -100,
    rr: -1.0,
    setup: "Breakout",
    checklistAnswers: { "1": false, "2": false, "3": false, "4": true, "5": true, "6": false },
    notes: "Terrible revenge trade after missing a SOL pump. Shorted blindly hoping it would crash. Zero compliance with entry checklist.",
    complianceGrade: 33
  },
  {
    id: "t9",
    symbol: "NVDA",
    type: "LONG",
    entryDate: "2026-07-01",
    exitDate: "2026-07-03",
    entryPrice: 125,
    exitPrice: 132,
    quantity: 80,
    risk: 200,
    pnl: 560,
    rr: 2.8,
    setup: "EMA Pullback",
    checklistAnswers: { "1": true, "2": true, "3": true, "4": true, "5": true, "6": true },
    notes: "Superb 4H EMA pullback. Market trend was strongly bullish. Risked $200, locked in 2.8R. Perfect trade execution.",
    complianceGrade: 100
  },
  {
    id: "t10",
    symbol: "ETHUSD",
    type: "SHORT",
    entryDate: "2026-07-05",
    exitDate: "2026-07-06",
    entryPrice: 3550,
    exitPrice: 3620,
    quantity: 2.0,
    risk: 140,
    pnl: -140,
    rr: -1.0,
    setup: "Resistance Fail",
    checklistAnswers: { "1": false, "2": true, "3": true, "4": false, "5": true, "6": true },
    notes: "Tried to counter-trend short ETH. The setup did not have enough potential reward to justify the entry. Stopped out during minor pullback.",
    complianceGrade: 67
  }
];
