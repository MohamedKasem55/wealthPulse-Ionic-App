import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, interval } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import {
  Asset, Transaction, PortfolioSummary, ChartDataPoint,
  SpendingCategory, MarketIndex, NewsItem, Alert
} from '../models/finance.models';

@Injectable({ providedIn: 'root' })
export class FinanceService {
  private assetsSubject = new BehaviorSubject<Asset[]>(this.generateAssets());
  assets$ = this.assetsSubject.asObservable();

  private alertsSubject = new BehaviorSubject<Alert[]>(this.generateAlerts());
  alerts$ = this.alertsSubject.asObservable();

  constructor() {
    // Simulate live price updates every 3 seconds
    interval(3000).subscribe(() => {
      const updated = this.assetsSubject.value.map(a => ({
        ...a,
        price: +(a.price * (1 + (Math.random() - 0.495) * 0.008)).toFixed(2),
        change: +(a.change + (Math.random() - 0.5) * 0.5).toFixed(2),
        changePercent: +(a.changePercent + (Math.random() - 0.5) * 0.1).toFixed(2),
      }));
      this.assetsSubject.next(updated);
    });
  }

  getAssets(): Observable<Asset[]> {
    return this.assets$;
  }

  getPortfolioSummary(): Observable<PortfolioSummary> {
    return this.assets$.pipe(
      map(assets => {
        const totalValue = assets.reduce((sum, a) => sum + a.price * a.quantity, 0);
        const totalInvested = assets.reduce((sum, a) => sum + a.avgBuyPrice * a.quantity, 0);
        const totalGain = totalValue - totalInvested;
        const dayChange = assets.reduce((sum, a) => sum + a.change * a.quantity, 0);
        return {
          totalValue,
          totalInvested,
          totalGain,
          totalGainPercent: (totalGain / totalInvested) * 100,
          dayChange,
          dayChangePercent: (dayChange / (totalValue - dayChange)) * 100,
          cashBalance: 12450.75,
        };
      })
    );
  }

  getTransactions(): Transaction[] {
    return [
      { id: '1', type: 'buy', assetSymbol: 'AAPL', assetName: 'Apple Inc.', amount: 3821.50, quantity: 20, price: 191.07, date: new Date('2024-03-15'), status: 'completed', description: 'Market buy order', category: 'Investment' },
      { id: '2', type: 'sell', assetSymbol: 'TSLA', assetName: 'Tesla Inc.', amount: 1725.00, quantity: 10, price: 172.50, date: new Date('2024-03-14'), status: 'completed', description: 'Limit sell order', category: 'Investment' },
      { id: '3', type: 'deposit', amount: 5000.00, date: new Date('2024-03-13'), status: 'completed', description: 'Bank transfer', category: 'Deposit' },
      { id: '4', type: 'buy', assetSymbol: 'BTC', assetName: 'Bitcoin', amount: 8942.30, quantity: 0.133, price: 67235, date: new Date('2024-03-12'), status: 'completed', description: 'Crypto purchase', category: 'Investment' },
      { id: '5', type: 'dividend', assetSymbol: 'MSFT', assetName: 'Microsoft', amount: 87.50, date: new Date('2024-03-10'), status: 'completed', description: 'Quarterly dividend', category: 'Income' },
      { id: '6', type: 'buy', assetSymbol: 'VOO', assetName: 'Vanguard S&P 500 ETF', amount: 2134.80, quantity: 5, price: 426.96, date: new Date('2024-03-08'), status: 'completed', description: 'ETF auto-invest', category: 'Investment' },
      { id: '7', type: 'fee', amount: 12.99, date: new Date('2024-03-07'), status: 'completed', description: 'Monthly premium fee', category: 'Fee' },
      { id: '8', type: 'buy', assetSymbol: 'ETH', assetName: 'Ethereum', amount: 2948.75, quantity: 0.84, price: 3510, date: new Date('2024-03-06'), status: 'completed', description: 'Crypto purchase', category: 'Investment' },
      { id: '9', type: 'sell', assetSymbol: 'GOOGL', assetName: 'Alphabet Inc.', amount: 1567.20, quantity: 10, price: 156.72, date: new Date('2024-03-05'), status: 'completed', description: 'Take profit order', category: 'Investment' },
      { id: '10', type: 'withdraw', amount: 2000.00, date: new Date('2024-03-04'), status: 'completed', description: 'Bank withdrawal', category: 'Withdrawal' },
      { id: '11', type: 'buy', assetSymbol: 'NVDA', assetName: 'NVIDIA Corp.', amount: 4567.80, quantity: 5, price: 913.56, date: new Date('2024-03-03'), status: 'pending', description: 'Market buy order', category: 'Investment' },
      { id: '12', type: 'dividend', assetSymbol: 'AAPL', assetName: 'Apple Inc.', amount: 47.00, date: new Date('2024-03-01'), status: 'completed', description: 'Quarterly dividend', category: 'Income' },
      { id: '13', type: 'buy', assetSymbol: 'SOL', assetName: 'Solana', amount: 1893.60, quantity: 12, price: 157.80, date: new Date('2024-02-28'), status: 'completed', description: 'Crypto purchase', category: 'Investment' },
      { id: '14', type: 'fee', amount: 4.99, date: new Date('2024-02-27'), status: 'completed', description: 'Trading commission', category: 'Fee' },
      { id: '15', type: 'deposit', amount: 10000.00, date: new Date('2024-02-25'), status: 'completed', description: 'Wire transfer', category: 'Deposit' },
    ];
  }

