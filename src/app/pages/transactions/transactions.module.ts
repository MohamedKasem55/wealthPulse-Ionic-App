import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { LottieComponent } from 'ngx-lottie';
import { TransactionsPage } from './transactions.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LottieComponent,
    RouterModule.forChild([{ path: '', component: TransactionsPage }])
  ],
  declarations: [TransactionsPage]
})
export class TransactionsPageModule {}
