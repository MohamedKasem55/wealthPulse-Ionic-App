export interface Asset {
  id: string;
  symbol: string;
  name: string;
  type: 'stock' | 'crypto' | 'etf' | 'bond';
  price: number;
  change: number;
  changePercent: number;
  quantity: number;
  avgBuyPrice: number;
  marketCap?: number;
  volume?: number;
  high24h?: number;
  low24h?: number;
  logoUrl?: string;
  color: string;
}

export interface Transaction {
  id: string;
  type: 'buy' | 'sell' | 'deposit' | 'withdraw' | 'dividend' | 'fee';
  assetSymbol?: string;
  assetName?: string;
  amount: number;
  quantity?: number;
  price?: number;
  date: Date;
  status: 'completed' | 'pending' | 'failed';
  description: string;
  category: string;
}

export interface PortfolioSummary {
  totalValue: number;
  totalInvested: number;
  totalGain: number;
  totalGainPercent: number;
  dayChange: number;
  dayChangePercent: number;
  cashBalance: number;
}

export interface ChartDataPoint {
  label: string;
  value: number;
}

export interface SpendingCategory {
  name: string;
  amount: number;
  percentage: number;
  color: string;
  icon: string;
}

export interface MarketIndex {
  name: string;
  symbol: string;
  value: number;
  change: number;
  changePercent: number;
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  time: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  relatedSymbols: string[];
}

export interface Alert {
  id: string;
  type: 'price' | 'portfolio' | 'news';
  message: string;
  time: string;
  read: boolean;
  severity: 'low' | 'medium' | 'high';
}
