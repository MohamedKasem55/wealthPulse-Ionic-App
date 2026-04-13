import { Component, OnInit, OnDestroy } from '@angular/core';
import { AnimationOptions } from 'ngx-lottie';
import { FinanceService } from '../../services/finance.service';
import { Asset, MarketIndex, NewsItem } from '../../models/finance.models';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-markets',
  templateUrl: './markets.page.html',
  styleUrls: ['./markets.page.scss'],
})
export class MarketsPage implements OnInit, OnDestroy {
  allAssets: Asset[] = [];
  marketIndices: MarketIndex[] = [];
  news: NewsItem[] = [];
  searchQuery = '';
  selectedCategory = 'all';
  categories = ['all', 'stock', 'crypto', 'etf'];
  isLoading = true;
  sortField: 'price' | 'changePercent' | 'marketCap' | 'volume' = 'marketCap';
  sortAsc = false;
  lastUpdated = new Date();

  lottieLoading: AnimationOptions = {
    path: 'assets/lottie/loading.json',
    loop: true,
    autoplay: true,
  };

  lottieLive: AnimationOptions = {
    path: 'assets/lottie/live.json',
    loop: true,
    autoplay: true,
  };

  private subs = new Subscription();

  constructor(private financeService: FinanceService) {}

  ngOnInit() {
    this.marketIndices = this.financeService.getMarketIndices();
    this.news = this.financeService.getNews();

    this.subs.add(
      this.financeService.getAssets().subscribe(assets => {
        this.allAssets = assets;
        this.lastUpdated = new Date();
        if (this.isLoading) setTimeout(() => { this.isLoading = false; }, 900);
      })
    );
  }

  get filteredAssets(): Asset[] {
    let result = this.selectedCategory === 'all'
      ? [...this.allAssets]
      : this.allAssets.filter(a => a.type === this.selectedCategory);

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(a =>
        a.symbol.toLowerCase().includes(q) || a.name.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      let av = 0, bv = 0;
      if (this.sortField === 'price') { av = a.price; bv = b.price; }
      else if (this.sortField === 'changePercent') { av = a.changePercent; bv = b.changePercent; }
      else if (this.sortField === 'marketCap') { av = a.marketCap || 0; bv = b.marketCap || 0; }
      else if (this.sortField === 'volume') { av = a.volume || 0; bv = b.volume || 0; }
      return this.sortAsc ? av - bv : bv - av;
    });

    return result;
  }

  setCategory(cat: string) {
    this.selectedCategory = cat;
  }

  onSearch(event: any) {
    this.searchQuery = event.detail.value || '';
  }

  toggleSort(field: 'price' | 'changePercent' | 'marketCap' | 'volume') {
    if (this.sortField === field) this.sortAsc = !this.sortAsc;
    else { this.sortField = field; this.sortAsc = false; }
  }

  sentimentColor(sentiment: string): string {
    return sentiment === 'positive' ? '#10b981' : sentiment === 'negative' ? '#ef4444' : '#6b7280';
  }

  sentimentIcon(sentiment: string): string {
    return sentiment === 'positive' ? 'trending-up' : sentiment === 'negative' ? 'trending-down' : 'remove';
  }

  formatPrice(asset: Asset): string {
    if (asset.price >= 10000) return `$${(asset.price / 1000).toFixed(1)}K`;
    if (asset.price >= 1000) return `$${asset.price.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
    return `$${asset.price.toFixed(2)}`;
  }

  formatVolume(vol: number): string {
    if (vol >= 1_000_000_000) return `${(vol / 1_000_000_000).toFixed(1)}B`;
    if (vol >= 1_000_000) return `${(vol / 1_000_000).toFixed(0)}M`;
    return `${(vol / 1_000).toFixed(0)}K`;
  }

  formatMarketCap(cap: number): string {
    if (cap >= 1_000_000_000_000) return `$${(cap / 1_000_000_000_000).toFixed(2)}T`;
    if (cap >= 1_000_000_000) return `$${(cap / 1_000_000_000).toFixed(0)}B`;
    return `$${(cap / 1_000_000).toFixed(0)}M`;
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }
}
