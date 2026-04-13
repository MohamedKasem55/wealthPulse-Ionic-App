import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private isDark = new BehaviorSubject<boolean>(false);
  isDark$ = this.isDark.asObservable();

  constructor() {
    const saved = localStorage.getItem('wp-theme');
    const dark = saved !== null ? saved === 'dark' : false;
    this.applyTheme(dark);
  }

  toggle() {
    this.applyTheme(!this.isDark.value);
  }

  private applyTheme(dark: boolean) {
    this.isDark.next(dark);
    document.body.classList.toggle('dark-theme', dark);
    document.body.classList.toggle('light-theme', !dark);
    localStorage.setItem('wp-theme', dark ? 'dark' : 'light');
  }

  get currentIsDark(): boolean {
    return this.isDark.value;
  }
}
