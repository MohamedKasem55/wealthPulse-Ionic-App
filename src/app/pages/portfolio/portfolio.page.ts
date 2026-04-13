import { Component, OnInit, OnDestroy, ViewChildren, QueryList, ElementRef, AfterViewInit } from '@angular/core';
import { AnimationOptions } from 'ngx-lottie';
import { FinanceService } from '../../services/finance.service';
import { Asset, ChartDataPoint } from '../../models/finance.models';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-portfolio',
  templateUrl: './portfolio.page.html',
  styleUrls: ['./portfolio.page.scss'],
})
export class PortfolioPage implements OnInit, OnDestroy, AfterViewInit {
  @ViewChildren('sparkline') sparklineRefs!: QueryList<ElementRef<HTMLCanvasElement>>;

  assets: Asset[] = [];
  filteredAssets: Asset[] = [];
  selectedAsset: Asset | null = null;
  assetHistory: ChartDataPoint[] = [];
  selectedFilter = 'all';
  filters = ['all', 'stock', 'crypto', 'etf'];
  sortBy = 'value';
  isLoading = true;
  showDetail = false;

  lottieEmpty: AnimationOptions = {
    path: 'assets/lottie/empty.json',
    loop: true,
    autoplay: true,
  };

  lottieRocket: AnimationOptions = {
    path: 'assets/lottie/rocket.json',
    loop: true,
    autoplay: true,
  };

  private subs = new Subscription();
  private sparklineData: Map<string, number[]> = new Map();

  constructor(private financeService: FinanceService) {}

  ngOnInit() {
    this.subs.add(
      this.financeService.getAssets().subscribe(assets => {
        this.assets = assets;
        this.applyFilter();
        if (this.isLoading) {
          setTimeout(() => { this.isLoading = false; }, 800);
        }
        // Precompute sparkline data
        assets.forEach(a => {
          if (!this.sparklineData.has(a.id)) {
            const hist = this.financeService.getAssetHistory(a.symbol);
            this.sparklineData.set(a.id, hist.map(h => h.value));
          }
        });
        setTimeout(() => this.drawAllSparklines(), 200);
      })
    );
  }

  ngAfterViewInit() {
    this.sparklineRefs.changes.subscribe(() => {
      setTimeout(() => this.drawAllSparklines(), 100);
    });
  }

  applyFilter() {
    let result = this.selectedFilter === 'all'
      ? [...this.assets]
      : this.assets.filter(a => a.type === this.selectedFilter);

    result.sort((a, b) => {
      if (this.sortBy === 'value') return (b.price * b.quantity) - (a.price * a.quantity);
      if (this.sortBy === 'gain') return this.getGainPercent(b) - this.getGainPercent(a);
      if (this.sortBy === 'change') return b.changePercent - a.changePercent;
      return 0;
    });
    this.filteredAssets = result;
  }

  setFilter(f: string) {
    this.selectedFilter = f;
    this.applyFilter();
    setTimeout(() => this.drawAllSparklines(), 200);
  }

  setSortBy(s: string) {
    this.sortBy = s;
    this.applyFilter();
  }

  selectAsset(asset: Asset) {
    this.selectedAsset = asset;
    this.assetHistory = this.financeService.getAssetHistory(asset.symbol);
    this.showDetail = true;
  }

  closeDetail() {
    this.showDetail = false;
    this.selectedAsset = null;
  }

  drawAllSparklines() {
    if (!this.sparklineRefs) return;
    this.sparklineRefs.forEach((ref, idx) => {
      const asset = this.filteredAssets[idx];
      if (!asset) return;
      const data = this.sparklineData.get(asset.id);
      if (data) this.drawSparkline(ref.nativeElement, data, asset.changePercent >= 0);
    });
  }

  drawSparkline(canvas: HTMLCanvasElement, data: number[], positive: boolean) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const color = positive ? '#10b981' : '#ef4444';

    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    data.forEach((val, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((val - min) / range) * (h - 4) - 2;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  getAssetValue(asset: Asset): number {
    return asset.price * asset.quantity;
  }

  getGain(asset: Asset): number {
    return (asset.price - asset.avgBuyPrice) * asset.quantity;
  }

  getGainPercent(asset: Asset): number {
    return ((asset.price - asset.avgBuyPrice) / asset.avgBuyPrice) * 100;
  }

  getTotalValue(): number {
    return this.assets.reduce((sum, a) => sum + this.getAssetValue(a), 0);
  }

  getWeightPercent(asset: Asset): number {
    const total = this.getTotalValue();
    return total ? (this.getAssetValue(asset) / total) * 100 : 0;
  }

  formatCurrency(val: number): string {
    if (Math.abs(val) >= 1000) {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val);
    }
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(val);
  }

  formatPrice(asset: Asset): string {
    if (asset.price >= 1000) return `$${asset.price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    return `$${asset.price.toFixed(2)}`;
  }

  typeLabel(type: string): string {
    return { stock: 'Stock', crypto: 'Crypto', etf: 'ETF', bond: 'Bond' }[type] || type;
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }
}
