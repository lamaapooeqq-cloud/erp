import { Component, inject, computed, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TaskService } from '../../../core/services/task.service';
import { DataService } from '../../../core/services/data.service';
import { Task, JobCategory } from '../../../core/models';

/* ── deterministic mocks keyed by systemId ────────────────── */
function metric(id: number, base: number, range: number): number {
  return +(base + ((id * 17 + 3) % range)).toFixed(1);
}
function metricInt(id: number, base: number, range: number): number {
  return Math.floor(base + (id * 13 + 7) % range);
}

const CAT_COLORS: Record<JobCategory, string> = {
  development:    '#6366f1',
  legal:          '#f43f5e',
  infrastructure: '#0ea5e9',
  security:       '#f97316',
  project:        '#a855f7',
  accounting:     '#10b981',
};
const CAT_LABELS: Record<JobCategory, string> = {
  development:    'Хөгжүүлэлт',
  legal:          'Хуулийн',
  infrastructure: 'Дэд бүтэц',
  security:       'Аюулгүй байдал',
  project:        'Төсөл',
  accounting:     'Нягтлан',
};

const STATUS_COLOR: Record<string, string> = {
  new: '#64748b', in_progress: '#6366f1', review: '#8b5cf6',
  blocked: '#ef4444', returned: '#f97316', done: '#10b981',
};
const STATUS_LABEL: Record<string, string> = {
  new: 'Шинэ', in_progress: 'Явагдаж байна', review: 'Хянаж байна',
  blocked: 'Хориглогдсон', returned: 'Буцаасан', done: 'Дууссан',
};
const PRI_COLOR: Record<string, string> = { critical: '#ef4444', high: '#f97316', medium: '#f59e0b', low: '#94a3b8' };

