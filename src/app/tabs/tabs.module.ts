import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { TabsPage } from './tabs.page';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    RouterModule.forChild([
      {
        path: '',
        component: TabsPage,
        children: [
          {
            path: 'dashboard',
            loadChildren: () => import('../pages/dashboard/dashboard.module').then(m => m.DashboardPageModule)
          },
          {
            path: 'portfolio',
            loadChildren: () => import('../pages/portfolio/portfolio.module').then(m => m.PortfolioPageModule)
          },
          {
            path: 'transactions',
            loadChildren: () => import('../pages/transactions/transactions.module').then(m => m.TransactionsPageModule)
          },
          {
            path: 'analytics',
            loadChildren: () => import('../pages/analytics/analytics.module').then(m => m.AnalyticsPageModule)
          },
          {
            path: 'markets',
            loadChildren: () => import('../pages/markets/markets.module').then(m => m.MarketsPageModule)
          },
          { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
      }
    ])
  ],
  declarations: [TabsPage]
})
export class TabsModule {}
