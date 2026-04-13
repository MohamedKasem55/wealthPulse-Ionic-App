import { Component, OnInit, AfterViewInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { AnimationOptions } from 'ngx-lottie';
import { FinanceService } from '../../services/finance.service';
import { ThemeService } from '../../services/theme.service';
import { SpendingCategory, ChartDataPoint } from '../../models/finance.models';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-analytics',
  templateUrl: './analytics.page.html',
  styleUrls: ['./analytics.page.scss'],
})
export class AnalyticsPage implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('donutChart') donutRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('performanceChart') perfRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('monthlyChart') monthlyRef!: ElementRef<HTMLCanvasElement>;

  categories: SpendingCategory[] = [];
  portfolioHistory: ChartDataPoint[] = [];
  isLoading = true;
  selectedPeriod = '1M';
  periods = ['1W', '1M', '3M', '6M', '1Y'];

  monthlyReturns = [
    { month: 'Oct', return: 4.2 }, { month: 'Nov', return: -1.8 },
    { month: 'Dec', return: 7.5 }, { month: 'Jan', return: 2.1 },
    { month: 'Feb', return: -3.2 }, { month: 'Mar', return: 8.9 },
  ];

  performanceMetrics = [
    { label: 'Sharpe Ratio', value: '1.84', description: 'Risk-adjusted return', good: true },
    { label: 'Beta', value: '1.12', description: 'Market sensitivity', good: null },
    { label: 'Alpha', value: '+2.3%', description: 'Excess return vs market', good: true },
    { label: 'Max Drawdown', value: '-12.4%', description: 'Worst peak-to-trough', good: false },
    { label: 'Win Rate', value: '67%', description: 'Profitable trades', good: true },
    { label: 'Volatility', value: '18.2%', description: 'Annual std deviation', good: null },
  ];

  lottieAnalytics: AnimationOptions = {
    path: 'assets/lottie/analytics.json',
    loop: true,
    autoplay: true,
  };

  private themeSub = new Subscription();

  constructor(private financeService: FinanceService, private themeService: ThemeService) {}

  ngOnDestroy() { this.themeSub.unsubscribe(); }

  ngOnInit() {
    this.categories = this.financeService.getSpendingCategories();
    this.portfolioHistory = this.financeService.getPortfolioHistory();
    setTimeout(() => { this.isLoading = false; }, 800);
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.drawDonut();
      this.drawPerformanceChart();
      this.drawMonthlyBar();
    }, 1000);

    this.themeSub.add(
      this.themeService.isDark$.subscribe(() => {
        setTimeout(() => {
          this.drawPerformanceChart();
          this.drawMonthlyBar();
        }, 50);
      })
    );
  }

  selectPeriod(p: string) {
    this.selectedPeriod = p;
    setTimeout(() => this.drawPerformanceChart(), 100);
  }

  drawDonut() {
    if (!this.donutRef) return;
    const canvas = this.donutRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const outerR = cx - 20;
    const innerR = outerR * 0.6;
    const total = this.categories.reduce((s, c) => s + c.amount, 0);
    let startAngle = -Math.PI / 2;
    const gap = 0.03;

    ctx.clearRect(0, 0, size, size);

    this.categories.forEach(cat => {
      const slice = (cat.amount / total) * (2 * Math.PI);
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, startAngle + gap, startAngle + slice - gap);
      ctx.arc(cx, cy, innerR, startAngle + slice - gap, startAngle + gap, true);
      ctx.closePath();
      ctx.fillStyle = cat.color;
      ctx.fill();
      startAngle += slice;
    });

    // Center text
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$111K', cx, cy - 10);
    ctx.fillStyle = '#6b7280';
    ctx.font = '11px system-ui';
    ctx.fillText('Allocated', cx, cy + 12);
  }

  drawPerformanceChart() {
    if (!this.perfRef) return;
    const canvas = this.perfRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const data = this.portfolioHistory;
    const w = canvas.width;
    const h = canvas.height;
    const padL = 8, padR = 8, padT = 8, padB = 8;
    const chartW = w - padL - padR;
    const chartH = h - padT - padB;

    const values = data.map(d => d.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min;

    const grad = ctx.createLinearGradient(0, padT, 0, h - padB);
    grad.addColorStop(0, 'rgba(99, 102, 241, 0.5)');
    grad.addColorStop(1, 'rgba(99, 102, 241, 0.0)');

    ctx.clearRect(0, 0, w, h);

    // Grid lines
    const gridColor = getComputedStyle(document.body).getPropertyValue('--wp-chart-grid').trim() || 'rgba(255,255,255,0.05)';
    for (let i = 0; i <= 4; i++) {
      const y = padT + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Area
    ctx.beginPath();
    data.forEach((d, i) => {
      const x = padL + (i / (data.length - 1)) * chartW;
      const y = padT + chartH - ((d.value - min) / range) * chartH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    const lastX = padL + chartW;
    const lastY = padT + chartH - ((values[values.length - 1] - min) / range) * chartH;
    ctx.lineTo(lastX, padT + chartH);
    ctx.lineTo(padL, padT + chartH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    data.forEach((d, i) => {
      const x = padL + (i / (data.length - 1)) * chartW;
      const y = padT + chartH - ((d.value - min) / range) * chartH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Last point dot
    ctx.beginPath();
    ctx.arc(lastX, lastY, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#6366f1';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  drawMonthlyBar() {
    if (!this.monthlyRef) return;
    const canvas = this.monthlyRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const padB = 24;
    const chartH = h - padB;
    const data = this.monthlyReturns;
    const maxAbs = Math.max(...data.map(d => Math.abs(d.return)));
    const barW = (w / data.length) * 0.5;
    const gap = (w / data.length) * 0.5;

    ctx.clearRect(0, 0, w, h);

    // Zero line
    const zeroColor = getComputedStyle(document.body).getPropertyValue('--wp-chart-grid').trim() || 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.moveTo(0, chartH / 2);
    ctx.lineTo(w, chartH / 2);
    ctx.strokeStyle = zeroColor;
    ctx.lineWidth = 1;
    ctx.stroke();

    data.forEach((d, i) => {
      const x = i * (barW + gap) + gap / 2;
      const barH = (Math.abs(d.return) / maxAbs) * (chartH / 2 - 8);
      const y = d.return >= 0 ? chartH / 2 - barH : chartH / 2;
      const color = d.return >= 0 ? '#10b981' : '#ef4444';

      const grad = ctx.createLinearGradient(0, y, 0, y + barH);
      grad.addColorStop(0, color);
      grad.addColorStop(1, color + '66');

      ctx.fillStyle = grad;
      ctx.beginPath();
      if (d.return >= 0) {
        this.roundRect(ctx, x, y, barW, barH, [4, 4, 0, 0]);
      } else {
        this.roundRect(ctx, x, y, barW, barH, [0, 0, 4, 4]);
      }
      ctx.fill();

      // Label
      ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--wp-text-dim').trim() || '#6b7280';
      ctx.font = '10px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(d.month, x + barW / 2, h - 4);
    });
  }

  roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radii: number[]) {
    ctx.moveTo(x + radii[0], y);
    ctx.lineTo(x + w - radii[1], y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radii[1]);
    ctx.lineTo(x + w, y + h - radii[2]);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radii[2], y + h);
    ctx.lineTo(x + radii[3], y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radii[3]);
    ctx.lineTo(x, y + radii[0]);
    ctx.quadraticCurveTo(x, y, x + radii[0], y);
    ctx.closePath();
  }

  metricColor(good: boolean | null): string {
    if (good === true) return '#10b981';
    if (good === false) return '#ef4444';
    return '#f59e0b';
  }

  formatCurrency(val: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(val);
  }
}