@Component({
  selector: 'app-system-detail',
  imports: [RouterLink],
  template: `
@if (sys()) {
<div class="space-y-6 animate-fade-up">

  <!-- Back + header -->
  <div class="flex items-center gap-4">
    <a routerLink="/systems"
       class="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105"
       style="background:rgba(255,255,255,0.7);border:1px solid rgba(226,232,240,0.8);backdrop-filter:blur(8px)">
      <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
      </svg>
    </a>
    <div>
      <p class="text-xs font-bold uppercase tracking-widest text-indigo-500 mb-0.5">Системийн мониторинг</p>
      <h2 class="text-2xl font-black text-slate-900">{{ sys()!.code }} — {{ sys()!.name }}</h2>
      <p class="text-xs text-slate-400 font-medium mt-0.5">Эзэмшигч: {{ sys()!.owner }}</p>
    </div>
    <div class="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold"
         [style]="uptime() > 99 ? 'background:rgba(16,185,129,0.12);color:#059669;border:1px solid rgba(16,185,129,0.3)'
                                 : 'background:rgba(239,68,68,0.12);color:#dc2626;border:1px solid rgba(239,68,68,0.3)'">
      <div class="w-2 h-2 rounded-full animate-pulse" [style.background]="uptime() > 99 ? '#10b981' : '#ef4444'"></div>
      {{ uptime() }}% uptime
    </div>
  </div>

  <!-- Health metrics row -->
  <div class="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3">
    @for (m of healthMetrics(); track m.label) {
      <div class="card p-4 flex flex-col gap-1 relative overflow-hidden">
        <div class="absolute top-0 right-0 w-12 h-12 rounded-bl-2xl opacity-10"
             [style.background]="m.color"></div>
        <p class="text-xs font-bold text-slate-400 uppercase tracking-wider leading-tight">{{ m.label }}</p>
        <p class="text-xl font-black" [style.color]="m.color">{{ m.value }}</p>
        <p class="text-xs text-slate-400">{{ m.unit }}</p>
      </div>
    }
  </div>

  <!-- Main grid -->
  <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">

    <!-- Task breakdown by category -->
    <div class="xl:col-span-2 card p-6">
      <h3 class="text-sm font-black text-slate-900 uppercase tracking-wider mb-4">Ажлуудын ангилал</h3>
      @if (systemTasks().length === 0) {
        <div class="flex flex-col items-center py-12 text-slate-300">
          <svg class="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
          </svg>
          <p class="text-sm font-medium">Одоогоор ажил байхгүй</p>
        </div>
      } @else {
        <div class="space-y-3">
          @for (cat of tasksByCategory(); track cat.category) {
            <div>
              <div class="flex items-center justify-between mb-1.5">
                <div class="flex items-center gap-2">
                  <div class="w-2.5 h-2.5 rounded-full" [style.background]="catColor(cat.category)"></div>
                  <span class="text-sm font-semibold text-slate-700">{{ catLabel(cat.category) }}</span>
                </div>
                <span class="text-xs font-bold text-slate-500">{{ cat.tasks.length }} ажил</span>
              </div>
              <!-- mini task list -->
              <div class="space-y-1 ml-4">
                @for (t of cat.tasks.slice(0, 3); track t.id) {
                  <a [routerLink]="['/tasks', t.id]"
                     class="flex items-center gap-2 px-3 py-2 rounded-lg text-xs hover:bg-indigo-50/50 transition-colors cursor-pointer group">
                    <div class="w-1.5 h-1.5 rounded-full flex-shrink-0" [style.background]="PRI_COLOR[t.priority]"></div>
                    <span class="font-medium text-slate-700 group-hover:text-indigo-700 transition-colors flex-1 truncate">{{ t.title }}</span>
                    <span class="px-2 py-0.5 rounded-md text-xs font-semibold flex-shrink-0"
                          [style]="'background:' + statusColor(t.status) + '22; color:' + statusColor(t.status)">
                      {{ statusLabel(t.status) }}
                    </span>
                  </a>
                }
                @if (cat.tasks.length > 3) {
                  <p class="text-xs text-slate-400 px-3 py-1">+ {{ cat.tasks.length - 3 }} дэлгэрэнгүй...</p>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>

    <!-- Right column -->
    <div class="space-y-4">

      <!-- Task status summary -->
      <div class="card p-5">
        <h3 class="text-sm font-black text-slate-900 uppercase tracking-wider mb-3">Статус хураангуй</h3>
        <div class="space-y-2">
          @for (s of statusSummary(); track s.status) {
            <div class="flex items-center gap-2">
              <div class="flex-1 flex items-center gap-2">
                <div class="w-2 h-2 rounded-full" [style.background]="statusColor(s.status)"></div>
                <span class="text-xs font-medium text-slate-600">{{ statusLabel(s.status) }}</span>
              </div>
              <div class="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div class="h-full rounded-full transition-all"
                     [style.background]="statusColor(s.status)"
                     [style.width]="pct(s.count) + '%'"></div>
              </div>
              <span class="text-xs font-bold text-slate-700 w-5 text-right">{{ s.count }}</span>
            </div>
          }
          @if (systemTasks().length === 0) {
            <p class="text-xs text-slate-300 text-center py-4">Ажил байхгүй</p>
          }
        </div>
      </div>

      <!-- Key people -->
      <div class="card p-5">
        <h3 class="text-sm font-black text-slate-900 uppercase tracking-wider mb-3">Холбогдох хүмүүс</h3>
        <div class="space-y-2">
          @for (p of keyPeople(); track p.id) {
            <a [routerLink]="['/departments']"
               class="flex items-center gap-3 p-2 rounded-lg hover:bg-indigo-50/50 transition-colors cursor-pointer group">
              <div class="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                   [style.background]="'linear-gradient(135deg,' + p.color + ', ' + p.color + 'aa)'">
                {{ p.initials }}
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-xs font-bold text-slate-800 group-hover:text-indigo-700 transition-colors truncate">{{ p.name }}</p>
                <p class="text-xs text-slate-400 truncate">{{ p.role }} · {{ p.tasks }} ажил</p>
              </div>
            </a>
          }
          @if (keyPeople().length === 0) {
            <p class="text-xs text-slate-300 text-center py-4">Хүн байхгүй</p>
          }
        </div>
      </div>

    </div>
  </div>

  <!-- Activity log -->
  <div class="card p-6">
    <h3 class="text-sm font-black text-slate-900 uppercase tracking-wider mb-4">Сүүлийн үйл ажиллагаа</h3>
    <div class="space-y-2">
      @for (log of activityLog(); track log.id) {
        <div class="flex items-start gap-3 py-2 border-b border-slate-50 last:border-0">
          <div class="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
               [style]="'background:' + log.color + '22'">
            <div class="w-2 h-2 rounded-full" [style.background]="log.color"></div>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-xs font-semibold text-slate-700">{{ log.message }}</p>
            <p class="text-xs text-slate-400 mt-0.5">{{ log.actor }} · {{ log.time }}</p>
          </div>
          <span class="text-xs font-mono text-slate-300 flex-shrink-0">{{ log.type }}</span>
        </div>
      }
    </div>
  </div>

</div>
} @else {
  <div class="flex items-center justify-center h-64 text-slate-400">
    <p>Систем олдсонгүй</p>
  </div>
}
  `,
})
export class SystemDetailComponent {
  route      = inject(ActivatedRoute);
  taskSvc    = inject(TaskService);
  data       = inject(DataService);

  readonly PRI_COLOR = PRI_COLOR;

  id  = signal(Number(this.route.snapshot.paramMap.get('id')));
  sys = computed(() => this.data.getSystem(this.id()));

