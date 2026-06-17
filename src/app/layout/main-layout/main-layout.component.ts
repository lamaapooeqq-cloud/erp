import { Component, inject, signal, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { ChatbotComponent } from '../../features/chatbot/chatbot.component';
import { NotificationBellComponent } from '../../features/notifications/notification-bell.component';
import { filter } from 'rxjs/operators';

interface NavItem {
  label: string;
  icon: string;
  path: string;
  color: string;
  exact?: boolean;
}

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ChatbotComponent, NotificationBellComponent],
  template: `
    <div class="flex h-screen overflow-hidden" style="background: radial-gradient(ellipse at 20% 10%, rgba(99,102,241,0.1) 0%, transparent 55%), radial-gradient(ellipse at 80% 90%, rgba(139,92,246,0.08) 0%, transparent 55%), radial-gradient(ellipse at 60% 40%, rgba(14,165,233,0.05) 0%, transparent 45%), #f1f5f9;">

      <!-- ── Sidebar ──────────────────────────────────────── -->
      <aside class="w-64 flex-shrink-0 flex flex-col relative overflow-hidden"
             style="background: linear-gradient(160deg, #0a0a1a 0%, #110c2e 45%, #0d0d20 100%);">

        <!-- decorative top glow -->
        <div class="absolute -top-20 -left-20 w-64 h-64 rounded-full blur-3xl pointer-events-none"
             style="background: radial-gradient(circle, rgba(99,102,241,0.35) 0%, transparent 70%);"></div>
        <div class="absolute top-20 -right-10 w-32 h-32 rounded-full blur-2xl pointer-events-none"
             style="background: radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%);"></div>

        <!-- Logo -->
        <div class="relative z-10 px-5 py-5">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 animate-glow"
                 style="background: linear-gradient(135deg, #6366f1, #8b5cf6);">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18"/>
              </svg>
            </div>
            <div>
              <p class="text-white font-bold text-base leading-tight tracking-tight">ITC ERP</p>
              <p class="text-xs mt-0.5" style="color: rgba(165,180,252,0.7);">Удирдлагын систем</p>
            </div>
          </div>
        </div>

        <!-- thin gradient divider -->
        <div class="mx-5 h-px mb-4" style="background: linear-gradient(90deg, rgba(99,102,241,0.5), rgba(139,92,246,0.3), transparent);"></div>

        <!-- Nav -->
        <nav class="relative z-10 flex-1 px-3 overflow-y-auto pb-4 space-y-4">
          @for (group of navGroups; track group.label) {
            <div>
              <p class="text-[10px] font-bold uppercase tracking-widest px-3 pb-1.5 pt-1"
                 style="color: rgba(148,163,184,0.4)">{{ group.label }}</p>
              @for (item of group.items; track item.path) {
                <a [routerLink]="item.path"
                   routerLinkActive="nav-active"
                   [routerLinkActiveOptions]="{exact: item.exact ?? false}"
                   class="nav-item flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group relative mb-0.5">
                  <div class="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all"
                       [style]="'background:' + item.color + '18'">
                    <span class="w-4 h-4 transition-all" [style]="'color:' + item.color" [innerHTML]="item.icon"></span>
                  </div>
                  <span class="text-sm font-medium transition-colors" style="color: rgba(203,213,225,0.75);">
                    {{ item.label }}
                  </span>
                </a>
              }
            </div>
          }
        </nav>

        <!-- Bottom divider -->
        <div class="mx-5 h-px" style="background: linear-gradient(90deg, transparent, rgba(99,102,241,0.3), rgba(139,92,246,0.2), transparent);"></div>

        <!-- User card -->
        @if (user()) {
          <div class="relative z-10 p-4">
            <div class="rounded-2xl p-3 flex items-center gap-3"
                 style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.07);">
              <div class="relative flex-shrink-0">
                <div class="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold"
                     [style]="'background: linear-gradient(135deg, ' + data.getAvatarColor(user()!.id) + ', ' + data.getAvatarColor(user()!.id) + 'cc)'">
                  {{ data.getInitials(user()!.name) }}
                </div>
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-white text-xs font-semibold truncate">{{ user()!.name.split(' ')[0] }}</p>
                <p class="text-xs truncate mt-0.5" style="color: rgba(148,163,184,0.8);">{{ user()!.role }}</p>
              </div>
              <button (click)="logout()" title="Гарах"
                class="w-7 h-7 rounded-lg flex items-center justify-center transition-all flex-shrink-0"
                style="color: rgba(148,163,184,0.6);"
                onmouseenter="this.style.background='rgba(239,68,68,0.15)'; this.style.color='#f87171'"
                onmouseleave="this.style.background=''; this.style.color='rgba(148,163,184,0.6)'">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                </svg>
              </button>
            </div>
          </div>
        }
      </aside>

      <!-- ── Main ─────────────────────────────────────────── -->
      <div class="flex-1 flex flex-col min-w-0 overflow-hidden">

        <!-- Top header — no backdrop-filter: it creates a stacking context that traps fixed-positioned children -->
        <header class="h-16 flex items-center justify-between px-6 flex-shrink-0 relative"
                style="background: rgba(241,245,249,0.97); border-bottom: 1px solid rgba(226,232,240,0.6); box-shadow: 0 1px 8px rgba(0,0,0,0.04);">
          <div>
            <h1 class="font-bold text-lg text-gradient">{{ pageTitle() }}</h1>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-xs font-medium px-3 py-1.5 rounded-full"
                  style="background: rgba(99,102,241,0.08); color: #6366f1; border: 1px solid rgba(99,102,241,0.15);">
              {{ today }}
            </span>
            <app-notification-bell />
            @if (user()) {
              <div class="flex items-center gap-2 px-3 py-1.5 rounded-full"
                   style="background: rgba(255,255,255,0.8); border: 1px solid rgba(226,232,240,0.7);">
                <div class="w-6 h-6 rounded-lg flex items-center justify-center text-white text-[10px] font-bold"
                     [style]="'background: linear-gradient(135deg, ' + data.getAvatarColor(user()!.id) + ', ' + data.getAvatarColor(user()!.id) + 'cc)'">
                  {{ data.getInitials(user()!.name) }}
                </div>
                <span class="text-sm font-semibold text-slate-700">{{ user()!.name.split(' ')[0] }}</span>
              </div>
            }
          </div>
        </header>

        <!-- Content -->
        <main class="flex-1 overflow-y-auto p-6">
          <router-outlet />
        </main>
      </div>
    </div>

    <!-- AI Chatbot -->
    <app-chatbot />
  `,
  styles: [`
    .nav-item { color: rgba(203,213,225,0.75); }
    .nav-item:hover { background: rgba(255,255,255,0.05); }
    .nav-item:hover span { color: rgba(255,255,255,0.95) !important; }

    :host ::ng-deep .nav-active {
      background: linear-gradient(135deg, rgba(99,102,241,0.25), rgba(139,92,246,0.15)) !important;
      border: 1px solid rgba(99,102,241,0.3);
      box-shadow: 0 4px 16px rgba(99,102,241,0.15), inset 0 1px 0 rgba(255,255,255,0.05);
    }
    :host ::ng-deep .nav-active span[style*="color"] { filter: brightness(1.4); }
    :host ::ng-deep .nav-active > span.text-sm { color: #fff !important; font-weight: 600; }
  `],
})
export class MainLayoutComponent {
  auth = inject(AuthService);
  data = inject(DataService);
  router = inject(Router);

