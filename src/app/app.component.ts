import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'esd-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell">
      <aside class="sidebar">
        <a class="brand" routerLink="/" aria-label="Relay home">
          <span class="brand-mark">r</span><span class="brand-name">relay<span>.</span></span>
        </a>
        <div class="workspace-switcher"><span class="workspace-avatar">AC</span><span class="workspace-copy"><strong>Acme Corporation</strong><small>Enterprise workspace</small></span><span class="chevron">⌄</span></div>
        <div class="nav-label">WORKSPACE</div>
        <nav class="main-nav" aria-label="Main navigation">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }"><span class="nav-icon">▦</span> Overview</a>
          <a routerLink="/incidents" routerLinkActive="active"><span class="nav-icon">◉</span> Incidents <span class="nav-count">6</span></a>
          <a class="muted-link" href="javascript:void(0)" (click)="showNotice('Service requests module is coming soon.')"><span class="nav-icon">▤</span> Service requests</a>
          <a class="muted-link" href="javascript:void(0)" (click)="showNotice('Assets module is coming soon.')"><span class="nav-icon">▣</span> Assets</a>
          <a class="muted-link" href="javascript:void(0)" (click)="showNotice('Knowledge base module is coming soon.')"><span class="nav-icon">▧</span> Knowledge base</a>
        </nav>
        <div class="nav-label nav-label-spaced">MANAGE</div>
        <nav class="main-nav" aria-label="Management navigation">
          <a class="muted-link" href="javascript:void(0)" (click)="showNotice('Reports module is coming soon.')"><span class="nav-icon">⌁</span> Reports</a>
          <a class="muted-link" href="javascript:void(0)" (click)="showNotice('Settings module is coming soon.')"><span class="nav-icon">⚙</span> Settings</a>
        </nav>
        <div class="sidebar-bottom"><div class="help-card"><div class="help-icon">?</div><strong>Need a hand?</strong><p>Visit the help centre for guides and support.</p><a href="javascript:void(0)" (click)="showNotice('Help centre demo link.')">Open help centre ↗</a></div><div class="user-card"><div class="avatar avatar-purple">PS</div><div class="user-copy"><strong>Priya Shah</strong><small>Service desk lead</small></div><button class="icon-button" type="button" aria-label="User menu" (click)="showNotice('Profile menu demo.')">···</button></div></div>
      </aside>
      <main class="main-area">
        <header class="topbar"><div class="breadcrumb">Workspace <span>/</span> <strong>Incident management</strong></div><div class="top-actions"><span class="environment"><i></i> Demo environment</span><button class="icon-button notification-button" aria-label="Notifications" (click)="showNotice('You are all caught up.')">♧<b></b></button><div class="avatar avatar-purple top-avatar">PS</div></div></header>
        <router-outlet />
        @if (notice()) { <div class="toast" role="status"><span>✓</span>{{ notice() }}<button (click)="notice.set('')" aria-label="Dismiss">×</button></div> }
      </main>
    </div>
  `
})
export class AppComponent {
  readonly notice = signal('');
  showNotice(message: string): void {
    this.notice.set(message);
    window.setTimeout(() => this.notice.set(''), 3200);
  }
}