  getPortfolioHistory(): ChartDataPoint[] {
    const base = 85000;
    const points = [];
    for (let i = 30; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const trend = (30 - i) * 420;
      const noise = (Math.random() - 0.4) * 2500;
      points.push({
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value: Math.round(base + trend + noise),
      });
    }
    return points;
  }

  getSpendingCategories(): SpendingCategory[] {
    return [
      { name: 'Stocks', amount: 42350, percentage: 38, color: '#6366f1', icon: 'trending-up' },
      { name: 'Crypto', amount: 28900, percentage: 26, color: '#f59e0b', icon: 'logo-bitcoin' },
      { name: 'ETFs', amount: 22100, percentage: 20, color: '#10b981', icon: 'analytics' },
      { name: 'Bonds', amount: 11100, percentage: 10, color: '#3b82f6', icon: 'shield-checkmark' },
      { name: 'Cash', amount: 6650, percentage: 6, color: '#8b5cf6', icon: 'cash' },
    ];
  }

  getMarketIndices(): MarketIndex[] {
    return [
      { name: 'S&P 500', symbol: 'SPX', value: 5218.19, change: 32.45, changePercent: 0.63 },
      { name: 'NASDAQ', symbol: 'NDX', value: 18285.41, change: 189.62, changePercent: 1.05 },
      { name: 'DOW JONES', symbol: 'DJI', value: 38892.80, change: -45.20, changePercent: -0.12 },
      { name: 'RUSSELL 2K', symbol: 'RUT', value: 2067.38, change: 12.88, changePercent: 0.63 },
      { name: 'VIX', symbol: 'VIX', value: 14.82, change: -0.35, changePercent: -2.31 },
      { name: 'BITCOIN', symbol: 'BTC', value: 67235, change: 1245, changePercent: 1.89 },
    ];
  }

  getNews(): NewsItem[] {
    return [
      { id: '1', title: 'Fed signals potential rate cuts in 2024 as inflation cools', source: 'Reuters', time: '2h ago', sentiment: 'positive', relatedSymbols: ['SPX', 'AAPL', 'MSFT'] },
      { id: '2', title: 'NVIDIA surpasses $2 trillion market cap on AI demand surge', source: 'Bloomberg', time: '3h ago', sentiment: 'positive', relatedSymbols: ['NVDA'] },
      { id: '3', title: 'Bitcoin ETF inflows reach record $1.2B in single day', source: 'CoinDesk', time: '5h ago', sentiment: 'positive', relatedSymbols: ['BTC', 'ETH'] },
      { id: '4', title: 'Tesla recalls 3,800 Cybertrucks over potential hazard', source: 'WSJ', time: '6h ago', sentiment: 'negative', relatedSymbols: ['TSLA'] },
      { id: '5', title: 'Apple unveils new AI features across product lineup', source: 'TechCrunch', time: '8h ago', sentiment: 'positive', relatedSymbols: ['AAPL'] },
      { id: '6', title: 'Ethereum staking yields drop below 4% amid network activity decline', source: 'Decrypt', time: '10h ago', sentiment: 'negative', relatedSymbols: ['ETH'] },
      { id: '7', title: 'Goldman Sachs raises S&P 500 year-end target to 5,600', source: 'CNBC', time: '12h ago', sentiment: 'positive', relatedSymbols: ['SPX', 'GS'] },
      { id: '8', title: 'Solana DEX volume surpasses Ethereum for first time ever', source: 'CoinDesk', time: '1d ago', sentiment: 'positive', relatedSymbols: ['SOL', 'ETH'] },
    ];
  }

  getAlerts(): Observable<Alert[]> {
    return this.alerts$;
  }

  dismissAlert(id: string) {
    const updated = this.alertsSubject.value.map(a =>
      a.id === id ? { ...a, read: true } : a
    );
    this.alertsSubject.next(updated);
  }

