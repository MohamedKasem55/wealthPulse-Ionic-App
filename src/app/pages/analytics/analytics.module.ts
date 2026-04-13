import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { LottieComponent } from 'ngx-lottie';
import { AnalyticsPage } from './analytics.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LottieComponent,
    RouterModule.forChild([{ path: '', component: AnalyticsPage }])
  ],
  declarations: [AnalyticsPage]
})
export class AnalyticsPageModule {}
