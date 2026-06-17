import { Component, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TaskService } from '../../core/services/task.service';
import { ServiceRequestService } from '../../core/services/service-request.service';
import { DataService } from '../../core/services/data.service';
import { Task } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  template: `
    <div class="space-y-7 animate-fade-up">

      <!-- Welcome headline -->
      <div class="flex items-end justify-between">
        <div>
          <p class="text-sm font-semibold text-indigo-500 uppercase tracking-widest mb-1">Хяналтын самбар</p>
          <h2 class="text-3xl font-black text-slate-900 leading-tight">
            Сайн байна уу, <span class="text-gradient">{{ firstName() }}</span> 👋
          </h2>
        </div>
        <a routerLink="/tasks/new" class="btn-primary hidden sm:flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          Шинэ даалгавар
        </a>
      </div>

      <!-- ── Company news ── -->
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <p class="text-xs font-bold uppercase tracking-widest text-slate-400">Байгууллагын мэдээ</p>
          <span class="text-xs text-slate-400">{{ today }}</span>
        </div>

        <!-- Featured news -->
        <div class="rounded-2xl p-6 relative overflow-hidden text-white cursor-pointer group"
             style="background: linear-gradient(135deg, #312e81 0%, #4f46e5 50%, #7c3aed 100%); box-shadow: 0 8px 40px rgba(99,102,241,0.35);">
          <div class="absolute inset-0 opacity-10"
               style="background-image: radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px); background-size: 40px 40px;"></div>
          <div class="absolute -right-12 -top-12 w-48 h-48 rounded-full opacity-10"
               style="background: radial-gradient(circle, white 0%, transparent 70%);"></div>
          <div class="absolute -right-4 -bottom-8 w-32 h-32 rounded-full opacity-10"
               style="background: radial-gradient(circle, #a5b4fc 0%, transparent 70%);"></div>
          <div class="relative">
            <div class="flex items-center gap-2 mb-3">
              <span class="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest"
                    style="background: rgba(255,255,255,0.2); backdrop-filter: blur(8px);">
                Чухал мэдэгдэл
              </span>
              <span class="text-xs opacity-60">2026.06.16</span>
            </div>
            <h3 class="text-xl font-black leading-snug mb-2 max-w-lg group-hover:opacity-90 transition-opacity">
              ITC ERP системийн шинэ хувилбар 2.4 амжилттай нэвтэрлээ
            </h3>
            <p class="text-sm opacity-70 max-w-md leading-relaxed">
              Хөгжүүлэлтийн газрын баг 6 сарын хугацаанд хийсэн ажлын үр дүнд шинэ модулиуд болон гүйцэтгэлийн сайжруулалтуудыг амжилттай нэвтрүүлэв.
            </p>
            <div class="flex items-center gap-4 mt-4">
              <div class="flex items-center gap-2 text-xs opacity-75">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                </svg>
                Г.Батбаяр — Дарга
              </div>
              <div class="flex items-center gap-2 text-xs opacity-75">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                </svg>
                247 үзсэн
              </div>
            </div>
          </div>
        </div>

        <!-- News grid -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          @for (item of news(); track item.id) {
            <div class="card p-5 cursor-pointer group hover:shadow-lg transition-all hover:-translate-y-0.5">
              <div class="flex items-start justify-between gap-3 mb-3">
                <span class="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest flex-shrink-0"
                      [style]="'background:' + item.color + '18; color:' + item.color">
                  {{ item.tag }}
                </span>
                <span class="text-[10px] text-slate-400 font-medium flex-shrink-0 mt-0.5">{{ item.date }}</span>
              </div>
              <h4 class="text-sm font-bold text-slate-800 leading-snug mb-2 group-hover:text-indigo-700 transition-colors">
                {{ item.title }}
              </h4>
              <p class="text-xs text-slate-500 leading-relaxed line-clamp-2">{{ item.body }}</p>
              <div class="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100/80">
                <div class="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black text-white flex-shrink-0"
                     [style.background]="item.color">
                  {{ item.author[0] }}
                </div>
                <span class="text-[10px] text-slate-400 font-medium truncate">{{ item.author }}</span>
              </div>
            </div>
          }
        </div>
      </div>

      <!-- ── Content row ── -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <!-- Recent tasks -->
        <div class="lg:col-span-2 card overflow-hidden">
          <div class="flex items-center justify-between px-6 py-5 border-b border-slate-100/60">
            <div>
              <h3 class="font-bold text-slate-900">Сүүлийн даалгаврууд</h3>
              <p class="text-xs text-slate-400 mt-0.5">{{ recentTasks().length }} даалгавар</p>
            </div>
            <a routerLink="/tasks" class="flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
              Бүгдийг харах
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
              </svg>
            </a>
          </div>
          <div class="divide-y divide-slate-50">
            @for (task of recentTasks(); track task.id) {
              <a [routerLink]="['/tasks', task.id]"
                 class="flex items-center gap-4 px-6 py-3.5 hover:bg-indigo-50/40 transition-colors group">
                <!-- Priority dot -->
                <div class="w-2 h-2 rounded-full flex-shrink-0" [style.background]="priorityColor(task.priority)"></div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-slate-800 truncate group-hover:text-indigo-700 transition-colors">
                    {{ task.title }}
                  </p>
                  <p class="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                    <span class="font-mono text-slate-500">{{ systemCode(task.systemId) }}</span>
                    <span>·</span>
                    <span>{{ task.workflow[task.currentStepIndex]?.role ?? '—' }}</span>
                  </p>
                </div>
                <div class="flex items-center gap-2 flex-shrink-0">
                  <span class="badge" [class]="statusClass(task.status)">{{ statusLabel(task.status) }}</span>
                  <svg class="w-4 h-4 text-slate-300 group-hover:text-indigo-400 transition-colors"
                       fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                  </svg>
                </div>
              </a>
            } @empty {
              <p class="text-center text-slate-400 py-12">Даалгавар байхгүй</p>
            }
          </div>
        </div>

        <!-- Service requests panel -->
        <div class="card overflow-hidden flex flex-col">
          <div class="flex items-center justify-between px-5 py-5 border-b border-slate-100/60">
            <h3 class="font-bold text-slate-900">Дэд бүтцийн хүсэлт</h3>
            <a routerLink="/requests" class="text-xs font-semibold text-indigo-600 hover:text-indigo-700">Бүгд →</a>
          </div>

          <!-- Mini stats -->
          <div class="grid grid-cols-3 text-center border-b border-slate-100/60">
            <div class="py-4">
              <p class="text-2xl font-black" style="background: linear-gradient(135deg, #f59e0b, #fbbf24); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
                {{ srStats().pending }}
              </p>
              <p class="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mt-1">Хүлээж</p>
            </div>
            <div class="py-4 border-x border-slate-100/60">
              <p class="text-2xl font-black" style="background: linear-gradient(135deg, #6366f1, #8b5cf6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
                {{ srStats().inProgress }}
              </p>
              <p class="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mt-1">Явагдаж</p>
            </div>
            <div class="py-4">
              <p class="text-2xl font-black" style="background: linear-gradient(135deg, #10b981, #14b8a6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
                {{ srStats().done }}
              </p>
              <p class="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mt-1">Дууссан</p>
            </div>
          </div>

          <div class="flex-1 divide-y divide-slate-50">
            @for (req of recentRequests(); track req.id) {
              <div class="flex items-start gap-3 px-5 py-3.5">
                <div class="mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-xs"
                     [style]="'background:' + srTypeColor(req.requestType) + '18; color:' + srTypeColor(req.requestType)">
                  <span [innerHTML]="srTypeIcon(req.requestType)"></span>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-slate-800 truncate">{{ req.title }}</p>
                  <div class="flex items-center gap-2 mt-1">
                    <span class="w-1.5 h-1.5 rounded-full" [style.background]="srStatusColor(req.status)"></span>
                    <span class="text-xs text-slate-400">{{ srStatusLabel(req.status) }}</span>
                  </div>
                </div>
              </div>
            }
          </div>

          <div class="p-4 border-t border-slate-100/60">
            <a routerLink="/requests/new" class="btn-primary w-full">+ Шинэ хүсэлт</a>
          </div>
        </div>
      </div>

      <!-- My tasks (if any) -->
      @if (myTasks().length > 0) {
        <div class="card overflow-hidden">
          <div class="flex items-center gap-3 px-6 py-5 border-b border-slate-100/60">
            <div class="w-8 h-8 rounded-xl flex items-center justify-center"
                 style="background: linear-gradient(135deg, #f59e0b, #fbbf24);">
              <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
            </div>
            <div>
              <h3 class="font-bold text-slate-900">Миний гүйцэтгэх даалгаврууд</h3>
              <p class="text-xs text-slate-400 mt-0.5">{{ myTasks().length }} даалгавар хүлээж байна</p>
            </div>
          </div>
          <div class="divide-y divide-slate-50">
            @for (task of myTasks(); track task.id) {
              <a [routerLink]="['/tasks', task.id]"
                 class="flex items-center gap-4 px-6 py-4 hover:bg-amber-50/30 transition-colors group">
                <div class="w-2.5 h-2.5 rounded-full flex-shrink-0" [style.background]="priorityColor(task.priority)"></div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-slate-800 truncate group-hover:text-amber-700 transition-colors">
                    {{ task.title }}
                  </p>
                  <p class="text-xs text-slate-400 mt-0.5">{{ task.workflow[task.currentStepIndex]?.role }} алхам</p>
                </div>
                <div class="flex items-center gap-2 flex-shrink-0">
                  <span class="badge" [class]="priorityBadge(task.priority)">{{ priorityLabel(task.priority) }}</span>
                  <span class="text-xs text-slate-400">{{ formatDate(task.dueDate) }}</span>
                </div>
              </a>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class DashboardComponent {
  auth = inject(AuthService);
  taskSvc = inject(TaskService);
  srSvc = inject(ServiceRequestService);
  data = inject(DataService);

  user = this.auth.currentUser;
  firstName = computed(() => this.user()?.name.split(' ')[0] ?? '');
  srStats = this.srSvc.getStats();

  today = new Date().toLocaleDateString('mn-MN', { year: 'numeric', month: 'long', day: 'numeric' });

  news = computed(() => [
    {
      id: 1, tag: 'Тайлан', color: '#6366f1', date: '2026.06.14',
      title: '2026 оны эхний хагасын гүйцэтгэлийн тайлан батлагдлаа',
      body: 'Санхүүгийн болон техникийн гүйцэтгэлийн тайланг удирдлагын зөвлөл хэлэлцэж, батлав. Нийт 47 төсөл хэрэгжсэн.',
      author: 'Б.Мөнхзул — Нягтлан',
    },
    {
      id: 2, tag: 'Арга хэмжээ', color: '#10b981', date: '2026.06.12',
      title: 'Ажилтнуудын баг бүрдүүлэх сургалт зохион байгуулагдлаа',
      body: 'Бүх газрын 120 гаруй ажилтан хамрагдсан хоёр өдрийн сургалт амжилттай болж, гэрчилгээ гардуулах ёслол боллоо.',
      author: 'Н.Энхжаргал — HR',
    },
    {
      id: 3, tag: 'Мэдэгдэл', color: '#f97316', date: '2026.06.10',
      title: 'Серверийн хуваарьт засвар үйлчилгээ 2026.06.20-нд хийгдэнэ',
      body: 'Бямба гарагийн 02:00–06:00 цагийн хооронд EBARIMT, TAIS системүүд түр зогсоно. Урьдчилан мэдэгдэж байна.',
      author: 'Д.Ганбаатар — Сүлжээний админ',
    },
  ]);
  recentTasks = computed(() => this.taskSvc.tasks().slice(0, 8));
  recentRequests = computed(() => this.srSvc.requests().slice(0, 5));

  myTasks = computed(() => {
    const uid = this.user()?.id;
    if (!uid) return [];
    return this.taskSvc.tasks().filter(t =>
      t.status !== 'done' && t.workflow[t.currentStepIndex]?.assigneeId === uid
    );
  });

  systemCode(id: number) { return this.data.getSystem(id)?.code ?? String(id); }
  formatDate(d: Date) { return new Date(d).toLocaleDateString('mn-MN', { month: 'short', day: 'numeric' }); }

  priorityColor(p: string) {
    return { critical: '#ef4444', high: '#f97316', medium: '#f59e0b', low: '#94a3b8' }[p] ?? '#94a3b8';
  }

  priorityBadge(p: string) {
    return { critical: 'bg-red-100 text-red-700', high: 'bg-orange-100 text-orange-700', medium: 'bg-amber-100 text-amber-700', low: 'bg-slate-100 text-slate-500' }[p] ?? 'bg-slate-100 text-slate-500';
  }

  priorityLabel(p: string) {
    return { critical: 'Яаралтай', high: 'Өндөр', medium: 'Дунд', low: 'Бага' }[p] ?? p;
  }

  statusClass(s: string) {
    const m: Record<string, string> = {
      new: 'bg-slate-100 text-slate-600', in_progress: 'bg-indigo-100 text-indigo-700',
      review: 'bg-violet-100 text-violet-700', done: 'bg-emerald-100 text-emerald-700',
      blocked: 'bg-red-100 text-red-700', returned: 'bg-orange-100 text-orange-700',
    };
    return m[s] ?? 'bg-slate-100 text-slate-600';
  }

  statusLabel(s: string) {
    const m: Record<string, string> = {
      new: 'Шинэ', in_progress: 'Явагдаж байна', review: 'Хянаж байна',
      done: 'Дууссан', blocked: 'Хориглогдсон', returned: 'Буцаасан',
    };
    return m[s] ?? s;
  }

  srStatusColor(s: string) {
    return { pending: '#f59e0b', in_progress: '#6366f1', done: '#10b981', rejected: '#ef4444' }[s] ?? '#94a3b8';
  }

  srStatusLabel(s: string) {
    return { pending: 'Хүлээж байна', in_progress: 'Явагдаж байна', done: 'Дууссан', rejected: 'Татгалзсан' }[s] ?? s;
  }

  srTypeColor(t: string) {
    return { db_change: '#8b5cf6', server: '#6366f1', network: '#06b6d4', access: '#10b981', monitoring: '#f59e0b', other: '#94a3b8' }[t] ?? '#94a3b8';
  }

  srTypeIcon(t: string) {
    const icons: Record<string, string> = {
      db_change: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4"/></svg>',
      server: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2"/></svg>',
      network: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.14 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"/></svg>',
      access: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/></svg>',
      monitoring: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>',
      other: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"/></svg>',
    };
    return icons[t] ?? icons['other'];
  }
}