  private generateAssets(): Asset[] {
    return [
      { id: '1', symbol: 'AAPL', name: 'Apple Inc.', type: 'stock', price: 191.07, change: 2.34, changePercent: 1.24, quantity: 20, avgBuyPrice: 165.30, marketCap: 2940000000000, volume: 72834521, high24h: 192.10, low24h: 188.50, color: '#6366f1' },
      { id: '2', symbol: 'NVDA', name: 'NVIDIA Corp.', type: 'stock', price: 913.56, change: 24.78, changePercent: 2.79, quantity: 5, avgBuyPrice: 620.00, marketCap: 2250000000000, volume: 45621890, high24h: 918.20, low24h: 895.30, color: '#10b981' },
      { id: '3', symbol: 'MSFT', name: 'Microsoft Corp.', type: 'stock', price: 415.26, change: -3.15, changePercent: -0.75, quantity: 15, avgBuyPrice: 380.50, marketCap: 3080000000000, volume: 23145670, high24h: 420.10, low24h: 413.80, color: '#3b82f6' },
      { id: '4', symbol: 'TSLA', name: 'Tesla Inc.', type: 'stock', price: 172.50, change: -5.32, changePercent: -2.99, quantity: 8, avgBuyPrice: 225.00, marketCap: 549000000000, volume: 118234567, high24h: 180.40, low24h: 171.20, color: '#ef4444' },
      { id: '5', symbol: 'GOOGL', name: 'Alphabet Inc.', type: 'stock', price: 156.72, change: 1.89, changePercent: 1.22, quantity: 10, avgBuyPrice: 135.20, marketCap: 1970000000000, volume: 28945123, high24h: 158.30, low24h: 155.10, color: '#f59e0b' },
      { id: '6', symbol: 'BTC', name: 'Bitcoin', type: 'crypto', price: 67235, change: 1245, changePercent: 1.89, quantity: 0.133, avgBuyPrice: 45000, marketCap: 1320000000000, volume: 34567890000, high24h: 68100, low24h: 65800, color: '#f97316' },
      { id: '7', symbol: 'ETH', name: 'Ethereum', type: 'crypto', price: 3510, change: -82.50, changePercent: -2.29, quantity: 0.84, avgBuyPrice: 2800, marketCap: 421000000000, volume: 18234560000, high24h: 3620, low24h: 3480, color: '#8b5cf6' },
      { id: '8', symbol: 'SOL', name: 'Solana', type: 'crypto', price: 157.80, change: 8.90, changePercent: 5.98, quantity: 12, avgBuyPrice: 95.00, marketCap: 71200000000, volume: 4523456789, high24h: 162.40, low24h: 148.20, color: '#06b6d4' },
      { id: '9', symbol: 'VOO', name: 'Vanguard S&P 500 ETF', type: 'etf', price: 478.32, change: 3.21, changePercent: 0.68, quantity: 5, avgBuyPrice: 426.96, marketCap: 450000000000, volume: 5234567, high24h: 479.50, low24h: 475.80, color: '#14b8a6' },
      { id: '10', symbol: 'QQQ', name: 'Invesco QQQ Trust', type: 'etf', price: 445.67, change: 5.43, changePercent: 1.23, quantity: 3, avgBuyPrice: 390.00, marketCap: 250000000000, volume: 45234567, high24h: 447.20, low24h: 441.10, color: '#ec4899' },
    ];
  }

  private generateAlerts(): Alert[] {
    return [
      { id: '1', type: 'price', message: 'NVDA reached your target price of $910', time: '2m ago', read: false, severity: 'high' },
      { id: '2', type: 'portfolio', message: 'Portfolio up 2.3% today — best day this month', time: '1h ago', read: false, severity: 'medium' },
      { id: '3', type: 'price', message: 'TSLA dropped below your stop-loss at $175', time: '3h ago', read: false, severity: 'high' },
      { id: '4', type: 'news', message: 'Breaking: Fed rate decision announced', time: '5h ago', read: true, severity: 'medium' },
      { id: '5', type: 'portfolio', message: 'Monthly rebalancing reminder: portfolio drift detected', time: '1d ago', read: true, severity: 'low' },
    ];
  }

  getAssetHistory(symbol: string): ChartDataPoint[] {
    const prices: Record<string, number> = {
      AAPL: 191, NVDA: 913, MSFT: 415, TSLA: 172, GOOGL: 156,
      BTC: 67235, ETH: 3510, SOL: 157, VOO: 478, QQQ: 445
    };
    const base = prices[symbol] || 100;
    const points = [];
    for (let i = 14; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const trend = (14 - i) * (base * 0.004);
      const noise = (Math.random() - 0.45) * base * 0.03;
      points.push({
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value: +(base - (14 - i) * base * 0.004 + (14 - i) * base * 0.005 + noise).toFixed(2),
      });
    }
    return points;
  }
}
