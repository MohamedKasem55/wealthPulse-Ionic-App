import { Component, OnInit } from '@angular/core';
import { AnimationOptions } from 'ngx-lottie';
import { FinanceService } from '../../services/finance.service';
import { Transaction } from '../../models/finance.models';

@Component({
  selector: 'app-transactions',
  templateUrl: './transactions.page.html',
  styleUrls: ['./transactions.page.scss'],
})
export class TransactionsPage implements OnInit {
  allTransactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];
  groupedTransactions: { date: string; items: Transaction[] }[] = [];
  selectedFilter = 'all';
  filters = ['all', 'buy', 'sell', 'deposit', 'withdraw', 'dividend'];
  searchQuery = '';
  isLoading = true;
  selectedTx: Transaction | null = null;
  showTxDetail = false;

  lottieSuccess: AnimationOptions = {
    path: 'assets/lottie/success.json',
    loop: false,
    autoplay: true,
  };

  lottieEmpty: AnimationOptions = {
    path: 'assets/lottie/empty.json',
    loop: true,
    autoplay: true,
  };

  // Summary stats
  get totalDeposited(): number {
    return this.allTransactions.filter(t => t.type === 'deposit').reduce((s, t) => s + t.amount, 0);
  }
  get totalWithdrawn(): number {
    return this.allTransactions.filter(t => t.type === 'withdraw').reduce((s, t) => s + t.amount, 0);
  }
  get totalInvested(): number {
    return this.allTransactions.filter(t => t.type === 'buy').reduce((s, t) => s + t.amount, 0);
  }
  get totalDividends(): number {
    return this.allTransactions.filter(t => t.type === 'dividend').reduce((s, t) => s + t.amount, 0);
  }

  constructor(private financeService: FinanceService) {}

  ngOnInit() {
    this.allTransactions = this.financeService.getTransactions();
    this.applyFilter();
    setTimeout(() => { this.isLoading = false; }, 700);
  }

  applyFilter() {
    let result = this.selectedFilter === 'all'
      ? [...this.allTransactions]
      : this.allTransactions.filter(t => t.type === this.selectedFilter);

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(t =>
        t.description.toLowerCase().includes(q) ||
        (t.assetSymbol || '').toLowerCase().includes(q) ||
        (t.assetName || '').toLowerCase().includes(q)
      );
    }

    this.filteredTransactions = result;
    this.groupTransactions(result);
  }

  groupTransactions(txs: Transaction[]) {
    const groups = new Map<string, Transaction[]>();
    txs.forEach(tx => {
      const dateStr = tx.date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      if (!groups.has(dateStr)) groups.set(dateStr, []);
      groups.get(dateStr)!.push(tx);
    });
    this.groupedTransactions = Array.from(groups.entries()).map(([date, items]) => ({ date, items }));
  }

  setFilter(f: string) {
    this.selectedFilter = f;
    this.applyFilter();
  }

  onSearch(event: any) {
    this.searchQuery = event.detail.value || '';
    this.applyFilter();
  }

  openDetail(tx: Transaction) {
    this.selectedTx = tx;
    this.showTxDetail = true;
  }

  closeDetail() {
    this.showTxDetail = false;
    this.selectedTx = null;
  }

  txIcon(type: string): string {
    const icons: Record<string, string> = {
      buy: 'arrow-down-circle', sell: 'arrow-up-circle', deposit: 'add-circle',
      withdraw: 'remove-circle', dividend: 'gift', fee: 'receipt'
    };
    return icons[type] || 'ellipse';
  }

  txColor(type: string): string {
    const colors: Record<string, string> = {
      buy: '#6366f1', sell: '#10b981', deposit: '#3b82f6',
      withdraw: '#ef4444', dividend: '#f59e0b', fee: '#6b7280'
    };
    return colors[type] || '#6b7280';
  }

  txSign(type: string): string {
    return ['sell', 'deposit', 'dividend'].includes(type) ? '+' : '-';
  }

  txAmountColor(type: string): boolean {
    return ['sell', 'deposit', 'dividend'].includes(type);
  }

  statusColor(status: string): string {
    return status === 'completed' ? '#10b981' : status === 'pending' ? '#f59e0b' : '#ef4444';
  }

  formatCurrency(val: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  }
}
