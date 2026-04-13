import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { AnimationOptions } from 'ngx-lottie';
import { FinanceService } from '../../services/finance.service';
import { ThemeService } from '../../services/theme.service';
import { PortfolioSummary, Asset, Alert, MarketIndex } from '../../models/finance.models';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
})
export class DashboardPage implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('miniChart') miniChartRef!: ElementRef<HTMLCanvasElement>;

  summary: PortfolioSummary | null = null;
  topAssets: Asset[] = [];
  alerts: Alert[] = [];
  marketIndices: MarketIndex[] = [];
  isLoading = true;
  selectedTimeRange = '1M';
  timeRanges = ['1D', '1W', '1M', '3M', '1Y', 'ALL'];

  lottieLoading: AnimationOptions = {
    path: 'assets/lottie/loading.json',
    loop: true,
    autoplay: true,
  };

  lottieSuccess: AnimationOptions = {
    path: 'assets/lottie/success.json',
    loop: false,
    autoplay: true,
  };

  lottieChart: AnimationOptions = {
    path: 'assets/lottie/chart.json',
    loop: true,
    autoplay: true,
  };

  portfolioHistory: number[] = [];
  portfolioLabels: string[] = [];
  chartCanvas: any;

  private subs = new Subscription();

  isDark = true;

  constructor(private financeService: FinanceService, public themeService: ThemeService) {
    this.themeService.isDark$.subscribe(d => {
      this.isDark = d;
      setTimeout(() => this.drawMiniChart(), 50);
    });
  }

  toggleTheme() {
    this.themeService.toggle();
  }

  ngOnInit() {
    const history = this.financeService.getPortfolioHistory();
    this.portfolioHistory = history.map(p => p.value);
    this.portfolioLabels = history.map(p => p.label);
    this.marketIndices = this.financeService.getMarketIndices();

    this.subs.add(
      this.financeService.getPortfolioSummary().subscribe(s => {
        this.summary = s;
        if (this.isLoading) {
          setTimeout(() => { this.isLoading = false; }, 1200);
        }
      })
    );

    this.subs.add(
      this.financeService.getAssets().subscribe(assets => {
        this.topAssets = assets
          .sort((a, b) => (b.price * b.quantity) - (a.price * a.quantity))
          .slice(0, 4);
      })
    );

    this.subs.add(
      this.financeService.getAlerts().subscribe(alerts => {
        this.alerts = alerts.filter(a => !a.read).slice(0, 3);
      })
    );
  }

  ngAfterViewInit() {
    setTimeout(() => this.drawMiniChart(), 1500);
  }

  drawMiniChart() {
    if (!this.miniChartRef) return;
    const canvas = this.miniChartRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const data = this.portfolioHistory;
    const w = canvas.width;
    const h = canvas.height;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min;

    const isDark = document.body.classList.contains('dark-theme') || !document.body.classList.contains('light-theme');
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, isDark ? 'rgba(99, 102, 241, 0.4)' : 'rgba(99, 102, 241, 0.25)');
    gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');

    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    data.forEach((val, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((val - min) / range) * (h - 10) - 5;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();
  }

  selectTimeRange(range: string) {
    this.selectedTimeRange = range;
  }

  get unreadAlertsCount(): number {
    return this.alerts.filter(a => !a.read).length;
  }

  dismissAlert(id: string) {
    this.financeService.dismissAlert(id);
  }

  formatCurrency(val: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(val);
  }

  formatCompact(val: number): string {
    if (val >= 1_000_000_000) return `$${(val / 1_000_000_000).toFixed(2)}B`;
    if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(2)}M`;
    if (val >= 1_000) return `$${(val / 1_000).toFixed(1)}K`;
    return `$${val.toFixed(2)}`;
  }

  alertSeverityColor(severity: string): string {
    return severity === 'high' ? 'danger' : severity === 'medium' ? 'warning' : 'medium';
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }
}
