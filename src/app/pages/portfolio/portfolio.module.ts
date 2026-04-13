import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { LottieComponent } from 'ngx-lottie';
import { PortfolioPage } from './portfolio.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LottieComponent,
    RouterModule.forChild([{ path: '', component: PortfolioPage }])
  ],
  declarations: [PortfolioPage]
})
export class PortfolioPageModule {}
