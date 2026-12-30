import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <header class="topbar">
      <div class="container nav-inner">
        <a routerLink="/" class="brand">
          <span class="logo-mark">N</span>
          <span>NeraTrack</span>
        </a>
        <span class="env-badge">Angular + TypeScript Demo</span>
      </div>
    </header>
    <main class="container main-content">
      <router-outlet />
    </main>
  `,
  styles: [`
    .topbar { background: #ffffff; border-bottom: 1px solid #e2e8f0; position: sticky; top: 0; z-index: 20; }
    .container { max-width: 1140px; margin: 0 auto; padding: 0 1.25rem; }
    .nav-inner { height: 60px; display: flex; justify-content: space-between; align-items: center; }
    .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; color: #0f172a; font-weight: 700; font-size: 1.15rem; }
    .logo-mark {
      width: 30px; height: 30px; border-radius: 7px; background: #0d9488; color: #ffffff;
      display: grid; place-items: center; font-weight: 800;
    }
    .env-badge { background: #f0fdfa; color: #0f766e; border: 1px solid #ccfbf1; padding: 4px 10px; border-radius: 999px; font-size: 0.78rem; font-weight: 600; }
    .main-content { padding-top: 2rem; padding-bottom: 3rem; }
  `]
})
export class App {}