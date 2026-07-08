export interface ChecklistItem {
  id: string;
  question: string;
  description: string;
}

export interface Trade {
  id: string;
  symbol: string;
  type: 'LONG' | 'SHORT';
  entryDate: string; // YYYY-MM-DD
  exitDate: string; // YYYY-MM-DD
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  risk: number; // Cash risk in USD (e.g. $100)
  pnl: number; // Profit or loss in USD (e.g. +$250 or -$100)
  rr: number; // Achieved Risk-to-Reward ratio (e.g. 2.5)
  setup: string; // Strategy used (e.g. "Breakout", "Pullback")
  checklistAnswers: Record<string, boolean>; // checklistItemId -> met/not met
  notes?: string;
  complianceGrade: number; // percentage of criteria met (0 to 100)
}

export interface TradeAnalysis {
  weaknesses: {
    title: string;
    description: string;
    impact: string;
  }[];
  strengths: {
    title: string;
    description: string;
    benefit: string;
  }[];
  recommendations: string[];
  summary: string;
}