  user = this.auth.currentUser;
  today = new Date().toLocaleDateString('mn-MN', { year: 'numeric', month: 'short', day: 'numeric' });
  pageTitle = signal('Хяналтын самбар');

  navGroups: { label: string; items: NavItem[] }[] = [
    {
      label: 'Үндсэн',
      items: [
        {
          label: 'Хяналтын самбар', path: '/dashboard', exact: true, color: '#6366f1',
          icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>`,
        },
        {
          label: 'Календар', path: '/calendar', color: '#8b5cf6',
          icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>`,
        },
      ],
    },
    {
      label: 'Ажлын удирдлага',
      items: [
        {
          label: 'Даалгаврууд', path: '/tasks', color: '#06b6d4',
          icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>`,
        },
        {
          label: 'Цагийн бүртгэл', path: '/time-tracking', color: '#10b981',
          icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
        },
        {
          label: 'Дэд бүтцийн хүсэлт', path: '/requests', color: '#f59e0b',
          icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"/></svg>`,
        },
        {
          label: 'Баталгаажуулалт', path: '/approvals', color: '#f97316',
          icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
        },
      ],
    },
    {
      label: 'Хүний нөөц',
      items: [
        {
          label: 'Газрууд', path: '/departments', color: '#ec4899',
          icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>`,
        },
        {
          label: 'Чөлөө / Эзгүйрэл', path: '/leaves', color: '#14b8a6',
          icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/></svg>`,
        },
      ],
    },
    {
      label: 'Системүүд',
      items: [
        {
          label: '32 Систем', path: '/systems', color: '#3b82f6',
          icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18"/></svg>`,
        },
        {
          label: 'Гэрээний бүртгэл', path: '/contracts', color: '#64748b',
          icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>`,
        },
      ],
    },
  ];

  constructor() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: any) => {
      const map: Record<string, string> = {
        '/dashboard': 'Хяналтын самбар',
        '/calendar': 'Календар / Спринт',
        '/tasks': 'Даалгаврууд',
        '/tasks/new': 'Шинэ даалгавар',
        '/requests': 'Дэд бүтцийн хүсэлт',
        '/requests/new': 'Шинэ хүсэлт',
        '/departments': 'Газрууд',
        '/systems': '32 Систем',
        '/time-tracking': 'Цагийн бүртгэл',
        '/leaves': 'Чөлөө / Эзгүйрэл',
        '/contracts': 'Гэрээний бүртгэл',
        '/approvals': 'Баталгаажуулалт',
      };
      const url = e.urlAfterRedirects.split('?')[0];
      const label = map[url]
        ?? (url.startsWith('/tasks/') ? 'Даалгаврын дэлгэрэнгүй' : url.startsWith('/systems/') ? 'Системийн мэдээлэл' : 'ITC ERP');
      this.pageTitle.set(label);
    });
    this.auth.restoreSession();
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
