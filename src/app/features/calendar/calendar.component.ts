import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TaskService } from '../../core/services/task.service';
import { Task, TaskStatus } from '../../core/models';

type ViewMode = 'month' | 'week' | 'kanban';

const STATUS_COL: Record<TaskStatus, { label: string; color: string; bg: string }> = {
  new: { label: 'Шинэ', color: '#6366f1', bg: 'rgba(99,102,241,0.08)' },
  in_progress: { label: 'Явагдаж байна', color: '#0ea5e9', bg: 'rgba(14,165,233,0.08)' },
  review: { label: 'Хянуулж байна', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
  done: { label: 'Дууссан', color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
  blocked: { label: 'Хаагдсан', color: '#ef4444', bg: 'rgba(239,68,68,0.08)' },
  returned: { label: 'Буцаагдсан', color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)' },
};

const PRIORITY_COLOR: Record<string, string> = {
  low: '#94a3b8', medium: '#6366f1', high: '#f59e0b', critical: '#ef4444',
};

@Component({
  selector: 'app-calendar',
  imports: [RouterLink],
  template: `
    <div class="space-y-6">

      <!-- View toggle -->
      <div class="flex items-center justify-between">
        <div class="flex gap-1 p-1 rounded-xl" style="background: rgba(226,232,240,0.6)">
          @for (v of views; track v.key) {
            <button (click)="mode.set(v.key)"
              class="px-4 py-2 rounded-lg text-sm font-medium transition-all"
              [class]="mode() === v.key ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'">
              {{ v.icon }} {{ v.label }}
            </button>
          }
        </div>
        <div class="flex items-center gap-3">
          <button (click)="prevMonth()" class="btn-secondary px-3 py-2">‹</button>
          <span class="font-semibold text-slate-700 min-w-32 text-center">{{ monthLabel() }}</span>
          <button (click)="nextMonth()" class="btn-secondary px-3 py-2">›</button>
        </div>
      </div>

      <!-- Month view -->
      @if (mode() === 'month') {
        <div class="card p-5">
          <!-- Day headers -->
          <div class="grid grid-cols-7 mb-2">
            @for (d of dayNames; track d) {
              <div class="text-center text-xs font-semibold text-slate-400 py-2">{{ d }}</div>
            }
          </div>
          <!-- Calendar grid -->
          <div class="grid grid-cols-7 gap-1">
            @for (cell of calendarCells(); track cell.date.toISOString()) {
              <div class="min-h-24 rounded-lg p-1.5 transition-all"
                   [style]="cell.isToday ? 'background: rgba(99,102,241,0.08); border: 1px solid rgba(99,102,241,0.3)'
                           : cell.isCurrentMonth ? 'background: rgba(255,255,255,0.7); border: 1px solid rgba(226,232,240,0.5)'
                           : 'background: rgba(248,250,252,0.4); border: 1px solid transparent'">
                <p class="text-xs font-semibold mb-1 text-right"
                   [class]="cell.isToday ? 'text-indigo-600' : cell.isCurrentMonth ? 'text-slate-700' : 'text-slate-300'">
                  {{ cell.date.getDate() }}
                </p>
                @for (task of cell.tasks.slice(0, 2); track task.id) {
                  <a [routerLink]="['/tasks', task.id]"
                    class="block text-[10px] px-1.5 py-0.5 rounded mb-0.5 truncate font-medium hover:opacity-80 transition-opacity"
                    [style]="'background:' + PRIORITY_COLOR[task.priority] + '20;color:' + PRIORITY_COLOR[task.priority]">
                    {{ task.title }}
                  </a>
                }
                @if (cell.tasks.length > 2) {
                  <p class="text-[10px] text-slate-400 pl-1">+{{ cell.tasks.length - 2 }} дагавар</p>
                }
              </div>
            }
          </div>
        </div>
      }

      <!-- Week view -->
      @if (mode() === 'week') {
        <div class="card p-5">
          <div class="grid grid-cols-7 gap-3">
            @for (day of weekDays(); track day.date.toISOString()) {
              <div>
                <div class="text-center mb-2">
                  <p class="text-xs text-slate-500">{{ dayNames[day.date.getDay()] }}</p>
                  <p class="text-lg font-bold"
                     [class]="day.isToday ? 'text-indigo-600' : 'text-slate-700'">
                    {{ day.date.getDate() }}
                  </p>
                </div>
                <div class="space-y-1 min-h-48">
                  @for (task of day.tasks; track task.id) {
                    <a [routerLink]="['/tasks', task.id]"
                      class="block text-xs px-2 py-1.5 rounded-lg truncate font-medium hover:opacity-80 transition-opacity"
                      [style]="'background:' + statusCol(task.status).bg + ';color:' + statusCol(task.status).color + ';border-left: 3px solid ' + statusCol(task.status).color">
                      {{ task.title }}
                    </a>
                  } @empty {
                    <div class="text-center py-4 text-xs text-slate-300">—</div>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      }

      <!-- Kanban view -->
      @if (mode() === 'kanban') {
        <div class="flex gap-4 overflow-x-auto pb-4">
          @for (col of kanbanCols(); track col.status) {
            <div class="flex-shrink-0 w-72">
              <div class="flex items-center justify-between mb-3 px-1">
                <div class="flex items-center gap-2">
                  <div class="w-2.5 h-2.5 rounded-full" [style]="'background:' + statusCol(col.status).color"></div>
                  <span class="text-sm font-semibold text-slate-700">{{ statusCol(col.status).label }}</span>
                </div>
                <span class="text-xs font-bold px-2 py-0.5 rounded-full"
                      [style]="'color:' + statusCol(col.status).color + ';background:' + statusCol(col.status).bg">
                  {{ col.tasks.length }}
                </span>
              </div>
              <div class="space-y-2 max-h-[600px] overflow-y-auto">
                @for (task of col.tasks; track task.id) {
                  <a [routerLink]="['/tasks', task.id]"
                    class="block card p-3 hover:shadow-md transition-all">
                    <p class="text-xs text-slate-500 mb-1">{{ task.id }}</p>
                    <p class="text-sm font-medium text-slate-800 mb-2 line-clamp-2">{{ task.title }}</p>
                    <div class="flex items-center justify-between">
                      <span class="text-xs px-2 py-0.5 rounded font-medium"
                            [style]="'background:' + PRIORITY_COLOR[task.priority] + '18;color:' + PRIORITY_COLOR[task.priority]">
                        {{ priorityLabel(task.priority) }}
                      </span>
                      <span class="text-xs text-slate-400">{{ fmtDate(task.dueDate) }}</span>
                    </div>
                  </a>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class CalendarComponent {
  taskSvc = inject(TaskService);
  PRIORITY_COLOR = PRIORITY_COLOR;

  mode = signal<ViewMode>('month');
  currentDate = signal(new Date());

  views = [
    { key: 'month' as const, label: 'Сар', icon: '📅' },
    { key: 'week' as const, label: 'Долоо хоног', icon: '📆' },
    { key: 'kanban' as const, label: 'Канбан', icon: '🗂️' },
  ];

  dayNames = ['Ням', 'Дав', 'Мяг', 'Лха', 'Пүр', 'Бас', 'Бям'];

  monthLabel = computed(() => {
    const d = this.currentDate();
    return d.toLocaleDateString('mn-MN', { year: 'numeric', month: 'long' });
  });

  allTasks = computed(() => this.taskSvc.tasks());

  calendarCells = computed(() => {
    const now = new Date();
    const d = this.currentDate();
    const year = d.getFullYear();
    const month = d.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startOffset = firstDay.getDay();
    const cells = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const date = new Date(year, month, -i);
      cells.push({ date, isCurrentMonth: false, isToday: false, tasks: [] as Task[] });
    }

    for (let day = 1; day <= lastDay.getDate(); day++) {
      const date = new Date(year, month, day);
      const isToday = date.toDateString() === now.toDateString();
      const tasks = this.allTasks().filter(t => {
        const due = new Date(t.dueDate);
        return due.getFullYear() === year && due.getMonth() === month && due.getDate() === day;
      });
      cells.push({ date, isCurrentMonth: true, isToday, tasks });
    }

    while (cells.length % 7 !== 0) {
      const date: Date = new Date(year, month + 1, cells.length - lastDay.getDate() - startOffset + 1);
      cells.push({ date, isCurrentMonth: false, isToday: false, tasks: [] as Task[] });
    }
    return cells;
  });

  weekDays = computed(() => {
    const now = new Date();
    const d = this.currentDate();
    const startOfWeek = new Date(d);
    startOfWeek.setDate(d.getDate() - d.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      const isToday = date.toDateString() === now.toDateString();
      const tasks = this.allTasks().filter(t => {
        const due = new Date(t.dueDate);
        return due.toDateString() === date.toDateString();
      });
      return { date, isToday, tasks };
    });
  });

  kanbanCols = computed(() => {
    const tasks = this.allTasks();
    const statuses: TaskStatus[] = ['new', 'in_progress', 'review', 'blocked', 'returned', 'done'];
    return statuses.map(status => ({
      status,
      tasks: tasks.filter(t => t.status === status),
    }));
  });

  statusCol(s: TaskStatus) { return STATUS_COL[s]; }
  fmtDate(d: Date) { return new Date(d).toLocaleDateString('mn-MN', { month: 'short', day: 'numeric' }); }
  priorityLabel(p: string) {
    return ({ low: 'Бага', medium: 'Дунд', high: 'Өндөр', critical: 'Яаралтай' })[p] ?? p;
  }

  prevMonth() {
    this.currentDate.update(d => {
      const n = new Date(d);
      if (this.mode() === 'week') n.setDate(n.getDate() - 7);
      else n.setMonth(n.getMonth() - 1);
      return n;
    });
  }

  nextMonth() {
    this.currentDate.update(d => {
      const n = new Date(d);
      if (this.mode() === 'week') n.setDate(n.getDate() + 7);
      else n.setMonth(n.getMonth() + 1);
      return n;
    });
  }
}
