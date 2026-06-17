import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../../core/services/task.service';
import { DataService } from '../../../core/services/data.service';

@Component({
  selector: 'app-task-list',
  imports: [RouterLink, FormsModule],
  template: `
    <div class="space-y-5 animate-fade-up">

      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <p class="text-xs font-bold uppercase tracking-widest text-indigo-500 mb-1">Менежмент</p>
          <h2 class="text-2xl font-black text-slate-900">Даалгаврууд</h2>
        </div>
        <a routerLink="/tasks/new" class="btn-primary flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          Шинэ даалгавар
        </a>
      </div>

      <!-- Filters card -->
      <div class="card p-4 flex flex-wrap gap-3 items-center">
        <!-- Search -->
        <div class="relative">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/>
          </svg>
          <input [(ngModel)]="search" placeholder="Хайх..."
            class="input pl-9 w-52" />
        </div>

        <!-- Status pills -->
        <div class="flex gap-2 flex-wrap">
          @for (s of statusFilters; track s.value) {
            <button (click)="toggleStatus(s.value)"
              class="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
              [style]="activeStatuses().includes(s.value)
                ? 'background:' + s.color + '; color:#fff; box-shadow: 0 4px 12px ' + s.color + '55'
                : 'background: rgba(255,255,255,0.7); color:#64748b; border: 1px solid rgba(226,232,240,0.8)'">
              {{ s.label }}
            </button>
          }
        </div>

        <!-- Priority pills -->
        <div class="flex gap-2">
          @for (p of priorityFilters; track p.value) {
            <button (click)="togglePriority(p.value)"
              class="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
              [style]="activePriorities().includes(p.value)
                ? 'background:' + p.color + '; color:#fff; box-shadow: 0 4px 12px ' + p.color + '55'
                : 'background: rgba(255,255,255,0.7); color:#64748b; border: 1px solid rgba(226,232,240,0.8)'">
              {{ p.label }}
            </button>
          }
        </div>

        @if (activeStatuses().length || activePriorities().length || search) {
          <button (click)="clearFilters()"
            class="ml-auto text-xs font-semibold text-slate-400 hover:text-slate-700 transition-colors flex items-center gap-1">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
            Цэвэрлэх
          </button>
        }

        <span class="ml-auto text-xs font-semibold text-slate-400">{{ filtered().length }} үр дүн</span>
      </div>

      <!-- Table -->
      <div class="card overflow-hidden">
        <table class="w-full">
          <thead>
            <tr class="border-b border-slate-100/80"
                style="background: rgba(248,250,252,0.6);">
              <th class="text-left px-6 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Гарчиг</th>
              <th class="text-left px-4 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Систем</th>
              <th class="text-left px-4 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Газар</th>
              <th class="text-left px-4 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Статус</th>
              <th class="text-left px-4 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Ач холбогдол</th>
              <th class="text-left px-4 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Одоогийн алхам</th>
              <th class="text-left px-4 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-widest">Хугацаа</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-50">
            @for (task of filtered(); track task.id) {
              <tr class="group hover:bg-indigo-50/30 transition-colors cursor-pointer"
                  [routerLink]="['/tasks', task.id]">
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div class="w-1.5 h-8 rounded-full flex-shrink-0"
                         [style.background]="priorityColor(task.priority)"></div>
                    <p class="font-semibold text-slate-900 text-sm group-hover:text-indigo-700 transition-colors max-w-xs truncate">
                      {{ task.title }}
                    </p>
                  </div>
                </td>
                <td class="px-4 py-4">
                  <span class="text-xs font-mono font-bold px-2.5 py-1 rounded-lg"
                        style="background: rgba(99,102,241,0.08); color: #6366f1;">
                    {{ systemCode(task.systemId) }}
                  </span>
                </td>
                <td class="px-4 py-4 text-xs font-semibold text-slate-500">{{ deptShort(task.departmentId) }}</td>
                <td class="px-4 py-4">
                  <span class="badge" [class]="statusClass(task.status)">{{ statusLabel(task.status) }}</span>
                </td>
                <td class="px-4 py-4">
                  <span class="badge" [class]="priorityBadge(task.priority)">{{ priorityLabel(task.priority) }}</span>
                </td>
                <td class="px-4 py-4 text-xs text-slate-500 font-medium">
                  {{ task.workflow[task.currentStepIndex]?.role ?? '—' }}
                </td>
                <td class="px-4 py-4 text-xs text-slate-400 font-medium">{{ formatDate(task.dueDate) }}</td>
              </tr>
            } @empty {
              <tr>
                <td colspan="7">
                  <div class="flex flex-col items-center py-20 text-slate-400">
                    <svg class="w-12 h-12 mb-3 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                    </svg>
                    <p class="text-sm font-medium">Даалгавар олдсонгүй</p>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class TaskListComponent {
  taskSvc = inject(TaskService);
  data = inject(DataService);
  search = '';
  activeStatuses = signal<string[]>([]);
  activePriorities = signal<string[]>([]);

  statusFilters = [
    { value: 'new',         label: 'Шинэ',          color: '#64748b' },
    { value: 'in_progress', label: 'Явагдаж байна', color: '#6366f1' },
    { value: 'review',      label: 'Хянаж байна',   color: '#8b5cf6' },
    { value: 'blocked',     label: 'Хориглогдсон',  color: '#ef4444' },
    { value: 'returned',    label: 'Буцаасан',       color: '#f97316' },
    { value: 'done',        label: 'Дууссан',        color: '#10b981' },
  ];

  priorityFilters = [
    { value: 'critical', label: '🔴 Яаралтай', color: '#ef4444' },
    { value: 'high', label: '🟠 Өндөр', color: '#f97316' },
    { value: 'medium', label: '🟡 Дунд', color: '#f59e0b' },
    { value: 'low', label: '⚪ Бага', color: '#94a3b8' },
  ];

  filtered = computed(() => {
    const q = this.search.toLowerCase();
    const ss = this.activeStatuses();
    const pp = this.activePriorities();
    return this.taskSvc.tasks().filter(t => {
      if (q && !t.title.toLowerCase().includes(q)) return false;
      if (ss.length && !ss.includes(t.status)) return false;
      if (pp.length && !pp.includes(t.priority)) return false;
      return true;
    });
  });

  toggleStatus(v: string) { this.activeStatuses.update(ss => ss.includes(v) ? ss.filter(s => s !== v) : [...ss, v]); }
  togglePriority(v: string) { this.activePriorities.update(pp => pp.includes(v) ? pp.filter(p => p !== v) : [...pp, v]); }
  clearFilters() { this.search = ''; this.activeStatuses.set([]); this.activePriorities.set([]); }

  systemCode(id: number) { return this.data.getSystem(id)?.code ?? String(id); }
  deptShort(id: string) { return this.data.getDepartment(id)?.shortName ?? id; }
  formatDate(d: Date) { return new Date(d).toLocaleDateString('mn-MN', { month: 'short', day: 'numeric' }); }
  priorityColor(p: string) { return { critical: '#ef4444', high: '#f97316', medium: '#f59e0b', low: '#e2e8f0' }[p] ?? '#e2e8f0'; }

  statusClass(s: string) {
    const m: Record<string, string> = { new: 'bg-slate-100 text-slate-600', in_progress: 'bg-indigo-100 text-indigo-700', review: 'bg-violet-100 text-violet-700', done: 'bg-emerald-100 text-emerald-700', blocked: 'bg-red-100 text-red-700', returned: 'bg-orange-100 text-orange-700' };
    return m[s] ?? 'bg-slate-100 text-slate-600';
  }
  statusLabel(s: string) { const m: Record<string, string> = { new: 'Шинэ', in_progress: 'Явагдаж байна', review: 'Хянаж байна', done: 'Дууссан', blocked: 'Хориглогдсон', returned: 'Буцаасан' }; return m[s] ?? s; }
  priorityBadge(p: string) { return { critical: 'bg-red-100 text-red-700', high: 'bg-orange-100 text-orange-700', medium: 'bg-amber-100 text-amber-700', low: 'bg-slate-100 text-slate-500' }[p] ?? 'bg-slate-100 text-slate-500'; }
  priorityLabel(p: string) { return { critical: 'Яаралтай', high: 'Өндөр', medium: 'Дунд', low: 'Бага' }[p] ?? p; }
}
