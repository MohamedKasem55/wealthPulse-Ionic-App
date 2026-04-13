import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { LottieComponent } from 'ngx-lottie';
import { MarketsPage } from './markets.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LottieComponent,
    RouterModule.forChild([{ path: '', component: MarketsPage }])
  ],
  declarations: [MarketsPage]
})
export class MarketsPageModule {}