  systemTasks = this.taskSvc.getTasksBySystem(0); // placeholder, replaced below via computed
  private _tasks = computed(() => this.taskSvc.tasks().filter(t => t.systemId === this.id()));

  uptime = computed(() => metric(this.id(), 97, 3));
  healthMetrics = computed(() => {
    const id = this.id();
    return [
      { label: 'Хариу хугацаа',  value: metric(id, 80, 400),       unit: 'ms',        color: '#6366f1' },
      { label: 'Алдааны хувь',   value: metric(id, 0.1, 3),        unit: '%',         color: '#ef4444' },
      { label: 'Идэвхтэй хэрэглэгч', value: metricInt(id, 50, 300), unit: 'одоо',    color: '#0ea5e9' },
      { label: 'Хүсэлт/өдөр',   value: metricInt(id, 1200, 8000),  unit: 'req',       color: '#f97316' },
      { label: 'CPU',            value: metric(id, 15, 60),         unit: '%',         color: '#8b5cf6' },
      { label: 'RAM',            value: metric(id, 2, 14),          unit: 'GB',        color: '#06b6d4' },
      { label: 'DB хэмжээ',      value: metric(id, 5, 95),          unit: 'GB',        color: '#10b981' },
      { label: 'Сүүлчийн deplоу', value: metricInt(id, 1, 14),    unit: 'өдрийн өмнө', color: '#a855f7' },
    ];
  });

  tasksByCategory = computed(() => {
    const cats: JobCategory[] = ['development','legal','infrastructure','security','project','accounting'];
    return cats
      .map(c => ({ category: c, tasks: this._tasks().filter(t => t.jobCategory === c) }))
      .filter(x => x.tasks.length > 0);
  });

  statusSummary = computed(() => {
    const all = this._tasks();
    const statuses: string[] = ['in_progress','review','blocked','returned','done','new'];
    return statuses
      .map(s => ({ status: s, count: all.filter(t => t.status === s).length }))
      .filter(x => x.count > 0);
  });

  keyPeople = computed(() => {
    const all = this._tasks();
    const seen = new Map<string, { name: string; role: string; tasks: number; color: string; initials: string }>();
    for (const t of all) {
      const step = t.workflow[t.currentStepIndex];
      if (!step?.assigneeId) continue;
      const emp = this.data.getEmployee(step.assigneeId);
      if (!emp) continue;
      if (!seen.has(emp.id)) {
        const colors = ['#6366f1','#f43f5e','#0ea5e9','#10b981','#f97316','#a855f7'];
        const color = colors[seen.size % colors.length];
        const parts = emp.name.split(' ');
        seen.set(emp.id, {
          name: emp.name,
          role: step.role,
          tasks: 0,
          color,
          initials: parts.map(p => p[0]).join('').slice(0, 2).toUpperCase(),
        });
      }
      seen.get(emp.id)!.tasks++;
    }
    return Array.from(seen.values()).sort((a, b) => b.tasks - a.tasks).slice(0, 6).map((v, i) => ({ ...v, id: i }));
  });

  activityLog = computed(() => {
    const id = this.id();
    const actions = ['Алдаа засагдлаа', 'Шинэ хувилбар гарлаа', 'Нөөцлөлт хийгдлээ', 'Хандалтын эрх шинэчлэгдлээ', 'Гүйцэтгэл оновчлогдлоо', 'Мониторинг дохио хүлээн авлаа', 'Тест амжилттай болов', 'Конфигурац шинэчлэгдлээ'];
    const actors = ['Батбаяр', 'Мөнхзул', 'Ганбаатар', 'Энхжаргал', 'Сүхбаатар', 'Болормаа'];
    const types  = ['DEPLOY','BACKUP','ACCESS','ALERT','CONFIG','TEST','PATCH','LOG'];
    const cols   = ['#6366f1','#10b981','#f97316','#ef4444','#0ea5e9','#8b5cf6','#06b6d4','#f43f5e'];
    const hours  = [1,2,3,5,8,12,18,24];
    return Array.from({ length: 8 }, (_, i) => ({
      id: i,
      message: actions[(id + i * 3) % actions.length],
      actor:   actors[(id + i * 7) % actors.length],
      time:    `${hours[(id + i * 2) % hours.length]} цагийн өмнө`,
      type:    types[(id + i * 5) % types.length],
      color:   cols[(id + i) % cols.length],
    }));
  });

  pct(count: number): number {
    const total = this._tasks().length;
    return total ? Math.round((count / total) * 100) : 0;
  }
  catColor(c: JobCategory): string { return CAT_COLORS[c]; }
  catLabel(c: JobCategory): string { return CAT_LABELS[c]; }
  statusColor(s: string): string { return STATUS_COLOR[s] ?? '#64748b'; }
  statusLabel(s: string): string { return STATUS_LABEL[s] ?? s; }
}
