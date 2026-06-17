import { Component, inject, signal, computed, HostListener, ElementRef } from '@angular/core';
import { NotificationService } from '../../core/services/notification.service';
import { AppNotification } from '../../core/models';

@Component({
  selector: 'app-notification-bell',
  imports: [],
  styles: [`
    .notif-dropdown {
      position: fixed;
      top: 64px;
      right: 24px;
      width: 340px;
      border-radius: 16px;
      box-shadow: 0 24px 64px rgba(0,0,0,0.5), 0 0 0 1px rgba(99,102,241,0.3);
      background: #0d0d1f;
      z-index: 99999;
      overflow: hidden;
    }
    .notif-item {
      border-bottom: 1px solid rgba(255,255,255,0.06);
      cursor: pointer;
    }
    .notif-item:last-child { border-bottom: none; }
    .notif-item:hover { background: rgba(255,255,255,0.05) !important; }
    .notif-item.unread { background: rgba(99,102,241,0.08); }
  `],
  template: `
    <div class="relative">
      <!-- Bell button -->
      <button (click)="toggle()"
        class="relative w-9 h-9 rounded-xl flex items-center justify-center transition-all"
        style="background: rgba(255,255,255,0.8); border: 1px solid rgba(226,232,240,0.7);"
        onmouseenter="this.style.background='rgba(99,102,241,0.08)'"
        onmouseleave="this.style.background='rgba(255,255,255,0.8)'">
        <svg class="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
        </svg>
        @if (svc.unreadCount() > 0) {
          <span class="absolute -top-1 -right-1 min-w-4 h-4 px-0.5 rounded-full text-[10px] font-bold flex items-center justify-center text-white"
                style="background: #ef4444; line-height: 1;">
            {{ svc.unreadCount() > 9 ? '9+' : svc.unreadCount() }}
          </span>
        }
      </button>

      <!-- Dropdown — fixed to viewport so overflow-hidden parents don't clip it -->
      @if (open()) {
        <div class="notif-dropdown">

          <!-- Header -->
          <div class="flex items-center justify-between px-4 py-3"
               style="border-bottom: 1px solid rgba(99,102,241,0.18)">
            <div class="flex items-center gap-2">
              <span class="text-sm font-bold text-white">Мэдэгдэл</span>
              @if (svc.unreadCount() > 0) {
                <span class="text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white"
                      style="background: #6366f1">
                  {{ svc.unreadCount() }} шинэ
                </span>
              }
            </div>
            @if (svc.unreadCount() > 0) {
              <button (click)="markAll(); $event.stopPropagation()"
                class="text-xs text-indigo-400 hover:text-indigo-200 transition-colors">
                Бүгдийг уншсан болгох
              </button>
            }
          </div>

          <!-- List -->
          <div style="max-height: 400px; overflow-y: auto;">
            @for (n of svc.all(); track n.id) {
              <div (click)="read(n)"
                class="notif-item flex gap-3 px-4 py-3"
                [class.unread]="!n.read">

                <!-- Icon -->
                <div class="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-lg"
                     [style]="'background:' + svc.typeColor(n.type) + '22'">
                  {{ svc.typeIcon(n.type) }}
                </div>

                <!-- Content -->
                <div class="flex-1 min-w-0">
                  <div class="flex items-start gap-2">
                    <p class="text-xs font-semibold leading-snug flex-1"
                       [style]="!n.read ? 'color:#fff' : 'color: rgba(148,163,184,0.9)'">
                      {{ n.title }}
                    </p>
                    @if (!n.read) {
                      <div class="w-2 h-2 rounded-full flex-shrink-0 mt-1" style="background:#6366f1"></div>
                    }
                  </div>
                  <p class="text-xs mt-0.5 leading-snug" style="color: rgba(100,116,139,0.9)">{{ n.body }}</p>
                  <p class="text-[10px] mt-1" style="color: rgba(71,85,105,0.8)">{{ timeAgo(n.createdAt) }}</p>
                </div>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class NotificationBellComponent {
  svc = inject(NotificationService);
  el = inject(ElementRef);
  open = signal(false);

  toggle() { this.open.update(v => !v); }
  markAll() { this.svc.markAllRead(); }

  read(n: AppNotification) {
    this.svc.markRead(n.id);
    this.open.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent) {
    if (!this.el.nativeElement.contains(e.target as Node)) {
      this.open.set(false);
    }
  }

  timeAgo(d: Date): string {
    const diff = Date.now() - d.getTime();
    const mins = Math.floor(diff / 60_000);
    if (mins < 1) return 'Дөнгөж сая';
    if (mins < 60) return `${mins} мин өмнө`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} цаг өмнө`;
    return `${Math.floor(hrs / 24)} өдрийн өмнө`;
  }
}
